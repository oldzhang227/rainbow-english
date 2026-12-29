import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Star, Volume2 } from 'lucide-react';
import type { ParentSettings, StickerDef, WeekUnit } from '../data/types';
import { audioEngine, type SfxName } from '../core/audioEngine';
import type { VoiceCaptureResult } from '../core/voiceInputEngine';
import {
  PUP_HEROES,
  RainbowBuddy,
  type BuddyMood,
  type PupHeroId,
} from '../components/illustrations/RainbowBuddy';
import { VocabArt } from '../components/illustrations/VocabArt';
import { MagicMicButton } from '../components/MagicMicButton';
import { GameHeader } from '../components/GameHeader';
import { RoundCompleteModal } from '../components/RoundCompleteModal';

interface SentenceStageGameProps {
  week: WeekUnit;
  settings: ParentSettings;
  hero: PupHeroId;
  onSelectHero: (hero: PupHeroId) => void;
  onCelebrate?: (headline: string, subline?: string, mood?: BuddyMood, emoji?: string) => void;
  onRecordResult: (itemId: string, wasCorrect: boolean) => void;
  onCompleteRound: (stars: number) => StickerDef | null;
  onBack: () => void;
}

const WEEK5_TEACHER_COMMANDS: Array<{
  id: string;
  label: string;
  artId: 'kick' | 'play' | 'carry' | 'fly' | 'jump' | 'fast' | 'slow' | 'stop';
  mood: BuddyMood;
  sfx: SfxName;
  audioKey: string;
  replyText: string;
}> = [
  { id: 'w5-kick', label: 'Kick!', artId: 'kick', mood: 'kick', sfx: 'bonk', audioKey: 's_i_can_kick', replyText: 'BOOM! GOAL! I can kick the ball!' },
  { id: 'w5-play', label: 'Play!', artId: 'play', mood: 'play', sfx: 'boing', audioKey: 's_i_can_play', replyText: 'YIPPEE! I can play!' },
  { id: 'w5-carry', label: 'Carry!', artId: 'carry', mood: 'carry', sfx: 'pop', audioKey: 's_i_can_carry', replyText: 'OOF! I can carry the box!' },
  { id: 'w5-fly', label: 'Fly?', artId: 'fly', mood: 'fly_cant', sfx: 'slide_down_bonk', audioKey: 's_i_cant_fly', replyText: "BONK! Haha! Nooo, I can't fly!" },
  { id: 'w1-jump', label: 'Jump!', artId: 'jump', mood: 'jump', sfx: 'slide_up', audioKey: 's_i_can_jump', replyText: 'BOING!! I can jump!' },
  { id: 'w5-fast', label: 'Run Fast!', artId: 'fast', mood: 'run', sfx: 'turbo_rev', audioKey: 's_i_can_run_fast', replyText: 'VROOOM!! I can run FAST!' },
  { id: 'w5-slow', label: 'Walk Slow!', artId: 'slow', mood: 'walk', sfx: 'gentle', audioKey: 's_i_can_walk_slow', replyText: 'Slooooow... I can walk slow!' },
  { id: 'w1-run', label: 'Stop!', artId: 'stop', mood: 'freeze', sfx: 'screech', audioKey: 'cmd_stop', replyText: 'SCREECH!! STOP! Freeze!' },
];

const WEEK6_TEACHER_COMMANDS: Array<{
  id: string;
  label: string;
  artId: 'dog' | 'cat' | 'penguin' | 'horse' | 'bull' | 'climb' | 'sleep' | 'tiger';
  mood: BuddyMood;
  sfx: SfxName;
  audioKey: string;
  replyText: string;
}> = [
  { id: 'w6-dog', label: 'Dog!', artId: 'dog', mood: 'happy', sfx: 'boing', audioKey: 's_that_is_a_dog', replyText: 'WOOF WOOF! That is a dog!' },
  { id: 'w6-cat', label: 'Cat!', artId: 'cat', mood: 'play', sfx: 'giggle', audioKey: 's_that_is_a_cat', replyText: 'MEOW! That is a cat!' },
  { id: 'w6-penguin', label: 'Penguin!', artId: 'penguin', mood: 'walk', sfx: 'pop', audioKey: 's_that_is_a_penguin', replyText: 'WADDLE! That is a penguin!' },
  { id: 'w6-horse', label: 'Horse!', artId: 'horse', mood: 'run', sfx: 'turbo_rev', audioKey: 's_that_is_a_horse', replyText: 'NEIGH! Clip-clop! That is a horse!' },
  { id: 'w6-bull', label: 'Bull!', artId: 'bull', mood: 'kick', sfx: 'bonk', audioKey: 's_that_is_a_bull', replyText: 'MOOO! Strong! That is a bull!' },
  { id: 'w6-climb', label: 'Climb!', artId: 'climb', mood: 'jump', sfx: 'slide_up', audioKey: 's_i_can_climb', replyText: 'UP UP UP! I can climb!' },
  { id: 'w6-sleep', label: 'Sleep!', artId: 'sleep', mood: 'freeze', sfx: 'gentle', audioKey: 's_time_to_sleep', replyText: 'Shhh... Goodnight! Time to sleep!' },
  { id: 'w4-tiger', label: 'Tiger!', artId: 'tiger', mood: 'happy', sfx: 'cheer', audioKey: 'yes_tiger', replyText: 'ROAR!! That is a tiger!' },
];

/**
 * Game 5: Exaggerated Talking Hero Stage & Pup Captain!
 * - Karaoke Word-Bounce bar highlights each word rhythmically so toddlers naturally chant along!
 * - "Shout Louder to Grow Giant!" voice power makes Police Pup / Monkey King literally grow huge!
 * - 3x Repeat Combo triggers dramatic cartoon animations + MEGA confetti explosion!
 */
export const SentenceStageGame: React.FC<SentenceStageGameProps> = ({
  week,
  settings,
  hero,
  onSelectHero,
  onCelebrate,
  onRecordResult,
  onCompleteRound,
  onBack,
}) => {
  const [mode, setMode] = useState<'stage' | 'teacher'>('stage');
  const [idx, setIdx] = useState(0);
  const [repeatCount, setRepeatCount] = useState(0);
  const [karaokeWordIdx, setKaraokeWordIdx] = useState(-1);
  const [listening, setListening] = useState(false);
  const [echoing, setEchoing] = useState(false);
  const [voiceLevel, setVoiceLevel] = useState(0);
  const [spokeBanner, setSpokeBanner] = useState<string | null>(null);
  const [buddyMood, setBuddyMood] = useState<BuddyMood>('idle');
  const [teacherReply, setTeacherReply] = useState<string>('Tap an action or SHOUT to me!');
  const [teacherCount, setTeacherCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [unlockedSticker, setUnlockedSticker] = useState<StickerDef | null>(null);

  const mountedRef = useRef(true);
  const actionTokenRef = useRef(0);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const teacherCountRef = useRef(0);

  const teacherCommands = week.weekNumber === 6 ? WEEK6_TEACHER_COMMANDS : WEEK5_TEACHER_COMMANDS;
  const sentences = week.sentences.slice(0, 5);
  const current = sentences[idx];
  const answerWords = current ? current.answerText.split(' ') : [];

  const clearAllTimers = useCallback(() => {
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

  const cancelOngoingDemo = useCallback(() => {
    actionTokenRef.current++;
    clearAllTimers();
    setKaraokeWordIdx(-1);
  }, [clearAllTimers]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      actionTokenRef.current++;
      clearAllTimers();
      audioEngine.stop();
    };
  }, [clearAllTimers]);

  const getActionMoodAndSfx = (artId: string, actionMode: string): { mood: BuddyMood; sfx: SfxName } => {
    if (actionMode === 'cant') return { mood: 'fly_cant', sfx: 'slide_down_bonk' };
    if (artId === 'kick') return { mood: 'kick', sfx: 'bonk' };
    if (artId === 'carry') return { mood: 'carry', sfx: 'boing' };
    if (artId === 'play') return { mood: 'play', sfx: 'boing' };
    if (artId === 'jump') return { mood: 'jump', sfx: 'slide_up' };
    if (artId === 'fast') return { mood: 'run', sfx: 'turbo_rev' };
    if (artId === 'slow') return { mood: 'walk', sfx: 'gentle' };
    return { mood: 'happy', sfx: 'star' };
  };

  // Run rhythmic karaoke word bounce across the sentence to guide pronunciation!
  // Cancels immediately if child taps Mic, Next, Back, or switches tab.
  const playDemoWithKaraoke = useCallback(
    async (s: NonNullable<typeof current>) => {
      cancelOngoingDemo();
      const myToken = actionTokenRef.current;
      const words = s.answerText.split(' ');
      const { mood, sfx } = getActionMoodAndSfx(s.artId, s.actionMode);

      setBuddyMood('talking');
      const okQ = await audioEngine.play(s.questionAudioKey);
      if (!okQ || !mountedRef.current || myToken !== actionTokenRef.current) {
        if (mountedRef.current && myToken === actionTokenRef.current) {
          setBuddyMood('idle');
        }
        return;
      }

      audioEngine.playSfx(sfx);
      setBuddyMood(mood);

      // Bounce each word one by one in rhythm!
      words.forEach((_, wIdx) => {
        scheduleTimer(() => {
          if (myToken === actionTokenRef.current) setKaraokeWordIdx(wIdx);
        }, 180 + wIdx * 240);
      });
      scheduleTimer(() => {
        if (myToken === actionTokenRef.current) setKaraokeWordIdx(-1);
      }, 350 + words.length * 260);

      await audioEngine.play(s.answerAudioKey);
      if (!mountedRef.current || myToken !== actionTokenRef.current) return;
      clearAllTimers();
      setKaraokeWordIdx(-1);
      setBuddyMood('idle');
    },
    [cancelOngoingDemo, clearAllTimers, scheduleTimer],
  );

  useEffect(() => {
    if (finished) return;
    if (mode === 'stage' && current) {
      setSpokeBanner(null);
      setRepeatCount(0);
      setKaraokeWordIdx(-1);
      const t = scheduleTimer(() => {
        void playDemoWithKaraoke(current);
      }, 260);
      return () => {
        clearTimeout(t);
        timersRef.current.delete(t);
      };
    } else if (mode === 'teacher') {
      const t = scheduleTimer(() => {
        void audioEngine.play('teacher_mode');
      }, 240);
      return () => {
        clearTimeout(t);
        timersRef.current.delete(t);
      };
    }
  }, [mode, idx, finished, current, playDemoWithKaraoke, scheduleTimer]);

  const advanceStage = useCallback(() => {
    cancelOngoingDemo();
    audioEngine.stop();
    setBuddyMood('idle');
    setRepeatCount(0);
    setSpokeBanner(null);
    if (idx + 1 >= sentences.length) {
      const sticker = onCompleteRound(sentences.length + 2);
      setUnlockedSticker(sticker);
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
    }
  }, [cancelOngoingDemo, idx, onCompleteRound, sentences.length]);

  const handleVoiceSuccess = async (res: VoiceCaptureResult) => {
    if (!current || !mountedRef.current) return;
    cancelOngoingDemo();
    const myToken = actionTokenRef.current;

    const nextRepeat = repeatCount + 1;
    setRepeatCount(nextRepeat);
    onRecordResult(current.id, true);

    const { mood, sfx } = getActionMoodAndSfx(current.artId, current.actionMode);
    audioEngine.playSfx(sfx);
    setBuddyMood(mood);

    if (nextRepeat >= 3) {
      audioEngine.playSfx('fanfare');
      setSpokeBanner('🌈 MEGA 3x GIANT HERO!!');
      onCelebrate?.('MEGA 3X STAR!!', current.answerText, mood, '🌟');
      try {
        confetti({
          particleCount: 110,
          spread: 100,
          origin: { y: 0.56 },
          colors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#A66CFF'],
        });
      } catch {
        // ignore
      }
      await audioEngine.play('cheer_3');
      if (!mountedRef.current || myToken !== actionTokenRef.current) return;
      scheduleTimer(() => {
        if (myToken === actionTokenRef.current) advanceStage();
      }, 750);
    } else if (nextRepeat === 2) {
      audioEngine.playSfx('slide_up');
      setSpokeBanner(
        res.keywordMatched ? '🌟 SUPER MATCH!! ONE LAST GIANT SHOUT!!' : '🔥 2x!! ONE LAST MEGA GIANT SHOUT!!',
      );
      onCelebrate?.('SUPER LOUD!!', '1 More Time!!', 'jump', '🔥');
      await audioEngine.play('speak_more_2');
      if (mountedRef.current && myToken === actionTokenRef.current) setBuddyMood('idle');
    } else {
      audioEngine.playSfx('boing');
      setSpokeBanner(
        res.keywordMatched ? '🌟 SUPER MATCH!! SHOUT IT LOUDER!' : '🎉 AWESOME!! SHOUT IT AGAIN LOUDER!',
      );
      onCelebrate?.('GREAT VOICE!!', current.answerText, mood, '🎤');
      await audioEngine.play('speak_more_1');
      if (mountedRef.current && myToken === actionTokenRef.current) setBuddyMood('idle');
    }
  };

  const handleTeacherCommand = async (cmd: (typeof teacherCommands)[number]) => {
    if (!mountedRef.current || finished) return;
    cancelOngoingDemo();
    const myToken = actionTokenRef.current;

    audioEngine.playSfx(cmd.sfx);
    setBuddyMood(cmd.mood);
    setTeacherReply(cmd.replyText);
    onRecordResult(cmd.id, true);
    const nextCount = teacherCountRef.current + 1;
    teacherCountRef.current = nextCount;
    setTeacherCount(nextCount);
    try {
      confetti({
        particleCount: 28,
        spread: 60,
        origin: { y: 0.48 },
      });
    } catch {
      // ignore
    }
    await audioEngine.play(cmd.audioKey);
    if (!mountedRef.current || myToken !== actionTokenRef.current) return;
    scheduleTimer(() => {
      if (myToken === actionTokenRef.current) setBuddyMood('idle');
    }, 1150);
    if (nextCount === 6) {
      const sticker = onCompleteRound(5);
      setUnlockedSticker(sticker);
      setFinished(true);
    }
  };

  const handleTeacherVoiceCommand = async (res: VoiceCaptureResult) => {
    const matched =
      teacherCommands.find((c) => res.transcript.toLowerCase().includes(c.artId)) ??
      teacherCommands[Math.floor(Math.random() * teacherCommands.length)];
    await handleTeacherCommand(matched);
  };

  const handlePlayAgain = () => {
    cancelOngoingDemo();
    audioEngine.stop();
    teacherCountRef.current = 0;
    setFinished(false);
    setUnlockedSticker(null);
    setIdx(0);
    setRepeatCount(0);
    setTeacherCount(0);
    setBuddyMood('idle');
  };

  const switchMode = (next: 'stage' | 'teacher') => {
    cancelOngoingDemo();
    audioEngine.stop();
    audioEngine.playSfx('boing');
    setMode(next);
    setBuddyMood('idle');
  };

  const activeBuddyMood: BuddyMood = echoing ? 'talking' : listening ? 'listening' : buddyMood;

  return (
    <div className="min-h-[100dvh] flex flex-col pb-8">
      <GameHeader
        title={mode === 'stage' ? 'Talking Pup Stage' : 'Pup Captain'}
        current={mode === 'stage' ? idx + (finished ? 1 : 0) : Math.min(6, teacherCount)}
        total={mode === 'stage' ? sentences.length : 6}
        onBack={() => {
          cancelOngoingDemo();
          audioEngine.stop();
          onBack();
        }}
        onReplayAudio={() => {
          if (mode === 'stage' && current) {
            void playDemoWithKaraoke(current);
          } else {
            void audioEngine.play('teacher_mode');
          }
        }}
      />

      {/* Mode Switcher + Inline Pup Hero Switcher */}
      <div className="flex flex-col items-center gap-2 px-4 mb-3">
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => switchMode('stage')}
            className={`px-5 py-2 rounded-full font-extrabold text-sm sm:text-base transition ${
              mode === 'stage'
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white/85 text-blue-700 border-2 border-blue-200'
            }`}
          >
            🐾 Copy-Me Hero
          </button>
          <button
            type="button"
            onClick={() => switchMode('teacher')}
            className={`px-5 py-2 rounded-full font-extrabold text-sm sm:text-base transition ${
              mode === 'teacher'
                ? 'bg-red-500 text-white shadow-md'
                : 'bg-white/85 text-red-600 border-2 border-red-200'
            }`}
          >
            👑 Pup Captain
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-1.5">
          {PUP_HEROES.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => {
                audioEngine.playSfx('pop');
                onSelectHero(h.id);
              }}
              className={`px-2.5 py-1 rounded-full text-xs font-black border-2 transition ${
                hero === h.id
                  ? 'bg-amber-300 text-blue-950 border-white shadow scale-105'
                  : 'bg-white/80 text-slate-600 border-slate-200'
              }`}
            >
              {h.emoji} {h.name}
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 flex flex-col items-center justify-center gap-4">
        {mode === 'stage' && current ? (
          <div className="w-full max-w-xl flex flex-col items-center gap-4">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                cancelOngoingDemo();
                void audioEngine.play(current.questionAudioKey);
              }}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white border-4 border-sky-200 shadow-sm text-xl sm:text-2xl font-black text-sky-700"
            >
              <Volume2 className="w-6 h-6 text-sky-500" />
              <span>{current.questionText}</span>
            </motion.button>

            <div className="w-full rounded-[2.4rem] bg-white/95 border-4 border-emerald-200 shadow-xl p-5 sm:p-6 flex flex-col items-center gap-4">
              {/* 3-Star Repeat-After-Me Combo + Grow Giant Prompt */}
              <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border-2 border-amber-300">
                <span className="text-xs font-black uppercase tracking-wider text-orange-700">
                  Shout 3x · Grow Giant!
                </span>
                {[1, 2, 3].map((n) => (
                  <motion.div
                    key={n}
                    animate={repeatCount >= n ? { scale: [1, 1.5, 1], rotate: [0, 18, 0] } : undefined}
                  >
                    <Star
                      className={`w-6 h-6 ${
                        repeatCount >= n ? 'text-amber-400 fill-amber-400' : 'text-amber-200 fill-white'
                      }`}
                    />
                  </motion.div>
                ))}
              </div>

              {/* Hero + 3D Action Scene Card */}
              <div className="flex items-center justify-center gap-4 sm:gap-6 py-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => void playDemoWithKaraoke(current)}
                >
                  <RainbowBuddy
                    hero={hero}
                    mood={activeBuddyMood}
                    voiceLevel={voiceLevel}
                    className="w-40 h-40 sm:w-44 sm:h-44"
                  />
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => void playDemoWithKaraoke(current)}
                  className="p-2 rounded-3xl bg-amber-50 border-2 border-amber-200"
                >
                  <VocabArt artId={current.artId} className="w-28 h-28 sm:w-32 sm:h-32" />
                </motion.button>
              </div>

              {/* Karaoke Bouncing Word-by-Word Pronunciation Bar! */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => void playDemoWithKaraoke(current)}
                className={`px-5 py-3 rounded-2xl flex flex-wrap items-center justify-center gap-2 border-2 ${
                  current.actionMode === 'cant'
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                }`}
              >
                <Volume2 className="w-6 h-6 shrink-0" />
                {answerWords.map((word, wIdx) => {
                  const active = karaokeWordIdx === wIdx;
                  return (
                    <motion.span
                      key={`${word}-${wIdx}`}
                      animate={active ? { y: -10, scale: 1.28 } : { y: 0, scale: 1 }}
                      transition={{ type: 'spring', bounce: 0.6 }}
                      className={`text-2xl sm:text-3xl font-black px-1.5 rounded-xl transition-colors ${
                        active ? 'bg-amber-300 text-blue-950 shadow-sm' : ''
                      }`}
                    >
                      {word}
                    </motion.span>
                  );
                })}
              </motion.button>

              {spokeBanner && (
                <motion.div
                  key={spokeBanner}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1.04, opacity: 1 }}
                  className="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-200 to-pink-200 border-2 border-amber-400 text-orange-800 font-black text-base sm:text-lg text-center shadow-sm"
                >
                  {spokeBanner}
                </motion.div>
              )}

              {/* Giant Talking-Tom Magic Mic + Friendly Next Button */}
              <div className="flex flex-col items-center gap-3 w-full">
                <MagicMicButton
                  expectedKeywords={current.speechKeywords}
                  enableVoiceEcho={settings.enableVoiceEcho}
                  enableKeywordAsr={settings.enableKeywordAsr}
                  label={
                    repeatCount === 0
                      ? 'SHOUT IT LOUD!'
                      : repeatCount === 1
                        ? 'LOUDER!! 🐯'
                        : 'MEGA GIANT SHOUT!! 🚀'
                  }
                  onListeningChange={(isL) => {
                    if (isL) cancelOngoingDemo();
                    setListening(isL);
                  }}
                  onEchoingChange={setEchoing}
                  onVolumeChange={setVoiceLevel}
                  onSuccess={(res) => void handleVoiceSuccess(res)}
                />

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    audioEngine.playSfx('star');
                    onRecordResult(current.id, true);
                    advanceStage();
                  }}
                  className="px-5 py-2.5 rounded-full bg-slate-100 border-2 border-slate-200 text-slate-600 font-extrabold text-sm inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>{repeatCount > 0 ? 'Next Card' : 'Listen & Next'}</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </div>
        ) : (
          /* Mode B: Pup Captain with dramatic cartoon SFX & voice commands! */
          <div className="w-full max-w-2xl flex flex-col items-center gap-4">
            <div className="w-full rounded-[2.2rem] bg-gradient-to-b from-sky-100 to-white border-4 border-white shadow-xl p-5 flex flex-col sm:flex-row items-center justify-around gap-4">
              <div className="flex flex-col items-center gap-2 py-2">
                <RainbowBuddy
                  hero={hero}
                  mood={activeBuddyMood}
                  voiceLevel={voiceLevel}
                  className="w-44 h-44"
                />
                <div className="px-5 py-2 rounded-full bg-white shadow border-2 border-sky-200 text-lg sm:text-xl font-black text-sky-700 text-center">
                  {teacherReply}
                </div>
              </div>

              <MagicMicButton
                compact
                label="SHOUT COMMAND!"
                expectedKeywords={teacherCommands.map((c) => c.artId)}
                enableVoiceEcho={settings.enableVoiceEcho}
                enableKeywordAsr={settings.enableKeywordAsr}
                onListeningChange={(isL) => {
                  if (isL) cancelOngoingDemo();
                  setListening(isL);
                }}
                onEchoingChange={setEchoing}
                onVolumeChange={setVoiceLevel}
                onSuccess={(res) => void handleTeacherVoiceCommand(res)}
              />
            </div>

            <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3">
              {teacherCommands.map((cmd) => (
                <motion.button
                  key={cmd.label}
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => void handleTeacherCommand(cmd)}
                  className="card-tactile rounded-3xl bg-white border-4 border-sky-100 p-3 flex flex-col items-center gap-1"
                >
                  <VocabArt artId={cmd.artId} className="w-18 h-18 sm:w-20 sm:h-20" />
                  <span className="text-base sm:text-lg font-black text-slate-700">{cmd.label}</span>
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </main>

      {finished && (
        <RoundCompleteModal
          starsEarned={7}
          newSticker={unlockedSticker}
          onPlayAgain={handlePlayAgain}
          onGoHome={onBack}
        />
      )}
    </div>
  );
};
