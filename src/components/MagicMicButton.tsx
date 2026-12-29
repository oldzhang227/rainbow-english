import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Mic, Square, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { audioEngine, type VoiceEffectMode } from '../core/audioEngine';
import {
  isMicSupported,
  isSecureMicContext,
  startVoiceCapture,
  type ActiveCaptureHandle,
  type VoiceCaptureError,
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

function getErrorHint(err: VoiceCaptureError): string {
  switch (err) {
    case 'insecure_context':
      return 'Mic needs HTTPS link — tap the picture to shout along!';
    case 'permission_denied':
      return 'Please allow Microphone in Safari/Settings, then tap again!';
    case 'not_found':
      return 'No microphone found — tap the picture to shout along!';
    case 'busy':
      return 'Microphone is busy — wait a second and tap again!';
    case 'unsupported':
      return 'Browser mic unavailable — tap the picture to shout along!';
    default:
      return 'Mic could not start — tap to try again!';
  }
}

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
  const [errorCode, setErrorCode] = useState<VoiceCaptureError | null>(null);
  const [tryLouderHint, setTryLouderHint] = useState(false);
  const [volume, setVolume] = useState(0);
  const [power, setPower] = useState(0);
  const [voiceMode, setVoiceMode] = useState<VoiceEffectMode>('chipmunk');

  const handleRef = useRef<ActiveCaptureHandle | null>(null);
  const mountedRef = useRef(true);

  // Stop active mic stream cleanly on unmount so iOS red mic dot never leaks
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (handleRef.current) {
        handleRef.current.stop();
        handleRef.current = null;
      }
    };
  }, []);

  const handleToggle = async () => {
    if (status === 'listening') {
      handleRef.current?.stop();
      return;
    }
    if (status === 'echoing') return;

    setErrorCode(null);
    setTryLouderHint(false);

    if (!isSecureMicContext()) {
      setErrorCode('insecure_context');
      setStatus('mic_blocked');
      return;
    }

    if (!isMicSupported()) {
      setErrorCode('unsupported');
      setStatus('mic_blocked');
      return;
    }

    setStatus('listening');
    setPower(14);
    onListeningChange?.(true);

    // Note: Do NOT play 'boing' SFX before startVoiceCapture — on iOS/speakers it can
    // fight the audio route or trigger VAD before the child even speaks!
    const handle = startVoiceCapture({
      maxDurationMs: 4500,
      silenceStopMs: 1050,
      warmupMs: 180,
      enableKeywordAsr,
      expectedKeywords,
      onVolume: (lvl) => {
        if (!mountedRef.current) return;
        setVolume(lvl);
        onVolumeChange?.(lvl);
        if (lvl > 0.05) {
          setPower((p) => Math.min(100, p + lvl * 22));
        }
      },
    });
    handleRef.current = handle;

    const result = await handle.promise;
    handleRef.current = null;

    if (!mountedRef.current) return;

    onListeningChange?.(false);
    onVolumeChange?.(0);
    setVolume(0);

    if (result.error) {
      setErrorCode(result.error);
      setStatus('mic_blocked');
      setPower(0);
      return;
    }

    // If completely silent (no sound detected at all), kindly prompt child to shout louder
    if (!result.spokeDetected && !result.transcript && result.peakVolume < 0.03) {
      audioEngine.playSfx('gentle');
      setPower(0);
      setStatus('idle');
      setTryLouderHint(true);
      return;
    }

    // Confetti burst when child speaks!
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

    // Play back the child's own voice with Talking-Buddy cartoon pitch filter!
    if (enableVoiceEcho && result.blob) {
      setStatus('echoing');
      onEchoingChange?.(true);
      await audioEngine.playBlobWithEffect(result.blob, voiceMode);
      if (!mountedRef.current) return;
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
        <div className="flex items-center gap-2" data-testid="mic-listening-meter">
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
        data-testid="magic-mic-btn"
        whileTap={{ scale: 0.91 }}
        animate={status === 'idle' ? { scale: [1, 1.04, 1] } : undefined}
        transition={status === 'idle' ? { duration: 1.8, repeat: Infinity } : undefined}
        onClick={() => void handleToggle()}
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

      {status === 'mic_blocked' && errorCode && (
        <div
          role="alert"
          data-testid="mic-error-banner"
          className="text-xs text-amber-900 bg-amber-100 border border-amber-300 px-3.5 py-1.5 rounded-full font-bold text-center max-w-xs"
        >
          {getErrorHint(errorCode)}
        </div>
      )}

      {tryLouderHint && status === 'idle' && (
        <div
          data-testid="mic-try-louder"
          className="text-xs text-sky-800 bg-sky-100 border border-sky-300 px-3.5 py-1.5 rounded-full font-extrabold text-center max-w-xs"
        >
          🎤 Louder! Tap and shout it out!
        </div>
      )}
    </div>
  );
};
