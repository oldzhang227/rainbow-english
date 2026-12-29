import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Volume2 } from 'lucide-react';
import type { ItemMastery, ParentSettings, StickerDef, VocabItem, WeekUnit } from '../data/types';
import { pickWeightedItems } from '../core/masteryEngine';
import { audioEngine } from '../core/audioEngine';
import { VocabArt } from '../components/illustrations/VocabArt';
import { MagicMicButton } from '../components/MagicMicButton';
import { GameHeader } from '../components/GameHeader';
import { RoundCompleteModal } from '../components/RoundCompleteModal';
import type { BuddyMood } from '../components/illustrations/RainbowBuddy';

interface WhackGameProps {
  week: WeekUnit;
  mastery: Record<string, ItemMastery>;
  settings: ParentSettings;
  onCelebrate?: (headline: string, subline?: string, mood?: BuddyMood, emoji?: string) => void;
  onRecordResult: (itemId: string, wasCorrect: boolean) => void;
  onCompleteRound: (stars: number) => StickerDef | null;
  onBack: () => void;
}

const TOTAL_ROUNDS = 5;
const COMIC_BURSTS = ['BONK! 💥', 'BOING! ✨', 'YAY! 🌟', 'BOOM! 🎉'];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Game 1: Toy Hammer Tap ("BONK!" + Optional Bonus Say-It Echo!)
 */
export const WhackGame: React.FC<WhackGameProps> = ({
  week,
  mastery,
  settings,
  onCelebrate,
  onRecordResult,
  onCompleteRound,
  onBack,
}) => {
  const [roundSeed, setRoundSeed] = useState(0);
  const targets = useMemo(
    () => pickWeightedItems(week.vocab, mastery, TOTAL_ROUNDS),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [week.weekNumber, roundSeed],
  );

  const [roundIdx, setRoundIdx] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [whackedId, setWhackedId] = useState<string | null>(null);
  const [burstText, setBurstText] = useState('BONK! 💥');
  const [showSpeakBonus, setShowSpeakBonus] = useState(false);
  const [locked, setLocked] = useState(false);
  const [unlockedSticker, setUnlockedSticker] = useState<StickerDef | null>(null);
  const [finished, setFinished] = useState(false);

  const mountedRef = useRef(true);
  const roundTokenRef = useRef(0);
  const lockedRef = useRef(false);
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
      roundTokenRef.current++;
      clearTimers();
      audioEngine.stop();
    };
  }, [clearTimers]);

  const target: VocabItem | undefined = targets[roundIdx];

  const options = useMemo(() => {
    if (!target) return [];
    const cardCount = roundIdx === 0 ? 2 : roundIdx < 3 ? 3 : 4;
    const distractors = shuffle(week.vocab.filter((v) => v.id !== target.id)).slice(0, cardCount - 1);
    return shuffle([target, ...distractors]);
  }, [target, roundIdx, week.vocab]);

  const speakPrompt = useCallback(() => {
    if (!target) return;
    void audioEngine.play(target.showPromptKey);
  }, [target]);

  useEffect(() => {
    if (!finished && target) {
      advancingRef.current = false;
      lockedRef.current = false;
      const t = scheduleTimer(() => {
        void audioEngine.play(target.showPromptKey);
      }, 260);
      return () => {
        clearTimeout(t);
        timersRef.current.delete(t);
      };
    }
  }, [roundIdx, finished, target, scheduleTimer]);

  const moveNextRound = useCallback(() => {
    if (advancingRef.current) return;
    advancingRef.current = true;
    roundTokenRef.current++;
    clearTimers();
    audioEngine.stop();

    setWhackedId(null);
    setShowSpeakBonus(false);
    setMistakes(0);
    setLocked(false);
    lockedRef.current = false;

    if (roundIdx + 1 >= targets.length) {
      const sticker = onCompleteRound(TOTAL_ROUNDS);
      setUnlockedSticker(sticker);
      setFinished(true);
    } else {
      setRoundIdx((i) => i + 1);
    }
  }, [clearTimers, onCompleteRound, roundIdx, targets.length]);

  const handleCardTap = async (item: VocabItem) => {
    if (locked || lockedRef.current || !target) return;
    const myToken = roundTokenRef.current;

    if (item.id === target.id) {
      lockedRef.current = true;
      setLocked(true);
      setWhackedId(item.id);
      setBurstText(COMIC_BURSTS[roundIdx % COMIC_BURSTS.length]);
      audioEngine.playSfx('bonk');
      onRecordResult(target.id, mistakes === 0);
      onCelebrate?.('PAWSOME!!', `${target.word.toUpperCase()}!`, 'happy', '💥');

      try {
        confetti({
          particleCount: 36,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF'],
        });
      } catch {
        // ignore
      }

      const okConfirm = await audioEngine.play(target.yesConfirmKey);
      if (!mountedRef.current || myToken !== roundTokenRef.current) return;
      if (okConfirm && target.slowAudioKey && mistakes > 0) {
        await audioEngine.play(target.slowAudioKey);
        if (!mountedRef.current || myToken !== roundTokenRef.current) return;
      }
      setShowSpeakBonus(true);
    } else {
      setWobbleId(item.id);
      setMistakes((m) => m + 1);
      audioEngine.playSfx('gentle');
      scheduleTimer(() => setWobbleId(null), 500);

      const okWrong = await audioEngine.play(item.audioKey);
      if (!okWrong || !mountedRef.current || myToken !== roundTokenRef.current || lockedRef.current) {
        return;
      }
      scheduleTimer(() => {
        if (myToken === roundTokenRef.current && !lockedRef.current) {
          void audioEngine.play(target.showPromptKey);
        }
      }, 400);
    }
  };

  const handleBonusSpoke = async () => {
    if (!target || advancingRef.current) return;
    const myToken = roundTokenRef.current;
    audioEngine.playSfx('fanfare');
    onRecordResult(target.id, true);
    onCelebrate?.('GREAT VOICE!!', `"${target.word.toUpperCase()}!" +⭐`, 'jump', '🎤');
    await audioEngine.playRandomCheer();
    if (!mountedRef.current || myToken !== roundTokenRef.current) return;
    scheduleTimer(() => {
      if (myToken === roundTokenRef.current) moveNextRound();
    }, 420);
  };

  const handlePlayAgain = () => {
    roundTokenRef.current++;
    clearTimers();
    audioEngine.stop();
    advancingRef.current = false;
    lockedRef.current = false;
    setFinished(false);
    setUnlockedSticker(null);
    setRoundIdx(0);
    setMistakes(0);
    setShowSpeakBonus(false);
    setWhackedId(null);
    setLocked(false);
    setRoundSeed((s) => s + 1);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col pb-8">
      <GameHeader
        title="Toy Hammer Tap"
        current={roundIdx + (finished ? 1 : 0)}
        total={targets.length}
        onBack={() => {
          roundTokenRef.current++;
          clearTimers();
          audioEngine.stop();
          onBack();
        }}
        onReplayAudio={speakPrompt}
      />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 flex flex-col items-center justify-center gap-5">
        {target && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={speakPrompt}
            className="flex items-center gap-3 px-6 py-3.5 rounded-full bg-white shadow-md border-4 border-amber-300 text-2xl sm:text-3xl font-black text-amber-700"
          >
            <Volume2 className="w-8 h-8 text-sky-500 animate-pulse" />
            <span>Show me &ldquo;{target.word}&rdquo;!</span>
          </motion.button>
        )}

        {/* Cards grid */}
        <div
          className={`w-full grid gap-4 sm:gap-6 ${
            options.length === 2
              ? 'grid-cols-2 max-w-xl'
              : options.length === 3
                ? 'grid-cols-3 max-w-2xl'
                : 'grid-cols-2 max-w-xl'
          }`}
        >
          {options.map((item) => {
            const isTargetHint = mistakes >= 2 && target?.id === item.id;
            const isWhacked = whackedId === item.id;
            const isWobble = wobbleId === item.id;

            return (
              <motion.button
                key={item.id}
                type="button"
                data-testid={`whack-card-${item.word}`}
                layout
                animate={
                  isWhacked
                    ? { scale: [1, 0.85, 1.15, 1.04], rotate: [0, -8, 8, 0] }
                    : isWobble
                      ? { x: [0, -12, 12, -6, 6, 0] }
                      : isTargetHint
                        ? { scale: [1, 1.06, 1] }
                        : { scale: 1 }
                }
                transition={isTargetHint ? { duration: 0.9, repeat: Infinity } : { duration: 0.42 }}
                onClick={() => void handleCardTap(item)}
                className={`relative card-tactile rounded-[2rem] bg-white p-4 sm:p-6 flex flex-col items-center justify-center gap-3 border-4 ${
                  isWhacked
                    ? 'border-emerald-400 bg-emerald-50 ring-4 ring-emerald-200'
                    : isTargetHint
                      ? 'border-amber-400 ring-4 ring-amber-200'
                      : 'border-white'
                }`}
              >
                <AnimatePresence>
                  {isWhacked && (
                    <>
                      <motion.div
                        initial={{ rotate: -65, y: -42, opacity: 0, scale: 0.7 }}
                        animate={{ rotate: 16, y: -14, opacity: 1, scale: 1.25 }}
                        exit={{ opacity: 0 }}
                        className="absolute -top-7 right-2 text-5xl pointer-events-none select-none drop-shadow"
                      >
                        🔨
                      </motion.div>
                      <motion.div
                        initial={{ scale: 0.4, opacity: 0, y: 8 }}
                        animate={{ scale: 1.1, opacity: 1, y: -16 }}
                        className="absolute -top-5 left-2 px-3 py-1 rounded-full bg-amber-400 text-white font-black text-sm shadow-md border-2 border-white"
                      >
                        {burstText}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>

                <VocabArt artId={item.artId} className="w-28 h-28 sm:w-36 sm:h-36" />
                <span className="text-2xl sm:text-3xl font-black text-slate-700 tracking-wide">
                  {item.word}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Optional Bonus Echo Strip after whacking right card! */}
        <AnimatePresence>
          {showSpeakBonus && target && (
            <motion.div
              initial={{ y: 24, opacity: 0, scale: 0.92 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 16, opacity: 0 }}
              className="w-full max-w-xl rounded-3xl bg-white/95 border-4 border-emerald-300 shadow-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <MagicMicButton
                  compact
                  label={`Say "${target.word}"! +⭐`}
                  expectedKeywords={target.speechKeywords}
                  enableVoiceEcho={settings.enableVoiceEcho}
                  enableKeywordAsr={settings.enableKeywordAsr}
                  onSuccess={() => void handleBonusSpoke()}
                />
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={moveNextRound}
                className="px-6 py-3 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white font-black text-lg inline-flex items-center gap-1.5 shadow-md"
              >
                <span>Next</span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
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
