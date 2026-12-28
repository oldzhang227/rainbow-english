import React, { useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Mic, Square, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { audioEngine, type VoiceEffectMode } from '../core/audioEngine';
import {
  isMicSupported,
  startVoiceCapture,
  type ActiveCaptureHandle,
  type VoiceCaptureResult,
} from '../core/voiceInputEngine';

interface MagicMicButtonProps {
  expectedKeywords: string[];
  enableVoiceEcho: boolean;
  enableKeywordAsr: boolean;
  label?: string;
  compact?: boolean;
  onSuccess: (result: VoiceCaptureResult) => void;
  onListeningChange?: (listening: boolean) => void;
  onEchoingChange?: (echoing: boolean) => void;
  onVolumeChange?: (level: number) => void;
}

const VOICE_MODES: Array<{ id: VoiceEffectMode; emoji: string; label: string }> = [
  { id: 'chipmunk', emoji: '🐿️', label: 'Squeaky' },
  { id: 'bear', emoji: '🐻', label: 'Bear' },
  { id: 'robot', emoji: '🤖', label: 'Echo' },
];

/**
 * Super-engaging Talking-Tom-style Magic Microphone:
 * - Kids pick Squeaky Chipmunk, Giant Bear, or Magic Echo voice!
 * - Live Voice-Power Balloon inflates as the child shouts the English word/sentence!
 * - Pops into confetti, repeats the child's own voice in the hilarious selected filter!
 */
export const MagicMicButton: React.FC<MagicMicButtonProps> = ({
  expectedKeywords,
  enableVoiceEcho,
  enableKeywordAsr,
  label = 'Shout It!',
  compact = false,
  onSuccess,
  onListeningChange,
  onEchoingChange,
  onVolumeChange,
}) => {
  const [status, setStatus] = useState<'idle' | 'listening' | 'echoing' | 'mic_blocked'>('idle');
  const [volume, setVolume] = useState(0);
  const [power, setPower] = useState(0);
  const [voiceMode, setVoiceMode] = useState<VoiceEffectMode>('chipmunk');
  const handleRef = useRef<ActiveCaptureHandle | null>(null);

  const handleToggle = async () => {
    if (status === 'listening') {
      handleRef.current?.stop();
      return;
    }
    if (status === 'echoing') return;

    audioEngine.stop();
    audioEngine.playSfx('boing');

    if (!isMicSupported()) {
      setStatus('mic_blocked');
      return;
    }

    setStatus('listening');
    setPower(12);
    onListeningChange?.(true);

    const handle = startVoiceCapture({
      maxDurationMs: 4200,
      silenceStopMs: 950,
      enableKeywordAsr,
      expectedKeywords,
      onVolume: (lvl) => {
        setVolume(lvl);
        onVolumeChange?.(lvl);
        if (lvl > 0.1) {
          setPower((p) => Math.min(100, p + lvl * 18));
        }
      },
    });
    handleRef.current = handle;

    const result = await handle.promise;
    handleRef.current = null;
    onListeningChange?.(false);
    onVolumeChange?.(0);
    setVolume(0);

    if (result.error === 'permission_denied' || result.error === 'unsupported') {
      setStatus('mic_blocked');
      setPower(0);
      return;
    }

    // Confetti burst when child speaks!
    if (result.spokeDetected || result.peakVolume > 0.08) {
      audioEngine.playSfx('balloon_pop');
      try {
        confetti({
          particleCount: compact ? 28 : 48,
          spread: 65,
          origin: { y: 0.68 },
          colors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#A66CFF'],
        });
      } catch {
        // ignore in headless
      }
    }

    // Play back the child's own voice with Talking-Buddy cartoon pitch filter!
    if (enableVoiceEcho && result.blob && (result.spokeDetected || result.peakVolume > 0.06)) {
      setStatus('echoing');
      onEchoingChange?.(true);
      await audioEngine.playBlobWithEffect(result.blob, voiceMode);
      onEchoingChange?.(false);
    }

    setPower(0);
    setStatus('idle');
    onSuccess(result);
  };

  const bars = [0.5, 0.85, 1.0, 0.8, 0.55];

  return (
    <div className="flex flex-col items-center gap-2.5">
      {/* Silly Voice Filter Selector (only in full mode) */}
      {!compact && enableVoiceEcho && (
        <div className="flex items-center gap-1.5 bg-amber-50/90 border-2 border-amber-200 rounded-full p-1">
          {VOICE_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                audioEngine.playSfx('pop');
                setVoiceMode(m.id);
              }}
              className={`px-3 py-1 rounded-full text-xs sm:text-sm font-black transition flex items-center gap-1 ${
                voiceMode === m.id
                  ? 'bg-orange-500 text-white shadow'
                  : 'text-amber-800 hover:bg-amber-100'
              }`}
            >
              <span>{m.emoji}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Live Voice-Power Balloon indicator while listening */}
      {status === 'listening' && (
        <div className="flex items-center gap-2">
          <motion.span
            animate={{ scale: 0.9 + (power / 100) * 0.75 }}
            className="text-3xl sm:text-4xl inline-block"
          >
            🎈
          </motion.span>
          <div className="w-32 h-3.5 rounded-full bg-rose-100 overflow-hidden border border-rose-200">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-pink-500 to-violet-500 transition-all duration-100"
              style={{ width: `${Math.max(12, Math.round(power))}%` }}
            />
          </div>
        </div>
      )}

      {/* Main Giant Tactile Mic Button */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.91 }}
        animate={status === 'idle' ? { scale: [1, 1.04, 1] } : undefined}
        transition={status === 'idle' ? { duration: 1.8, repeat: Infinity } : undefined}
        onClick={handleToggle}
        className={`relative flex items-center justify-center gap-2.5 rounded-full font-black text-white shadow-xl border-4 border-white transition-colors ${
          compact ? 'px-5 py-3 text-base sm:text-lg' : 'px-8 py-4 text-xl sm:text-2xl'
        } ${
          status === 'listening'
            ? 'bg-gradient-to-r from-rose-500 to-pink-500 ring-4 ring-rose-300'
            : status === 'echoing'
              ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 ring-4 ring-violet-200'
              : 'bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500 hover:brightness-105'
        }`}
      >
        {status === 'listening' ? (
          <>
            <Square className="w-5 h-5 fill-white" />
            <div className="flex items-end gap-1 h-7">
              {bars.map((mult, idx) => (
                <span
                  key={idx}
                  className="w-2 rounded-full bg-white transition-all duration-75"
                  style={{ height: `${Math.max(8, Math.round((0.2 + volume * 0.95) * mult * 28))}px` }}
                />
              ))}
            </div>
            <span>Listening!</span>
          </>
        ) : status === 'echoing' ? (
          <>
            <Volume2 className="w-7 h-7 animate-bounce" />
            <span>
              {voiceMode === 'chipmunk' ? '🐿️ Haha!' : voiceMode === 'bear' ? '🐻 Roar!' : '🤖 Echo!'}
            </span>
          </>
        ) : (
          <>
            <Mic className={compact ? 'w-5 h-5' : 'w-7 h-7'} />
            <span>{label}</span>
          </>
        )}
      </motion.button>

      {status === 'mic_blocked' && (
        <div className="text-xs text-amber-800 bg-amber-100 px-3 py-1.5 rounded-full font-bold text-center max-w-xs">
          Mic needs HTTPS &amp; permission — tap the picture to shout along!
        </div>
      )}
    </div>
  );
};
