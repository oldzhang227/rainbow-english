import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Cloud, Sparkles, Volume2 } from 'lucide-react';
import type { ParentSettings, PhonicsLesson, StickerDef } from '../data/types';
import { audioEngine } from '../core/audioEngine';
import { VocabArt } from '../components/illustrations/VocabArt';
import { MagicMicButton } from '../components/MagicMicButton';
import { GameHeader } from '../components/GameHeader';
import { RoundCompleteModal } from '../components/RoundCompleteModal';
import type { BuddyMood } from '../components/illustrations/RainbowBuddy';

interface PhonicsHuntGameProps {
  phonics: PhonicsLesson;
  extraPhonics?: PhonicsLesson[];
  settings: ParentSettings;
  onCelebrate?: (headline: string, subline?: string, mood?: BuddyMood, emoji?: string) => void;
  onRecordResult: (itemId: string, wasCorrect: boolean) => void;
  onCompleteRound: (stars: number) => StickerDef | null;
  onBack: () => void;
}

interface BubbleSpec {
  id: string;
  char: string;
  isTarget: boolean;
  color: string;
  floatDuration: number;
}

const BUBBLE_COLORS = [
  'from-orange-400 to-amber-500',
  'from-sky-400 to-blue-500',
  'from-emerald-400 to-teal-500',
  'from-pink-400 to-rose-500',
  'from-violet-400 to-purple-500',
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Game 4: Letter & Sound Treasure Hunt (Mingze's #1 Week 5 Focus: T/t & /t/!)
 */
export const PhonicsHuntGame: React.FC<PhonicsHuntGameProps> = ({
  phonics: initialPhonics,
  extraPhonics,
  settings,
  onCelebrate,
  onRecordResult,
  onCompleteRound,
  onBack,
}) => {
  const allLessons = useMemo(
    () => [initialPhonics, ...(extraPhonics ?? [])],
    [initialPhonics, extraPhonics],
  );
  const [lessonIdx, setLessonIdx] = useState(0);
  const phonics = allLessons[lessonIdx] ?? initialPhonics;

  const [stage, setStage] = useState<'bubbles' | 'detective'>('bubbles');
  const [bubbleRound, setBubbleRound] = useState(0);
  const [detectiveIdx, setDetectiveIdx] = useState(0);
  const [poppedIds, setPoppedIds] = useState<string[]>([]);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [treasureWords, setTreasureWords] = useState<string[]>([]);
  const [detectiveResult, setDetectiveResult] = useState<'none' | 'chest' | 'cloud'>('none');
  const [locked, setLocked] = useState(false);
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

  const TOTAL_BUBBLE_ROUNDS = 4;
  const detectiveWords = useMemo(() => {
    const matches = shuffle(phonics.examples.filter((e) => e.matchesSound)).slice(0, 4);
    const nonMatches = shuffle(phonics.examples.filter((e) => !e.matchesSound)).slice(0, 2);
    return shuffle([...matches, ...nonMatches]);
  }, [phonics.examples]);

  const targetCase: 'upper' | 'lower' = bubbleRound % 2 === 0 ? 'upper' : 'lower';
  const targetChar = targetCase === 'upper' ? phonics.upper : phonics.lower;

  const bubbles: BubbleSpec[] = useMemo(() => {
    const otherCase = targetCase === 'upper' ? phonics.lower : phonics.upper;
    const distractors = shuffle([
      otherCase,
      ...phonics.distractorLetters.filter((ch) => ch !== targetChar),
    ]).slice(0, 4);

    const raw: BubbleSpec[] = [
      { id: `t1-${bubbleRound}`, char: targetChar, isTarget: true, color: BUBBLE_COLORS[0], floatDuration: 2.1 },
      { id: `t2-${bubbleRound}`, char: targetChar, isTarget: true, color: BUBBLE_COLORS[3], floatDuration: 2.5 },
      ...distractors.map((ch, idx) => ({
        id: `d-${idx}-${bubbleRound}`,
        char: ch,
        isTarget: false,
        color: BUBBLE_COLORS[(idx + 1) % BUBBLE_COLORS.length],
        floatDuration: 2.0 + ((idx + 1) % 3) * 0.35,
      })),
    ];
    return shuffle(raw);
  }, [bubbleRound, targetCase, targetChar, phonics.lower, phonics.upper, phonics.distractorLetters]);

  const currentExample = detectiveWords[detectiveIdx];

  useEffect(() => {
    if (finished) return;
    advancingRef.current = false;
    if (stage === 'bubbles') {
      const t = scheduleTimer(() => {
        void audioEngine.play(targetCase === 'upper' ? phonics.findBigKey : phonics.findSmallKey);
      }, 250);
      return () => {
        clearTimeout(t);
        timersRef.current.delete(t);
      };
    } else if (currentExample) {
      setDetectiveResult('none');
      setLocked(false);
      const t = scheduleTimer(() => {
        void audioEngine.playSequence([currentExample.audioKey, phonics.askAudioKey], 240);
      }, 250);
      return () => {
        clearTimeout(t);
        timersRef.current.delete(t);
      };
    }
  }, [stage, bubbleRound, detectiveIdx, finished, targetCase, phonics, currentExample, scheduleTimer]);

  const switchLesson = (nextIdx: number) => {
    actionTokenRef.current++;
    clearTimers();
    audioEngine.stop();
    advancingRef.current = false;
    setLessonIdx(nextIdx);
    setStage('bubbles');
    setBubbleRound(0);
    setDetectiveIdx(0);
    setPoppedIds([]);
    setWobbleId(null);
    setTreasureWords([]);
    setDetectiveResult('none');
    setLocked(false);
  };

  const switchStage = (next: 'bubbles' | 'detective') => {
    actionTokenRef.current++;
    clearTimers();
    audioEngine.stop();
    advancingRef.current = false;
    setLocked(false);
    setPoppedIds([]);
    setWobbleId(null);
    setDetectiveResult('none');
    setStage(next);
  };

  const advanceDetective = useCallback(() => {
    if (advancingRef.current) return;
    advancingRef.current = true;
    actionTokenRef.current++;
    clearTimers();
    audioEngine.stop();

    setDetectiveResult('none');
    setLocked(false);
    if (detectiveIdx + 1 >= detectiveWords.length) {
      const sticker = onCompleteRound(6);
      setUnlockedSticker(sticker);
      setFinished(true);
    } else {
      setDetectiveIdx((i) => i + 1);
    }
  }, [clearTimers, detectiveIdx, detectiveWords.length, onCompleteRound]);

  const handleBubbleTap = async (b: BubbleSpec) => {
    if (locked || poppedIds.includes(b.id)) return;
    const myToken = actionTokenRef.current;

    if (b.isTarget) {
      audioEngine.playSfx('balloon_pop');
      const nextPopped = [...poppedIds, b.id];
      setPoppedIds(nextPopped);
      onRecordResult(phonics.id, true);

      try {
        confetti({
          particleCount: 24,
          spread: 55,
          origin: { y: 0.55 },
        });
      } catch {
        // ignore
      }

      const remainingTargets = bubbles.filter((x) => x.isTarget && !nextPopped.includes(x.id));
      if (remainingTargets.length === 0) {
        setLocked(true);
        onCelebrate?.(
          targetCase === 'upper' ? `BIG ${phonics.upper}!!` : `SMALL ${phonics.lower}!!`,
          `${phonics.upper} says ${phonics.ipa}!`,
          'happy',
          '🫧',
        );
        await audioEngine.playSequence(
          [targetCase === 'upper' ? phonics.bigAudioKey : phonics.smallAudioKey, phonics.phonemeAudioKey],
          160,
        );
        if (!mountedRef.current || myToken !== actionTokenRef.current) return;
        scheduleTimer(() => {
          if (myToken !== actionTokenRef.current) return;
          setPoppedIds([]);
          setLocked(false);
          if (bubbleRound + 1 >= TOTAL_BUBBLE_ROUNDS) {
            setStage('detective');
          } else {
            setBubbleRound((r) => r + 1);
          }
        }, 420);
      } else {
        void audioEngine.play(targetCase === 'upper' ? phonics.bigAudioKey : phonics.smallAudioKey);
      }
    } else {
      setWobbleId(b.id);
      audioEngine.playSfx('gentle');
      scheduleTimer(() => setWobbleId(null), 450);
      void audioEngine.play(targetCase === 'upper' ? phonics.findBigKey : phonics.findSmallKey);
    }
  };

  const handleDetectiveAnswer = async (userSaysMatches: boolean) => {
    if (locked || !currentExample) return;
    const myToken = actionTokenRef.current;

    if (userSaysMatches === currentExample.matchesSound) {
      setLocked(true);
      onRecordResult(phonics.id, true);

      if (currentExample.matchesSound) {
        setDetectiveResult('chest');
        audioEngine.playSfx('coin');
        setTreasureWords((prev) => [...prev, currentExample.word]);
        onCelebrate?.('TREASURE!!', `${currentExample.word.toUpperCase()} (${phonics.ipa})`, 'jump', '🧰');
        try {
          confetti({
            particleCount: 45,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#FFD93D', '#FF9F43', '#FF6B6B'],
          });
        } catch {
          // ignore
        }
        await audioEngine.play(phonics.yesAudioKey);
      } else {
        setDetectiveResult('cloud');
        audioEngine.playSfx('whoosh');
        await audioEngine.play(phonics.noAudioKey);
        if (!mountedRef.current || myToken !== actionTokenRef.current) return;
        scheduleTimer(() => {
          if (myToken === actionTokenRef.current) advanceDetective();
        }, 550);
      }
    } else {
      audioEngine.playSfx('gentle');
      await audioEngine.playSequence(['phonics_try_again', currentExample.audioKey, phonics.phonemePureKey], 200);
    }
  };

  const handlePlayAgain = () => {
    actionTokenRef.current++;
    clearTimers();
    audioEngine.stop();
    advancingRef.current = false;
    setFinished(false);
    setUnlockedSticker(null);
    setStage('bubbles');
    setBubbleRound(0);
    setDetectiveIdx(0);
    setPoppedIds([]);
    setTreasureWords([]);
    setDetectiveResult('none');
    setLocked(false);
  };

  const totalSteps = TOTAL_BUBBLE_ROUNDS + detectiveWords.length;
  const currentStep =
    stage === 'bubbles' ? bubbleRound : TOTAL_BUBBLE_ROUNDS + detectiveIdx + (finished ? 1 : 0);

  return (
    <div className="min-h-[100dvh] flex flex-col pb-8">
      <GameHeader
        title={`Letter ${phonics.upper}/${phonics.lower} Treasure Hunt`}
        current={Math.min(totalSteps, currentStep)}
        total={totalSteps}
        onBack={() => {
          actionTokenRef.current++;
          clearTimers();
          audioEngine.stop();
          onBack();
        }}
        onReplayAudio={() => {
          if (stage === 'bubbles') {
            void audioEngine.play(targetCase === 'upper' ? phonics.findBigKey : phonics.findSmallKey);
          } else if (currentExample) {
            void audioEngine.playSequence([currentExample.audioKey, phonics.phonemePureKey], 220);
          }
        }}
      />

      {/* Optional Multi-Letter Switcher (e.g. Week 6 teaches both C/c and P/p!) */}
      {allLessons.length > 1 && (
        <div className="flex justify-center gap-2 px-4 mb-2">
          {allLessons.map((lesson, idx) => (
            <button
              key={lesson.id}
              type="button"
              onClick={() => switchLesson(idx)}
              className={`px-4 py-1.5 rounded-full font-black text-sm transition border-2 ${
                lessonIdx === idx
                  ? 'bg-blue-600 text-white border-amber-300 shadow'
                  : 'bg-white/90 text-blue-700 border-blue-200'
              }`}
            >
              🔤 Letter {lesson.upper}/{lesson.lower} ({lesson.ipa})
            </button>
          ))}
        </div>
      )}

      {/* Stage switcher pills */}
      <div className="flex justify-center gap-2 px-4 mb-3">
        <button
          type="button"
          onClick={() => switchStage('bubbles')}
          className={`px-4 py-2 rounded-full font-extrabold text-sm transition ${
            stage === 'bubbles'
              ? 'bg-orange-500 text-white shadow'
              : 'bg-white/80 text-orange-700 border-2 border-orange-200'
          }`}
        >
          🫧 1. Big {phonics.upper} / Small {phonics.lower}
        </button>
        <button
          type="button"
          onClick={() => switchStage('detective')}
          className={`px-4 py-2 rounded-full font-extrabold text-sm transition ${
            stage === 'detective'
              ? 'bg-amber-500 text-white shadow'
              : 'bg-white/80 text-amber-800 border-2 border-amber-200'
          }`}
        >
          🧰 2. Hear {phonics.ipa} Sound
        </button>
      </div>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 flex flex-col items-center justify-center gap-5">
        {stage === 'bubbles' ? (
          <>
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() =>
                  void audioEngine.play(targetCase === 'upper' ? phonics.findBigKey : phonics.findSmallKey)
                }
                className="flex items-center gap-3 px-6 py-3 rounded-full bg-white border-4 border-orange-300 shadow-md"
              >
                <Volume2 className="w-7 h-7 text-orange-500" />
                <span className="text-2xl sm:text-3xl font-black text-orange-600">
                  Pop {targetCase === 'upper' ? `Big ${phonics.upper}` : `Small ${phonics.lower}`}!
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => void audioEngine.play(phonics.phonemeAudioKey)}
                className="px-4 py-3 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-800 font-black text-lg"
                title="Hear phoneme"
              >
                🔊 {phonics.ipa}
              </motion.button>
            </div>

            <div className="w-full max-w-xl grid grid-cols-3 gap-4 sm:gap-6">
              {bubbles.map((b) => {
                const popped = poppedIds.includes(b.id);
                const wobbling = wobbleId === b.id;
                return (
                  <div key={b.id} className="flex items-center justify-center h-32 sm:h-36">
                    {popped ? (
                      <motion.div
                        initial={{ scale: 1.4, opacity: 1 }}
                        animate={{ scale: 0.2, opacity: 0 }}
                        className="text-5xl font-black text-orange-500"
                      >
                        POP!✨
                      </motion.div>
                    ) : (
                      <motion.button
                        type="button"
                        animate={
                          wobbling
                            ? { x: [0, -10, 10, -6, 0] }
                            : { y: [0, -8, 0] }
                        }
                        transition={
                          wobbling
                            ? { duration: 0.4 }
                            : { duration: b.floatDuration, repeat: Infinity, ease: 'easeInOut' }
                        }
                        whileTap={{ scale: 0.85 }}
                        onClick={() => void handleBubbleTap(b)}
                        className={`w-26 h-26 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br ${b.color} border-4 border-white shadow-xl flex items-center justify-center text-white text-6xl sm:text-7xl font-black`}
                      >
                        {b.char}
                      </motion.button>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          currentExample && (
            <div className="w-full max-w-xl flex flex-col items-center gap-4">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => void audioEngine.play(phonics.phonemeAudioKey)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-900 font-black text-lg"
              >
                <Volume2 className="w-6 h-6 text-amber-600" />
                <span>Target Sound: {phonics.upper}/{phonics.lower} → {phonics.ipa}</span>
              </motion.button>

              {/* Word Spotlight Card with pill-highlighted target letter */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                animate={
                  detectiveResult === 'cloud'
                    ? { x: 120, opacity: 0.2, rotate: 12 }
                    : detectiveResult === 'chest'
                      ? { scale: [1, 1.07, 1] }
                      : { x: 0, opacity: 1, rotate: 0 }
                }
                onClick={() => void audioEngine.play(currentExample.audioKey)}
                className={`w-full card-tactile rounded-[2.2rem] bg-white border-4 p-5 flex flex-col items-center gap-3 ${
                  detectiveResult === 'chest' ? 'border-amber-400 bg-amber-50' : 'border-amber-200'
                }`}
              >
                <VocabArt artId={currentExample.artId} className="w-30 h-30 sm:w-34 sm:h-34" />
                <div className="text-4xl sm:text-5xl font-black tracking-wide text-slate-700 flex items-center justify-center gap-0.5">
                  {currentExample.word.split('').map((ch, idx) => (
                    <span
                      key={idx}
                      className={
                        idx === currentExample.highlightIndex
                          ? 'px-2.5 py-0.5 rounded-2xl bg-amber-100 border-2 border-orange-400 text-orange-600 shadow-sm'
                          : ''
                      }
                    >
                      {ch}
                    </span>
                  ))}
                </div>
                <div className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-600">
                  <Volume2 className="w-4 h-4" />
                  <span>Tap to listen again</span>
                </div>
              </motion.button>

              {/* Either Treasure/Cloud choice OR Bonus "Say Tuh!" Echo Strip */}
              <AnimatePresence mode="wait">
                {detectiveResult === 'chest' ? (
                  <motion.div
                    key="bonus-say"
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-full rounded-3xl bg-amber-50 border-4 border-amber-300 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg"
                  >
                    <MagicMicButton
                      compact
                      label={`Say "Tuh, ${currentExample.word}"! +⭐`}
                      expectedKeywords={[currentExample.word]}
                      enableVoiceEcho={settings.enableVoiceEcho}
                      enableKeywordAsr={settings.enableKeywordAsr}
                      onSuccess={() => {
                        const myToken = actionTokenRef.current;
                        audioEngine.playSfx('fanfare');
                        onRecordResult(phonics.id, true);
                        onCelebrate?.('SUPER SPEAKER!!', `"Tuh, ${currentExample.word}!" +⭐`, 'happy', '🎤');
                        scheduleTimer(() => {
                          if (myToken === actionTokenRef.current) advanceDetective();
                        }, 400);
                      }}
                    />
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={advanceDetective}
                      className="px-6 py-3 rounded-full bg-orange-500 text-white font-black text-lg inline-flex items-center gap-1.5 shadow"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-5 h-5" />
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.div key="choices" className="w-full grid grid-cols-2 gap-4">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      disabled={locked}
                      onClick={() => void handleDetectiveAnswer(true)}
                      className="card-tactile rounded-[2rem] bg-gradient-to-b from-amber-400 to-orange-500 border-4 border-white p-5 flex flex-col items-center gap-1.5 text-white"
                    >
                      <span className="text-5xl">🧰</span>
                      <span className="text-2xl font-black">Yes! {phonics.ipa}</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      disabled={locked}
                      onClick={() => void handleDetectiveAnswer(false)}
                      className="card-tactile rounded-[2rem] bg-gradient-to-b from-sky-400 to-indigo-500 border-4 border-white p-5 flex flex-col items-center gap-1.5 text-white"
                    >
                      <Cloud className="w-12 h-12 fill-white/80" />
                      <span className="text-2xl font-black">Not {phonics.ipa}</span>
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>

              {treasureWords.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  {treasureWords.map((w, i) => (
                    <span
                      key={`${w}-${i}`}
                      className="px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 font-extrabold text-sm"
                    >
                      🪙 {w}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )
        )}
      </main>

      {finished && (
        <RoundCompleteModal
          starsEarned={6}
          newSticker={unlockedSticker}
          onPlayAgain={handlePlayAgain}
          onGoHome={onBack}
        />
      )}
    </div>
  );
};
