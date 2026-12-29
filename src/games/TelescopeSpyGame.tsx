import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Search, Sparkles, Volume2 } from 'lucide-react';
import type { ArtId, ParentSettings, StickerDef } from '../data/types';
import { audioEngine, type SfxName } from '../core/audioEngine';
import { RainbowBuddy, type BuddyMood, type PupHeroId } from '../components/illustrations/RainbowBuddy';
import { VocabArt } from '../components/illustrations/VocabArt';
import { MagicMicButton } from '../components/MagicMicButton';
import { GameHeader } from '../components/GameHeader';
import { RoundCompleteModal } from '../components/RoundCompleteModal';

interface TelescopeSpyGameProps {
  hero: PupHeroId;
  settings: ParentSettings;
  onCelebrate?: (headline: string, subline?: string, mood?: BuddyMood, emoji?: string) => void;
  onRecordResult: (itemId: string, wasCorrect: boolean) => void;
  onCompleteRound: (stars: number) => StickerDef | null;
  onBack: () => void;
}

interface SpyTarget {
  id: string;
  itemId: string;
  word: string;
  artId: ArtId;
  sentence: string;
  answerAudioKey: string;
  sfx: SfxName;
  spotEmoji: string;
  spotLabel: string;
  /** Position on the panoramic lookout meadow (percentages) */
  xPct: number;
  yPct: number;
  keywords: string[];
}

const SPY_ROUNDS: SpyTarget[] = [
  {
    id: 'spy-dog',
    itemId: 'w6-dog',
    word: 'dog',
    artId: 'dog',
    sentence: 'That is a dog!',
    answerAudioKey: 's_that_is_a_dog',
    sfx: 'boing',
    spotEmoji: '🌿',
    spotLabel: 'Park Bush',
    xPct: 24,
    yPct: 58,
    keywords: ['dog', 'that is a dog'],
  },
  {
    id: 'spy-penguin',
    itemId: 'w6-penguin',
    word: 'penguin',
    artId: 'penguin',
    sentence: 'That is a penguin!',
    answerAudioKey: 's_that_is_a_penguin',
    sfx: 'slide_up',
    spotEmoji: '🧊',
    spotLabel: 'Snow Hill',
    xPct: 76,
    yPct: 40,
    keywords: ['penguin', 'that is a penguin'],
  },
  {
    id: 'spy-horse',
    itemId: 'w6-horse',
    word: 'horse',
    artId: 'horse',
    sentence: 'That is a horse!',
    answerAudioKey: 's_that_is_a_horse',
    sfx: 'turbo_rev',
    spotEmoji: '🌾',
    spotLabel: 'Green Ranch',
    xPct: 52,
    yPct: 54,
    keywords: ['horse', 'that is a horse'],
  },
  {
    id: 'spy-cat',
    itemId: 'w6-cat',
    word: 'cat',
    artId: 'cat',
    sentence: 'That is a cat!',
    answerAudioKey: 's_that_is_a_cat',
    sfx: 'giggle',
    spotEmoji: '🌳',
    spotLabel: 'Big Tree',
    xPct: 28,
    yPct: 36,
    keywords: ['cat', 'that is a cat'],
  },
  {
    id: 'spy-bull',
    itemId: 'w6-bull',
    word: 'bull',
    artId: 'bull',
    sentence: 'That is a bull!',
    answerAudioKey: 's_that_is_a_bull',
    sfx: 'bonk',
    spotEmoji: '⛰️',
    spotLabel: 'Golden Hill',
    xPct: 72,
    yPct: 62,
    keywords: ['bull', 'that is a bull'],
  },
];

/**
 * Chapter 6 Signature Game: Lookout Telescope ("Animals Far Away!")
 * - Child taps the glowing wiggling spot far away in the horizon to zoom in with the telescope lens!
 * - Hero asks "What's that?" -> reveals the animated animal up close: "That is a penguin!"
 * - Includes 1-tap Magic Mic bonus ("Say 'That is a penguin!' +⭐") + friendly Next button.
 */
export const TelescopeSpyGame: React.FC<TelescopeSpyGameProps> = ({
  hero,
  settings,
  onCelebrate,
  onRecordResult,
  onCompleteRound,
  onBack,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [phase, setPhase] = useState<'scan' | 'zoomed'>('scan');
  const [spottedIds, setSpottedIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [unlockedSticker, setUnlockedSticker] = useState<StickerDef | null>(null);

  const mountedRef = useRef(true);
  const actionTokenRef = useRef(0);
  const advancingRef = useRef(false);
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

  const current = SPY_ROUNDS[roundIdx];

  useEffect(() => {
    if (!finished && current) {
      advancingRef.current = false;
      setPhase('scan');
      const t = scheduleTimer(() => {
        void audioEngine.play(roundIdx === 0 ? 'telescope_intro' : 'q_whats_that');
      }, 240);
      return () => {
        clearTimeout(t);
        timersRef.current.delete(t);
      };
    }
  }, [roundIdx, finished, current, scheduleTimer]);

  const handleSpotTap = async (target: SpyTarget) => {
    if (phase !== 'scan' || !current) return;
    if (target.id !== current.id) {
      audioEngine.playSfx('gentle');
      void audioEngine.play('q_whats_that');
      return;
    }

    const myToken = ++actionTokenRef.current;
    setPhase('zoomed');
    setSpottedIds((prev) => (prev.includes(target.id) ? prev : [...prev, target.id]));
    audioEngine.playSfx(target.sfx);
    onRecordResult(target.itemId, true);
    onCelebrate?.('I SPY!! 🔭', target.sentence.toUpperCase(), 'jump', '🔭');

    try {
      confetti({
        particleCount: 44,
        spread: 72,
        origin: { y: 0.56 },
        colors: ['#38BDF8', '#FACC15', '#34D399', '#F472B6'],
      });
    } catch {
      // ignore
    }

    await audioEngine.play(target.answerAudioKey);
    if (!mountedRef.current || myToken !== actionTokenRef.current) return;
  };

  const advanceRound = useCallback(() => {
    if (advancingRef.current) return;
    advancingRef.current = true;
    actionTokenRef.current++;
    clearTimers();
    audioEngine.stop();

    if (roundIdx + 1 >= SPY_ROUNDS.length) {
      const sticker = onCompleteRound(SPY_ROUNDS.length);
      setUnlockedSticker(sticker);
      setFinished(true);
    } else {
      setRoundIdx((i) => i + 1);
    }
  }, [clearTimers, onCompleteRound, roundIdx]);

  const handleBonusSpoke = async () => {
    if (!current || advancingRef.current) return;
    const myToken = actionTokenRef.current;
    audioEngine.playSfx('fanfare');
    onRecordResult(current.itemId, true);
    onCelebrate?.('SUPER SPY!!', `${current.sentence} +⭐`, 'happy', '🎤');
    await audioEngine.playRandomCheer();
    if (!mountedRef.current || myToken !== actionTokenRef.current) return;
    scheduleTimer(() => {
      if (myToken === actionTokenRef.current) advanceRound();
    }, 400);
  };

  const handlePlayAgain = () => {
    actionTokenRef.current++;
    clearTimers();
    audioEngine.stop();
    advancingRef.current = false;
    setFinished(false);
    setUnlockedSticker(null);
    setRoundIdx(0);
    setSpottedIds([]);
    setPhase('scan');
  };

  return (
    <div className="min-h-[100dvh] flex flex-col pb-8">
      <GameHeader
        title="Lookout Telescope!"
        current={roundIdx + (finished ? 1 : 0)}
        total={SPY_ROUNDS.length}
        onBack={() => {
          actionTokenRef.current++;
          clearTimers();
          audioEngine.stop();
          onBack();
        }}
        onReplayAudio={() => {
          if (!current) return;
          void audioEngine.play(phase === 'zoomed' ? current.answerAudioKey : 'q_whats_that');
        }}
      />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 flex flex-col items-center justify-center gap-4">
        {current && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => void audioEngine.play(phase === 'zoomed' ? current.answerAudioKey : 'q_whats_that')}
            className="flex items-center gap-2.5 px-6 py-3 rounded-full bg-white border-4 border-sky-300 shadow-md text-2xl sm:text-3xl font-black text-sky-700"
          >
            <Volume2 className="w-7 h-7 text-sky-500 animate-pulse" />
            <span>{phase === 'zoomed' ? current.sentence : "Look far away! What's that?"}</span>
          </motion.button>
        )}

        {/* Panoramic Scenic Lookout Stage */}
        <div className="relative w-full h-72 sm:h-80 rounded-[2.4rem] border-4 border-white shadow-xl overflow-hidden bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-300">
          {/* Far mountains & snowy peak backdrop */}
          <div className="absolute inset-x-0 bottom-20 h-28 bg-gradient-to-t from-emerald-500/70 to-transparent pointer-events-none" />
          <div className="absolute top-6 left-8 text-4xl opacity-80 pointer-events-none">☁️</div>
          <div className="absolute top-8 right-12 text-4xl opacity-90 pointer-events-none">☀️</div>
          <div className="absolute top-20 right-16 text-5xl opacity-75 pointer-events-none">🏔️</div>
          <div className="absolute bottom-6 left-4 pointer-events-none">
            <RainbowBuddy
              hero={hero}
              mood={phase === 'zoomed' ? 'happy' : 'idle'}
              className="w-24 h-24 sm:w-28 sm:h-28"
            />
          </div>

          {/* Interactive Distant Animal Spots */}
          {phase === 'scan' &&
            SPY_ROUNDS.map((spot) => {
              const isCurrent = current?.id === spot.id;
              const alreadyFound = spottedIds.includes(spot.id);
              return (
                <motion.button
                  key={spot.id}
                  type="button"
                  data-testid={`spy-spot-${spot.word}`}
                  style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                  animate={
                    isCurrent
                      ? { scale: [1, 1.18, 1], rotate: [-4, 4, -4] }
                      : { scale: 1 }
                  }
                  transition={isCurrent ? { duration: 1.0, repeat: Infinity } : undefined}
                  whileTap={{ scale: 0.88 }}
                  onClick={() => void handleSpotTap(spot)}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-2.5 sm:p-3 border-4 shadow-lg flex flex-col items-center justify-center transition ${
                    isCurrent
                      ? 'bg-amber-300 border-white ring-4 ring-amber-400/70 z-20'
                      : alreadyFound
                        ? 'bg-emerald-100/90 border-emerald-300 opacity-85 z-10'
                        : 'bg-white/75 border-white/90 opacity-80 z-10'
                  }`}
                >
                  {isCurrent ? (
                    <>
                      <span className="text-3xl sm:text-4xl">{spot.spotEmoji}</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-black mt-0.5">
                        <Search className="w-3 h-3" />
                        <span>TAP!</span>
                      </span>
                    </>
                  ) : alreadyFound ? (
                    <span className="text-2xl">⭐</span>
                  ) : (
                    <span className="text-2xl opacity-75">{spot.spotEmoji}</span>
                  )}
                </motion.button>
              );
            })}

          {/* Telescope Zoomed-In Circular Lens Overlay! */}
          <AnimatePresence>
            {phase === 'zoomed' && current && (
              <motion.div
                initial={{ scale: 0.35, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: 'spring', bounce: 0.45 }}
                className="absolute inset-0 z-30 bg-slate-900/65 backdrop-blur-[2px] flex items-center justify-center p-4"
              >
                <button
                  type="button"
                  onClick={() => void audioEngine.play(current.answerAudioKey)}
                  className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full bg-white border-[8px] border-amber-400 ring-8 ring-slate-900/80 shadow-2xl flex flex-col items-center justify-center gap-2 p-4"
                >
                  <span className="absolute -top-3 px-3 py-0.5 rounded-full bg-blue-600 text-white text-xs font-black border-2 border-white shadow">
                    🔭 ZOOMED IN!
                  </span>
                  <VocabArt artId={current.artId} className="w-32 h-32 sm:w-36 sm:h-36" />
                  <span className="text-2xl sm:text-3xl font-black text-blue-800">
                    {current.sentence}
                  </span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bonus Speak & Next Strip once spotted! */}
        <AnimatePresence>
          {phase === 'zoomed' && current && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 12, opacity: 0 }}
              className="w-full max-w-xl rounded-3xl bg-white/95 border-4 border-sky-300 shadow-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3"
            >
              <MagicMicButton
                compact
                label={`Say "${current.sentence}"! +⭐`}
                expectedKeywords={current.keywords}
                enableVoiceEcho={settings.enableVoiceEcho}
                enableKeywordAsr={settings.enableKeywordAsr}
                onSuccess={() => void handleBonusSpoke()}
              />
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={advanceRound}
                className="px-6 py-3 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-black text-lg inline-flex items-center gap-1.5 shadow-md"
              >
                <Sparkles className="w-4 h-4" />
                <span>Next</span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {finished && (
        <RoundCompleteModal
          starsEarned={SPY_ROUNDS.length}
          newSticker={unlockedSticker}
          onPlayAgain={handlePlayAgain}
          onGoHome={onBack}
        />
      )}
    </div>
  );
};
