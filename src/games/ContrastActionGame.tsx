import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { Flame, Hand, Snail, Volume2 } from 'lucide-react';
import type { StickerDef } from '../data/types';
import { audioEngine } from '../core/audioEngine';
import { RainbowBuddy, type BuddyMood } from '../components/illustrations/RainbowBuddy';
import { VocabArt } from '../components/illustrations/VocabArt';
import { GameHeader } from '../components/GameHeader';
import { RoundCompleteModal } from '../components/RoundCompleteModal';

interface ContrastActionGameProps {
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
 * Game 3: Physical Interactive Fast / Slow / Stop! Parade
 * - FAST requires mashing the turbo button 3x rapidly with rocket flames & dust puffs!
 * - SLOW requires gentle tiptoe taps with sleepy snail sway!
 * - STOP triggers a funny freeze-frame snowflake flash!
 */
export const ContrastActionGame: React.FC<ContrastActionGameProps> = ({
  onRecordResult,
  onCompleteRound,
  onBack,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [tapsDone, setTapsDone] = useState(0);
  const [buddyPos, setBuddyPos] = useState(10);
  const [celebrating, setCelebrating] = useState(false);
  const [flashStop, setFlashStop] = useState(false);
  const [finished, setFinished] = useState(false);
  const [unlockedSticker, setUnlockedSticker] = useState<StickerDef | null>(null);
  const lockRef = useRef(false);

  const step = STEPS[stepIdx];

  useEffect(() => {
    if (!finished && step) {
      lockRef.current = false;
      setTapsDone(0);
      setFlashStop(step.mode === 'stop');
      const t = setTimeout(() => {
        void audioEngine.play(step.audioKey);
      }, 260);
      return () => clearTimeout(t);
    }
  }, [stepIdx, finished, step]);

  const handleActionChoice = async (choice: 'fast' | 'slow' | 'stop') => {
    if (lockRef.current || !step) return;

    if (choice === step.mode) {
      const nextTaps = tapsDone + 1;
      setTapsDone(nextTaps);

      if (choice === 'fast') {
        audioEngine.playSfx('whoosh');
        setBuddyPos((p) => Math.min(82, p + 9));
      } else if (choice === 'slow') {
        audioEngine.playSfx('pop');
        setBuddyPos((p) => Math.min(82, p + 6));
      } else {
        audioEngine.playSfx('freeze');
        setFlashStop(false);
      }

      if (nextTaps >= step.requiredTaps) {
        lockRef.current = true;
        setCelebrating(true);
        onRecordResult(step.targetItemId, true);

        try {
          confetti({
            particleCount: 40,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {
          // ignore
        }

        await audioEngine.playRandomCheer();

        setTimeout(() => {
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
    setFinished(false);
    setUnlockedSticker(null);
    setStepIdx(0);
    setTapsDone(0);
    setBuddyPos(10);
  };

  const currentBuddyMood: BuddyMood = celebrating
    ? step.buddyMood
    : tapsDone > 0
      ? step.buddyMood
      : step?.mode === 'stop'
        ? 'run'
        : 'idle';

  return (
    <div className="min-h-[100dvh] flex flex-col pb-8">
      <GameHeader
        title="Fast · Slow · Stop!"
        current={stepIdx + (finished ? 1 : 0)}
        total={STEPS.length}
        onBack={() => {
          audioEngine.stop();
          onBack();
        }}
        onReplayAudio={() => step && void audioEngine.play(step.audioKey)}
      />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 flex flex-col items-center justify-center gap-5">
        {/* Voice instruction banner + Tap Power Meter */}
        {step && (
          <div className="flex flex-col items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              animate={flashStop ? { scale: [1, 1.08, 1] } : undefined}
              transition={flashStop ? { duration: 0.55, repeat: Infinity } : undefined}
              onClick={() => void audioEngine.play(step.audioKey)}
              className={`flex items-center gap-3 px-7 py-3.5 rounded-full shadow-lg border-4 text-2xl sm:text-3xl font-black text-white ${
                step.mode === 'stop'
                  ? 'bg-gradient-to-r from-red-500 to-rose-600 border-red-200'
                  : step.mode === 'fast'
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 border-amber-200'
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
                    className={`w-6 h-3 rounded-full transition-all ${
                      i < tapsDone ? 'bg-orange-500 scale-110' : 'bg-amber-200'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Interactive grassy track towards the Tree! */}
        <div
          className={`relative w-full h-52 sm:h-60 rounded-[2.2rem] border-4 shadow-inner overflow-hidden transition-colors ${
            flashStop
              ? 'bg-gradient-to-b from-rose-200 via-sky-100 to-emerald-200 border-rose-400'
              : 'bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-200 border-white'
          }`}
        >
          {/* Traffic light / Sun */}
          <div className="absolute top-3 left-5 flex items-center gap-2">
            <div className="w-11 h-11 rounded-full bg-amber-300 shadow-md" />
            {step?.mode === 'stop' && (
              <motion.span
                animate={{ scale: [1, 1.25, 1] }}
                transition={{ duration: 0.45, repeat: Infinity }}
                className="px-3 py-1 rounded-full bg-red-600 text-white font-black text-sm shadow"
              >
                🛑 FREEZE!
              </motion.span>
            )}
          </div>

          {/* Grass stripe */}
          <div className="absolute bottom-0 inset-x-0 h-16 bg-emerald-400/80 border-t-4 border-emerald-500/40" />

          {/* Destination Tree on right */}
          <div className="absolute right-2 bottom-4 pointer-events-none">
            <VocabArt artId="tree" className="w-28 h-28 sm:w-32 sm:h-32" />
          </div>

          {/* Moving Rainbow Buddy with Turbo Flame when going FAST */}
          <motion.div
            animate={{ left: `${buddyPos}%` }}
            transition={{ type: 'spring', stiffness: step?.mode === 'fast' ? 160 : 35, damping: 14 }}
            className="absolute bottom-3 -translate-x-1/2 flex items-center"
          >
            {step?.mode === 'fast' && tapsDone > 0 && (
              <span className="text-3xl -mr-4 animate-bounce">🔥💨</span>
            )}
            <RainbowBuddy mood={currentBuddyMood} className="w-28 h-28 sm:w-32 sm:h-32" />
          </motion.div>
        </div>

        {/* 3 Giant Tactile Action Controls */}
        <div className="w-full grid grid-cols-3 gap-3 sm:gap-5 max-w-2xl">
          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            animate={step?.mode === 'fast' ? { scale: [1, 1.05, 1] } : undefined}
            transition={step?.mode === 'fast' ? { duration: 0.7, repeat: Infinity } : undefined}
            onClick={() => void handleActionChoice('fast')}
            className="card-tactile rounded-[2rem] bg-gradient-to-b from-orange-400 to-amber-500 border-4 border-white p-4 sm:p-5 flex flex-col items-center gap-2 text-white"
          >
            <Flame className="w-10 h-10 sm:w-12 sm:h-12 fill-yellow-200" />
            <span className="text-xl sm:text-2xl font-black">FAST!</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            animate={step?.mode === 'slow' ? { scale: [1, 1.04, 1] } : undefined}
            transition={step?.mode === 'slow' ? { duration: 1.4, repeat: Infinity } : undefined}
            onClick={() => void handleActionChoice('slow')}
            className="card-tactile rounded-[2rem] bg-gradient-to-b from-emerald-400 to-teal-500 border-4 border-white p-4 sm:p-5 flex flex-col items-center gap-2 text-white"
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
            className="card-tactile rounded-[2rem] bg-gradient-to-b from-rose-500 to-red-600 border-4 border-white p-4 sm:p-5 flex flex-col items-center gap-2 text-white"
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
