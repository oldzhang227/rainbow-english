import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Volume2 } from 'lucide-react';
import type { ItemMastery, StickerDef, VocabItem, WeekUnit } from '../data/types';
import { pickWeightedItems } from '../core/masteryEngine';
import { audioEngine } from '../core/audioEngine';
import { VocabArt } from '../components/illustrations/VocabArt';
import { GameHeader } from '../components/GameHeader';
import { RoundCompleteModal } from '../components/RoundCompleteModal';
import type { BuddyMood } from '../components/illustrations/RainbowBuddy';

interface MagicCurtainGameProps {
  week: WeekUnit;
  mastery: Record<string, ItemMastery>;
  highWinRateMode: boolean;
  onCelebrate?: (headline: string, subline?: string, mood?: BuddyMood, emoji?: string) => void;
  onRecordResult: (itemId: string, wasCorrect: boolean) => void;
  onCompleteRound: (stars: number) => StickerDef | null;
  onBack: () => void;
}

const TOTAL_ROUNDS = 4;

/**
 * Game 2: Magic Curtain — Dual Mode!
 * - Mode A: Peek-a-boo "What's missing?"
 * - Mode B: Rhythm Guess ("Kick or play? Kick or play!")
 */
export const MagicCurtainGame: React.FC<MagicCurtainGameProps> = ({
  week,
  mastery,
  highWinRateMode,
  onCelebrate,
  onRecordResult,
  onCompleteRound,
  onBack,
}) => {
  const [mode, setMode] = useState<'missing' | 'rhythm'>('missing');
  const [roundIdx, setRoundIdx] = useState(0);
  const [roundSeed, setRoundSeed] = useState(0);
  const [phase, setPhase] = useState<'preview' | 'curtain' | 'guess' | 'reveal'>('preview');
  const [revealedItem, setRevealedItem] = useState<VocabItem | null>(null);
  const [wonRhythm, setWonRhythm] = useState(true);
  const [finished, setFinished] = useState(false);
  const [unlockedSticker, setUnlockedSticker] = useState<StickerDef | null>(null);

  const mountedRef = useRef(true);
  const actionTokenRef = useRef(0);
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
      actionTokenRef.current++;
      clearTimers();
      audioEngine.stop();
    };
  }, [clearTimers]);

  // Mode A: 3 cards per round
  const missingTrio = useMemo(() => {
    return pickWeightedItems(week.vocab, mastery, 3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [week.weekNumber, roundIdx, roundSeed, mode]);

  const missingIndex = useMemo(() => (roundIdx + roundSeed) % 3, [roundIdx, roundSeed]);
  const missingTarget = missingTrio[missingIndex];

  // Mode B: Rhythm pair
  const rhythmPair = week.rhythmPairs[(roundIdx + roundSeed) % week.rhythmPairs.length];
  const leftVocab = week.vocab.find((v) => v.id === rhythmPair.leftVocabId) ?? week.vocab[0];
  const rightVocab = week.vocab.find((v) => v.id === rhythmPair.rightVocabId) ?? week.vocab[1];

  const startMissingRound = useCallback(() => {
    const myToken = ++actionTokenRef.current;
    clearTimers();
    setPhase('preview');
    setRevealedItem(null);
    scheduleTimer(() => {
      if (myToken !== actionTokenRef.current) return;
      audioEngine.playSfx('magic');
      setPhase('curtain');
    }, 1800);
    scheduleTimer(() => {
      if (myToken !== actionTokenRef.current) return;
      setPhase('guess');
      void audioEngine.play('whats_missing');
    }, 2800);
    return () => {
      clearTimers();
    };
  }, [clearTimers, scheduleTimer]);

  const startRhythmRound = useCallback(() => {
    const myToken = ++actionTokenRef.current;
    clearTimers();
    setPhase('guess');
    setRevealedItem(null);
    scheduleTimer(() => {
      if (myToken !== actionTokenRef.current) return;
      void audioEngine.play(rhythmPair.chantAudioKey);
    }, 250);
    return () => {
      clearTimers();
    };
  }, [clearTimers, rhythmPair.chantAudioKey, scheduleTimer]);

  useEffect(() => {
    if (finished) return;
    if (mode === 'missing') {
      return startMissingRound();
    } else {
      return startRhythmRound();
    }
  }, [mode, roundIdx, roundSeed, finished, startMissingRound, startRhythmRound]);

  const advanceRound = useCallback(() => {
    actionTokenRef.current++;
    clearTimers();
    if (roundIdx + 1 >= TOTAL_ROUNDS) {
      const sticker = onCompleteRound(TOTAL_ROUNDS);
      setUnlockedSticker(sticker);
      setFinished(true);
    } else {
      setRoundIdx((i) => i + 1);
    }
  }, [clearTimers, onCompleteRound, roundIdx]);

  const handleGuessMissing = async (picked: VocabItem) => {
    if (phase !== 'guess' || !missingTarget) return;
    const myToken = actionTokenRef.current;

    if (picked.id === missingTarget.id) {
      setPhase('reveal');
      setRevealedItem(missingTarget);
      audioEngine.playSfx('fanfare');
      onRecordResult(missingTarget.id, true);
      onCelebrate?.('MAGIC STAR!!', `${missingTarget.word.toUpperCase()}!`, 'jump', '✨');
      await audioEngine.play(missingTarget.yesConfirmKey);
      if (!mountedRef.current || myToken !== actionTokenRef.current) return;
      scheduleTimer(() => {
        if (myToken === actionTokenRef.current) advanceRound();
      }, 600);
    } else {
      audioEngine.playSfx('gentle');
      const ok = await audioEngine.play(picked.audioKey);
      if (!ok || !mountedRef.current || myToken !== actionTokenRef.current) return;
      scheduleTimer(() => {
        if (myToken === actionTokenRef.current) {
          void audioEngine.play('whats_missing');
        }
      }, 400);
    }
  };

  const handleGuessRhythm = async (picked: VocabItem) => {
    if (phase !== 'guess') return;
    const myToken = actionTokenRef.current;
    const other = picked.id === leftVocab.id ? rightVocab : leftVocab;
    const win = highWinRateMode ? Math.random() < 0.82 : Math.random() < 0.55;
    const actual = win ? picked : other;
    setWonRhythm(win);
    setRevealedItem(actual);
    setPhase('reveal');
    onRecordResult(actual.id, true);

    if (win) {
      audioEngine.playSfx('cheer');
      onCelebrate?.('YOU GUESSED IT!!', `${actual.word.toUpperCase()}!`, 'happy', '🎁');
      await audioEngine.play(actual.yesConfirmKey);
    } else {
      audioEngine.playSfx('magic');
      const ok = await audioEngine.play(actual.audioKey);
      if (ok && mountedRef.current && myToken === actionTokenRef.current) {
        await audioEngine.play('gentle_try');
      }
    }
    if (!mountedRef.current || myToken !== actionTokenRef.current) return;
    scheduleTimer(() => {
      if (myToken === actionTokenRef.current) advanceRound();
    }, 800);
  };

  const switchMode = (next: 'missing' | 'rhythm') => {
    actionTokenRef.current++;
    clearTimers();
    audioEngine.stop();
    setRevealedItem(null);
    setRoundIdx(0);
    setPhase(next === 'missing' ? 'preview' : 'guess');
    setMode(next);
  };

  const handlePlayAgain = () => {
    actionTokenRef.current++;
    clearTimers();
    audioEngine.stop();
    setFinished(false);
    setUnlockedSticker(null);
    setRoundIdx(0);
    setRoundSeed((s) => s + 1);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col pb-8">
      <GameHeader
        title={mode === 'missing' ? "What's Missing?" : 'Rhythm Guess'}
        current={roundIdx + (finished ? 1 : 0)}
        total={TOTAL_ROUNDS}
        onBack={() => {
          actionTokenRef.current++;
          clearTimers();
          audioEngine.stop();
          onBack();
        }}
        onReplayAudio={() => {
          if (mode === 'missing') void audioEngine.play('whats_missing');
          else void audioEngine.play(rhythmPair.chantAudioKey);
        }}
      />

      {/* Mode switcher pills */}
      <div className="flex justify-center gap-2 px-4 mb-4">
        <button
          type="button"
          onClick={() => switchMode('missing')}
          className={`px-5 py-2.5 rounded-full font-extrabold text-sm sm:text-base transition ${
            mode === 'missing'
              ? 'bg-violet-500 text-white shadow-md'
              : 'bg-white/80 text-violet-700 border-2 border-violet-200'
          }`}
        >
          👀 What&apos;s Missing?
        </button>
        <button
          type="button"
          onClick={() => switchMode('rhythm')}
          className={`px-5 py-2.5 rounded-full font-extrabold text-sm sm:text-base transition ${
            mode === 'rhythm'
              ? 'bg-pink-500 text-white shadow-md'
              : 'bg-white/80 text-pink-700 border-2 border-pink-200'
          }`}
        >
          🎵 Rhythm Guess
        </button>
      </div>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 flex flex-col items-center justify-center gap-6">
        {mode === 'missing' ? (
          <>
            {/* Stage with 3 slots + Real Sweeping Red Theater Curtains! */}
            <div className="relative w-full max-w-2xl rounded-[2.2rem] bg-white/60 p-3 sm:p-4 border-4 border-white shadow-lg overflow-hidden">
              <motion.div
                initial={false}
                animate={{ x: phase === 'curtain' ? '0%' : '-105%' }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 z-20 bg-gradient-to-r from-red-700 via-red-600 to-rose-600 border-r-4 border-amber-300 flex items-center justify-end pr-4"
              >
                <span className="text-4xl">✨</span>
              </motion.div>
              <motion.div
                initial={false}
                animate={{ x: phase === 'curtain' ? '0%' : '105%' }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                className="pointer-events-none absolute inset-y-0 right-0 w-1/2 z-20 bg-gradient-to-l from-red-700 via-red-600 to-rose-600 border-l-4 border-amber-300 flex items-center justify-start pl-4"
              >
                <span className="text-4xl">🐾</span>
              </motion.div>

              <div className="w-full grid grid-cols-3 gap-3 sm:gap-5">
                {missingTrio.map((item, idx) => {
                  const isHiddenSlot = idx === missingIndex && (phase === 'curtain' || phase === 'guess');
                  const isRevealedSlot = idx === missingIndex && phase === 'reveal';
                  return (
                    <div
                      key={item.id}
                      className={`relative rounded-3xl p-3 sm:p-5 flex flex-col items-center justify-center min-h-[150px] sm:min-h-[190px] border-4 transition-all ${
                        isRevealedSlot
                          ? 'bg-emerald-50 border-emerald-400 shadow-lg'
                          : isHiddenSlot
                            ? 'bg-violet-100 border-dashed border-violet-400'
                            : 'bg-white border-white shadow-md'
                      }`}
                    >
                      <AnimatePresence mode="wait">
                        {phase === 'curtain' ? (
                          <motion.div
                            key="cloud"
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1.1, opacity: 1 }}
                            exit={{ scale: 0.5, opacity: 0 }}
                            className="text-5xl sm:text-6xl"
                          >
                            ☁️✨
                          </motion.div>
                        ) : isHiddenSlot ? (
                          <motion.div
                            key="qmark"
                            initial={{ scale: 0.6 }}
                            animate={{ scale: [1, 1.12, 1] }}
                            transition={{ duration: 1.2, repeat: Infinity }}
                            className="text-6xl font-black text-violet-500"
                          >
                            ?
                          </motion.div>
                        ) : (
                          <motion.div
                            key="card"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="flex flex-col items-center gap-1"
                          >
                            <VocabArt artId={item.artId} className="w-22 h-22 sm:w-28 sm:h-28" />
                            <span className="text-lg sm:text-xl font-black text-slate-700">{item.word}</span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Choice bar */}
            {phase === 'guess' && (
              <motion.div
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="w-full max-w-xl flex flex-col items-center gap-3"
              >
                <div className="text-xl sm:text-2xl font-black text-violet-700">
                  Peek-a-boo! What&apos;s missing?
                </div>
                <div className="grid grid-cols-3 gap-3 w-full">
                  {missingTrio.map((choice) => (
                    <motion.button
                      key={`choice-${choice.id}`}
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => void handleGuessMissing(choice)}
                      className="card-tactile rounded-3xl bg-white border-4 border-violet-200 p-3 flex flex-col items-center gap-1"
                    >
                      <VocabArt artId={choice.artId} className="w-20 h-20" />
                      <span className="text-base sm:text-lg font-extrabold text-slate-700">{choice.word}</span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </>
        ) : (
          /* Mode B: Rhythm Guess with floating musical notes! */
          <div className="w-full max-w-xl flex flex-col items-center gap-6 relative">
            <motion.div
              animate={{ y: [0, -14, 0], rotate: [-12, 12, -12] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              className="absolute -top-3 left-6 text-3xl pointer-events-none"
            >
              🎵
            </motion.div>
            <motion.div
              animate={{ y: [-12, 0, -12], rotate: [12, -12, 12] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className="absolute -top-2 right-6 text-3xl pointer-events-none"
            >
              🎶
            </motion.div>
            <motion.div
              animate={
                phase === 'guess'
                  ? { rotate: [-4, 4, -4], y: [0, -8, 0] }
                  : { scale: [1, 1.12, 1] }
              }
              transition={phase === 'guess' ? { duration: 0.85, repeat: Infinity } : { duration: 0.4 }}
              className="w-48 h-48 sm:w-56 sm:h-56 rounded-[2.5rem] bg-gradient-to-br from-pink-400 via-rose-400 to-amber-400 p-2 shadow-xl flex items-center justify-center"
            >
              <div className="w-full h-full rounded-[2rem] bg-white/95 flex flex-col items-center justify-center gap-2 p-4">
                {phase === 'reveal' && revealedItem ? (
                  <>
                    <VocabArt artId={revealedItem.artId} className="w-28 h-28 sm:w-32 sm:h-32" />
                    <div className="text-2xl font-black text-rose-600 flex items-center gap-1">
                      {wonRhythm && <Sparkles className="w-5 h-5 text-amber-500" />}
                      <span>{revealedItem.word}!</span>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="text-6xl">🎁</span>
                    <button
                      type="button"
                      onClick={() => void audioEngine.play(rhythmPair.chantAudioKey)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-100 text-pink-700 font-extrabold text-sm"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{leftVocab.word} or {rightVocab.word}?</span>
                    </button>
                  </>
                )}
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-4 w-full">
              {[leftVocab, rightVocab].map((item) => (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  disabled={phase !== 'guess'}
                  onClick={() => void handleGuessRhythm(item)}
                  className="card-tactile rounded-[2rem] bg-white border-4 border-pink-200 p-5 flex flex-col items-center gap-2 disabled:opacity-60"
                >
                  <VocabArt artId={item.artId} className="w-24 h-24 sm:w-28 sm:h-28" />
                  <span className="text-2xl font-black text-slate-700">{item.word}</span>
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </main>

      {finished && (
        <RoundCompleteModal
          starsEarned={TOTAL_ROUNDS}
          newSticker={unlockedSticker}
          onPlayAgain={handlePlayAgain}
          onGoHome={onBack}
        />
      )}
    </div>
  );
};
