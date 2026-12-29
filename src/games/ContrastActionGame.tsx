import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { Flame, Hand, Snail, Volume2 } from 'lucide-react';
import type { StickerDef } from '../data/types';
import { audioEngine } from '../core/audioEngine';
import { RainbowBuddy, type BuddyMood, type PupHeroId } from '../components/illustrations/RainbowBuddy';
import { VocabArt } from '../components/illustrations/VocabArt';
import { GameHeader } from '../components/GameHeader';
import { RoundCompleteModal } from '../components/RoundCompleteModal';

interface ContrastActionGameProps {
  hero: PupHeroId;
  onCelebrate?: (headline: string, subline?: string, mood?: BuddyMood, emoji?: string) => void;
  onRecordResult: (itemId: string, wasCorrect: boolean) => void;
  onCompleteRound: (stars: number) => StickerDef | null;
  onBack: () => void;
}

interface ParadeStep {
  id: string;
  targetItemId: string;
  mode: 'fast' | 'slow' | 'stop';
  requiredTaps: number;
  label: string;
  audioKey: string;
  buddyMood: BuddyMood;
}

const STEPS: ParadeStep[] = [
  { id: 'st-1', targetItemId: 'w5-fast', mode: 'fast', requiredTaps: 3, label: 'Run FAST! Tap 3x!', audioKey: 'cmd_run_fast', buddyMood: 'run' },
  { id: 'st-2', targetItemId: 'w5-slow', mode: 'slow', requiredTaps: 2, label: 'Walk sloooow!', audioKey: 'cmd_walk_slow', buddyMood: 'walk' },
  { id: 'st-3', targetItemId: 'w1-run', mode: 'stop', requiredTaps: 1, label: 'WHOA! STOP! Freeze!', audioKey: 'cmd_stop', buddyMood: 'freeze' },
  { id: 'st-4', targetItemId: 'w5-fast', mode: 'fast', requiredTaps: 3, label: 'Run FAST to the tree!', audioKey: 'cmd_run_to_tree', buddyMood: 'run' },
  { id: 'st-5', targetItemId: 'w5-slow', mode: 'slow', requiredTaps: 2, label: 'Tiptoe sloooow!', audioKey: 'cmd_walk_slow', buddyMood: 'walk' },
];

/**
 * Game 3: Rescue Patrol Dash! (Fast / Slow / Stop! with Parallax Road & Police Siren!)
 */
export const ContrastActionGame: React.FC<ContrastActionGameProps> = ({
  hero,
  onCelebrate,
  onRecordResult,
  onCompleteRound,
  onBack,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [tapsDone, setTapsDone] = useState(0);
  const [buddyPos, setBuddyPos] = useState(14);
  const [celebrating, setCelebrating] = useState(false);
  const [flashStop, setFlashStop] = useState(false);
  const [finished, setFinished] = useState(false);
  const [unlockedSticker, setUnlockedSticker] = useState<StickerDef | null>(null);

  const lockRef = useRef(false);
  const mountedRef = useRef(true);
  const stepTokenRef = useRef(0);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current.clear();
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      timersRef.current.delete(t);
      if (mountedRef.current) fn();
    }, ms);
    timersRef.current.add(t);
    return t;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stepTokenRef.current++;
      clearTimers();
      audioEngine.stop();
    };
  }, [clearTimers]);

  const step = STEPS[stepIdx];

  useEffect(() => {
    if (!finished && step) {
      lockRef.current = false;
      setTapsDone(0);
      setFlashStop(step.mode === 'stop');
      const t = scheduleTimer(() => {
        void audioEngine.play(step.audioKey);
      }, 260);
      return () => {
        clearTimeout(t);
        timersRef.current.delete(t);
      };
    }
  }, [stepIdx, finished, step, scheduleTimer]);

  const handleActionChoice = async (choice: 'fast' | 'slow' | 'stop') => {
    if (lockRef.current || !step) return;
    const myToken = stepTokenRef.current;

    if (choice === step.mode) {
      const nextTaps = tapsDone + 1;
      setTapsDone(nextTaps);

      if (choice === 'fast') {
        audioEngine.playSfx('turbo_rev');
        setBuddyPos((p) => Math.min(80, p + 9));
      } else if (choice === 'slow') {
        audioEngine.playSfx('boing');
        setBuddyPos((p) => Math.min(80, p + 6));
      } else {
        audioEngine.playSfx('screech');
        setFlashStop(false);
      }

      if (nextTaps >= step.requiredTaps) {
        lockRef.current = true;
        setCelebrating(true);
        onRecordResult(step.targetItemId, true);
        onCelebrate?.(
          step.mode === 'stop' ? 'SUPER FREEZE!!' : step.mode === 'fast' ? 'TURBO ZOOM!!' : 'PAWSOME SLOW!!',
          step.label,
          step.buddyMood,
          step.mode === 'stop' ? '❄️' : step.mode === 'fast' ? '🔥' : '🐌',
        );

        try {
          confetti({ particleCount: 45, spread: 70, origin: { y: 0.6 } });
        } catch {
          // ignore
        }

        await audioEngine.playRandomCheer();
        if (!mountedRef.current || myToken !== stepTokenRef.current) return;

        scheduleTimer(() => {
          if (myToken !== stepTokenRef.current) return;
          setCelebrating(false);
          if (stepIdx + 1 >= STEPS.length) {
            setBuddyPos(82);
            const sticker = onCompleteRound(STEPS.length);
            setUnlockedSticker(sticker);
            setFinished(true);
          } else {
            setStepIdx((i) => i + 1);
          }
        }, 520);
      }
    } else {
      audioEngine.playSfx('gentle');
      await audioEngine.play(step.audioKey);
    }
  };

  const handlePlayAgain = () => {
    stepTokenRef.current++;
    clearTimers();
    audioEngine.stop();
    lockRef.current = false;
    setFinished(false);
    setUnlockedSticker(null);
    setStepIdx(0);
    setTapsDone(0);
    setBuddyPos(14);
    setCelebrating(false);
  };

  const isFrozen = step?.mode === 'stop' && celebrating;
  const currentBuddyMood: BuddyMood = celebrating
    ? step.buddyMood
    : tapsDone > 0
      ? step.buddyMood
      : step?.mode === 'stop'
        ? 'run'
        : 'idle';

  const roadDuration = isFrozen ? 0 : step?.mode === 'fast' ? 0.35 : step?.mode === 'slow' ? 3.2 : 0.65;

  return (
    <div className="min-h-[100dvh] flex flex-col pb-8">
      <GameHeader
        title="Rescue Patrol Dash!"
        current={stepIdx + (finished ? 1 : 0)}
        total={STEPS.length}
        onBack={() => {
          stepTokenRef.current++;
          clearTimers();
          audioEngine.stop();
          onBack();
        }}
        onReplayAudio={() => step && void audioEngine.play(step.audioKey)}
      />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 flex flex-col items-center justify-center gap-5">
        {step && (
          <div className="flex flex-col items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              animate={flashStop ? { scale: [1, 1.08, 1] } : undefined}
              transition={flashStop ? { duration: 0.5, repeat: Infinity } : undefined}
              onClick={() => void audioEngine.play(step.audioKey)}
              className={`flex items-center gap-3 px-7 py-3.5 rounded-full shadow-lg border-4 text-2xl sm:text-3xl font-black text-white ${
                step.mode === 'stop'
                  ? 'bg-gradient-to-r from-red-500 to-rose-600 border-red-200'
                  : step.mode === 'fast'
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 border-sky-200'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 border-emerald-200'
              }`}
            >
              <Volume2 className="w-8 h-8 animate-pulse" />
              <span>{step.label}</span>
            </motion.button>

            {step.requiredTaps > 1 && (
              <div className="flex items-center gap-2">
                {Array.from({ length: step.requiredTaps }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-8 h-3.5 rounded-full transition-all ${
                      i < tapsDone ? 'bg-amber-400 scale-110 shadow' : 'bg-white/80 border border-slate-300'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Cinematic Parallax Rescue Road Track */}
        <div
          className={`relative w-full h-56 sm:h-64 rounded-[2.4rem] border-4 shadow-xl overflow-hidden transition-colors ${
            flashStop
              ? 'bg-gradient-to-b from-rose-200 via-sky-100 to-emerald-200 border-red-400'
              : 'bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-200 border-white'
          }`}
        >
          <div className="absolute top-3 left-4 right-4 flex items-center justify-between">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 shadow-sm">
              <motion.span
                animate={{ opacity: [1, 0.2, 1] }}
                transition={{ duration: 0.45, repeat: Infinity }}
                className="w-3.5 h-3.5 rounded-full bg-red-500"
              />
              <motion.span
                animate={{ opacity: [0.2, 1, 0.2] }}
                transition={{ duration: 0.45, repeat: Infinity }}
                className="w-3.5 h-3.5 rounded-full bg-blue-600"
              />
              <span className="text-xs font-black text-blue-800">RESCUE PATROL</span>
            </div>

            {step?.mode === 'stop' && (
              <motion.span
                animate={{ scale: [1, 1.25, 1] }}
                transition={{ duration: 0.45, repeat: Infinity }}
                className="px-3.5 py-1 rounded-full bg-red-600 text-white font-black text-sm shadow"
              >
                🛑 FREEZE!
              </motion.span>
            )}
          </div>

          {roadDuration > 0 && (
            <motion.div
              animate={{ x: ['100%', '-120%'] }}
              transition={{ duration: roadDuration * 4.5, repeat: Infinity, ease: 'linear' }}
              className="absolute top-12 left-0 text-4xl opacity-80 pointer-events-none"
            >
              ☁️ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ☁️
            </motion.div>
          )}

          <div className="absolute bottom-0 inset-x-0 h-20 bg-slate-700 border-t-4 border-emerald-500 overflow-hidden">
            {roadDuration > 0 && (
              <motion.div
                animate={{ x: [0, -80] }}
                transition={{ duration: roadDuration, repeat: Infinity, ease: 'linear' }}
                className="absolute top-1/2 -translate-y-1/2 left-0 w-[200%] flex gap-8"
              >
                {Array.from({ length: 18 }).map((_, i) => (
                  <span key={i} className="w-12 h-2.5 rounded-full bg-amber-300 shrink-0" />
                ))}
              </motion.div>
            )}
          </div>

          <div className="absolute right-2 bottom-10 pointer-events-none">
            <VocabArt artId="tree" className="w-28 h-28 sm:w-32 sm:h-32" />
          </div>

          <motion.div
            animate={{ left: `${buddyPos}%` }}
            transition={{ type: 'spring', stiffness: step?.mode === 'fast' ? 160 : 35, damping: 14 }}
            className="absolute bottom-6 -translate-x-1/2 flex items-center"
          >
            {step?.mode === 'fast' && tapsDone > 0 && (
              <motion.span
                animate={{ scale: [0.9, 1.35, 0.9] }}
                transition={{ duration: 0.25, repeat: Infinity }}
                className="text-3xl -mr-4"
              >
                🔥💨
              </motion.span>
            )}
            <RainbowBuddy hero={hero} mood={currentBuddyMood} className="w-30 h-30 sm:w-36 sm:h-36" />
          </motion.div>
        </div>

        {/* 3 Giant Tactile Rescue Controls */}
        <div className="w-full grid grid-cols-3 gap-3 sm:gap-5 max-w-2xl">
          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            animate={step?.mode === 'fast' ? { scale: [1, 1.06, 1] } : undefined}
            transition={step?.mode === 'fast' ? { duration: 0.65, repeat: Infinity } : undefined}
            onClick={() => void handleActionChoice('fast')}
            className="card-tactile rounded-[2rem] bg-gradient-to-b from-blue-500 to-blue-700 border-4 border-white p-4 sm:p-5 flex flex-col items-center gap-2 text-white"
          >
            <Flame className="w-10 h-10 sm:w-12 sm:h-12 fill-amber-300 text-amber-200" />
            <span className="text-xl sm:text-2xl font-black">FAST!</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            animate={step?.mode === 'slow' ? { scale: [1, 1.04, 1] } : undefined}
            transition={step?.mode === 'slow' ? { duration: 1.4, repeat: Infinity } : undefined}
            onClick={() => void handleActionChoice('slow')}
            className="card-tactile rounded-[2rem] bg-gradient-to-b from-emerald-400 to-teal-600 border-4 border-white p-4 sm:p-5 flex flex-col items-center gap-2 text-white"
          >
            <Snail className="w-10 h-10 sm:w-12 sm:h-12" />
            <span className="text-xl sm:text-2xl font-black">SLOW</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            animate={step?.mode === 'stop' ? { scale: [1, 1.08, 1] } : undefined}
            transition={step?.mode === 'stop' ? { duration: 0.5, repeat: Infinity } : undefined}
            onClick={() => void handleActionChoice('stop')}
            className="card-tactile rounded-[2rem] bg-gradient-to-b from-red-500 to-rose-700 border-4 border-white p-4 sm:p-5 flex flex-col items-center gap-2 text-white"
          >
            <Hand className="w-10 h-10 sm:w-12 sm:h-12" />
            <span className="text-xl sm:text-2xl font-black">STOP!</span>
          </motion.button>
        </div>
      </main>

      {finished && (
        <RoundCompleteModal
          starsEarned={STEPS.length}
          newSticker={unlockedSticker}
          onPlayAgain={handlePlayAgain}
          onGoHome={onBack}
        />
      )}
    </div>
  );
};
