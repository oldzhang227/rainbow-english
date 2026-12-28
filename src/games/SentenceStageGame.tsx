import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Star, Volume2 } from 'lucide-react';
import type { ParentSettings, StickerDef, WeekUnit } from '../data/types';
import { audioEngine } from '../core/audioEngine';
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
  onRecordResult: (itemId: string, wasCorrect: boolean) => void;
  onCompleteRound: (stars: number) => StickerDef | null;
  onBack: () => void;
}

const TEACHER_COMMANDS: Array<{
  id: string;
  label: string;
  artId: 'kick' | 'play' | 'carry' | 'fly' | 'jump' | 'fast' | 'slow' | 'stop';
  mood: BuddyMood;
  audioKey: string;
  replyText: string;
}> = [
  { id: 'w5-kick', label: 'Kick!', artId: 'kick', mood: 'kick', audioKey: 's_i_can_kick', replyText: 'BOOM! I can kick the ball!' },
  { id: 'w5-play', label: 'Play!', artId: 'play', mood: 'play', audioKey: 's_i_can_play', replyText: 'Yippee! I can play!' },
  { id: 'w5-carry', label: 'Carry!', artId: 'carry', mood: 'carry', audioKey: 's_i_can_carry', replyText: 'Oof! I can carry the box!' },
  { id: 'w5-fly', label: 'Fly?', artId: 'fly', mood: 'fly_cant', audioKey: 's_i_cant_fly', replyText: "Haha! Nooo, I can't fly!" },
  { id: 'w1-jump', label: 'Jump!', artId: 'jump', mood: 'jump', audioKey: 's_i_can_jump', replyText: 'Boing! I can jump!' },
  { id: 'w5-fast', label: 'Run Fast!', artId: 'fast', mood: 'run', audioKey: 's_i_can_run_fast', replyText: 'WHOOSH! I can run FAST!' },
  { id: 'w5-slow', label: 'Walk Slow!', artId: 'slow', mood: 'walk', audioKey: 's_i_can_walk_slow', replyText: 'Sloooow... I can walk slow!' },
  { id: 'w1-run', label: 'Stop!', artId: 'stop', mood: 'freeze', audioKey: 'cmd_stop', replyText: 'WHOA! STOP! Freeze!' },
];

/**
 * Game 5: Talking Buddy Magic Stage & Little Teacher Mode
 * - 3-Star Repeat-After-Me Combo: Kids shout 1x -> 2x -> 3x to hear Squeaky/Bear/Echo Buddy copy them
 *   and trigger a MEGA RAINBOW EXPLOSION! (Always has a gentle "Next ->" button so never forced.)
 * - Little Teacher Mode: Tap actions OR shout commands into the Magic Mic!
 */
export const SentenceStageGame: React.FC<SentenceStageGameProps> = ({
  week,
  settings,
  hero,
  onSelectHero,
  onRecordResult,
  onCompleteRound,
  onBack,
}) => {
  const [mode, setMode] = useState<'stage' | 'teacher'>('stage');
  const [idx, setIdx] = useState(0);
  const [repeatCount, setRepeatCount] = useState(0); // 0 -> 1 -> 2 -> 3 MEGA combo!
  const [listening, setListening] = useState(false);
  const [echoing, setEchoing] = useState(false);
  const [voiceLevel, setVoiceLevel] = useState(0);
  const [spokeBanner, setSpokeBanner] = useState<string | null>(null);
  const [buddyMood, setBuddyMood] = useState<BuddyMood>('idle');
  const [teacherReply, setTeacherReply] = useState<string>('Tap an action or shout to me!');
  const [teacherCount, setTeacherCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [unlockedSticker, setUnlockedSticker] = useState<StickerDef | null>(null);

  const sentences = week.sentences.slice(0, 5);
  const current = sentences[idx];

  useEffect(() => {
    if (finished) return;
    if (mode === 'stage' && current) {
      setSpokeBanner(null);
      setRepeatCount(0);
      const t = setTimeout(() => {
        void audioEngine.playSequence([current.questionAudioKey, current.answerAudioKey], 280);
      }, 260);
      return () => clearTimeout(t);
    } else if (mode === 'teacher') {
      const t = setTimeout(() => {
        void audioEngine.play('teacher_mode');
      }, 240);
      return () => clearTimeout(t);
    }
  }, [mode, idx, finished, current]);

  const advanceStage = () => {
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
  };

  const getActionMood = (artId: string, actionMode: string): BuddyMood => {
    if (actionMode === 'cant') return 'fly_cant';
    if (artId === 'kick') return 'kick';
    if (artId === 'carry') return 'carry';
    if (artId === 'play') return 'play';
    if (artId === 'jump') return 'jump';
    if (artId === 'fast') return 'run';
    if (artId === 'slow') return 'walk';
    return 'happy';
  };

  const handleVoiceSuccess = async (res: VoiceCaptureResult) => {
    if (!current) return;
    const nextRepeat = repeatCount + 1;
    setRepeatCount(nextRepeat);
    onRecordResult(current.id, true);

    const actionMood = getActionMood(current.artId, current.actionMode);
    setBuddyMood(actionMood);

    if (nextRepeat >= 3) {
      // MEGA 3x Repeat Explosion!!
      audioEngine.playSfx('fanfare');
      setSpokeBanner('🌈 MEGA 3x SUPER STAR!!');
      try {
        confetti({
          particleCount: 95,
          spread: 90,
          origin: { y: 0.58 },
          colors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#A66CFF'],
        });
      } catch {
        // ignore
      }
      await audioEngine.playSequence(['cheer_3', current.answerAudioKey], 180);
      setTimeout(advanceStage, 750);
    } else if (nextRepeat === 2) {
      audioEngine.playSfx('boing');
      setSpokeBanner(res.keywordMatched ? '🌟 Super Match! One last MEGA shout!' : '🔥 2x! One last MEGA shout!');
      await audioEngine.play('speak_more_2');
      setBuddyMood('idle');
    } else {
      audioEngine.playSfx('star');
      setSpokeBanner(res.keywordMatched ? '🌟 Super Match! Say it again louder!' : '🎉 Awesome! Say it ONE MORE TIME!');
      await audioEngine.play('speak_more_1');
      setBuddyMood('idle');
    }
  };

  const handleTeacherCommand = async (cmd: (typeof TEACHER_COMMANDS)[number]) => {
    audioEngine.playSfx(cmd.mood === 'freeze' ? 'freeze' : 'boing');
    setBuddyMood(cmd.mood);
    setTeacherReply(cmd.replyText);
    onRecordResult(cmd.id, true);
    const nextCount = teacherCount + 1;
    setTeacherCount(nextCount);
    await audioEngine.play(cmd.audioKey);
    setTimeout(() => setBuddyMood('idle'), 1100);
    if (nextCount === 6) {
      const sticker = onCompleteRound(5);
      setUnlockedSticker(sticker);
      setFinished(true);
    }
  };

  const handleTeacherVoiceCommand = async (res: VoiceCaptureResult) => {
    // Match spoken keyword if possible, or pick a fun joyful jump!
    const matched =
      TEACHER_COMMANDS.find((c) => res.transcript.toLowerCase().includes(c.artId)) ??
      TEACHER_COMMANDS[Math.floor(Math.random() * TEACHER_COMMANDS.length)];
    await handleTeacherCommand(matched);
  };

  const handlePlayAgain = () => {
    setFinished(false);
    setUnlockedSticker(null);
    setIdx(0);
    setRepeatCount(0);
    setTeacherCount(0);
    setBuddyMood('idle');
  };

  const activeBuddyMood: BuddyMood = echoing ? 'talking' : listening ? 'listening' : buddyMood;

  return (
    <div className="min-h-[100dvh] flex flex-col pb-8">
      <GameHeader
        title={mode === 'stage' ? 'Talking Buddy Stage' : 'Little Teacher'}
        current={mode === 'stage' ? idx + (finished ? 1 : 0) : Math.min(6, teacherCount)}
        total={mode === 'stage' ? sentences.length : 6}
        onBack={() => {
          audioEngine.stop();
          onBack();
        }}
        onReplayAudio={() => {
          if (mode === 'stage' && current) {
            void audioEngine.playSequence([current.questionAudioKey, current.answerAudioKey], 280);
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
            onClick={() => {
              audioEngine.playSfx('pop');
              setMode('stage');
              setBuddyMood('idle');
            }}
            className={`px-5 py-2 rounded-full font-extrabold text-sm sm:text-base transition ${
              mode === 'stage'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-white/85 text-blue-700 border-2 border-blue-200'
            }`}
          >
            🐾 Copy-Me Pup
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('pop');
              setMode('teacher');
              setBuddyMood('idle');
            }}
            className={`px-5 py-2 rounded-full font-extrabold text-sm sm:text-base transition ${
              mode === 'teacher'
                ? 'bg-red-500 text-white shadow'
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
            {/* Question Bubble */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => void audioEngine.play(current.questionAudioKey)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white border-4 border-sky-200 shadow-sm text-xl sm:text-2xl font-black text-sky-700"
            >
              <Volume2 className="w-6 h-6 text-sky-500" />
              <span>{current.questionText}</span>
            </motion.button>

            {/* Stage Card */}
            <div className="w-full rounded-[2.4rem] bg-white border-4 border-emerald-200 shadow-xl p-5 sm:p-6 flex flex-col items-center gap-4">
              {/* 3-Star Repeat-After-Me Echo Combo Meter */}
              <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border-2 border-amber-200">
                <span className="text-xs font-black uppercase tracking-wider text-amber-700">
                  Repeat 3x!
                </span>
                {[1, 2, 3].map((n) => (
                  <motion.div
                    key={n}
                    animate={repeatCount >= n ? { scale: [1, 1.45, 1], rotate: [0, 15, 0] } : undefined}
                  >
                    <Star
                      className={`w-6 h-6 ${
                        repeatCount >= n ? 'text-amber-400 fill-amber-400' : 'text-amber-200 fill-white'
                      }`}
                    />
                  </motion.div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-3 sm:gap-5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    audioEngine.playSfx('giggle');
                    setBuddyMood('tickle');
                    void audioEngine.play(current.answerAudioKey);
                    setTimeout(() => setBuddyMood('idle'), 900);
                  }}
                >
                  <RainbowBuddy
                    hero={hero}
                    mood={activeBuddyMood}
                    voiceLevel={voiceLevel}
                    className="w-36 h-36 sm:w-44 sm:h-44"
                  />
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    audioEngine.playSfx('boing');
                    void audioEngine.play(current.answerAudioKey);
                  }}
                  className="p-2 rounded-3xl bg-amber-50 border-2 border-amber-200"
                >
                  <VocabArt artId={current.artId} className="w-28 h-28 sm:w-32 sm:h-32" />
                </motion.button>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => void audioEngine.play(current.answerAudioKey)}
                className={`px-6 py-2.5 rounded-2xl text-2xl sm:text-3xl font-black flex items-center gap-2 ${
                  current.actionMode === 'cant'
                    ? 'bg-rose-50 text-rose-600'
                    : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                <Volume2 className="w-6 h-6" />
                <span>{current.answerText}</span>
              </motion.button>

              {spokeBanner && (
                <motion.div
                  key={spokeBanner}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-100 to-pink-100 border-2 border-amber-300 text-orange-700 font-black text-base sm:text-lg text-center"
                >
                  {spokeBanner}
                </motion.div>
              )}

              {/* Talking-Tom Magic Mic + Friendly Next Button */}
              <div className="flex flex-col items-center gap-3 w-full">
                <MagicMicButton
                  expectedKeywords={current.speechKeywords}
                  enableVoiceEcho={settings.enableVoiceEcho}
                  enableKeywordAsr={settings.enableKeywordAsr}
                  label={
                    repeatCount === 0
                      ? 'Shout It!'
                      : repeatCount === 1
                        ? 'Again! Louder!'
                        : 'MEGA Shout!'
                  }
                  onListeningChange={setListening}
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
          /* Mode B: Little Teacher with BOTH Tap Cards & Voice Command! */
          <div className="w-full max-w-2xl flex flex-col items-center gap-4">
            <div className="w-full rounded-[2.2rem] bg-gradient-to-b from-sky-100 to-white border-4 border-white shadow-lg p-5 flex flex-col sm:flex-row items-center justify-around gap-4">
              <div className="flex flex-col items-center gap-2">
                <RainbowBuddy
                  hero={hero}
                  mood={activeBuddyMood}
                  voiceLevel={voiceLevel}
                  className="w-40 h-40 sm:w-44 sm:h-44"
                />
                <div className="px-5 py-2 rounded-full bg-white shadow border-2 border-sky-200 text-lg sm:text-xl font-black text-sky-700 text-center">
                  {teacherReply}
                </div>
              </div>

              <MagicMicButton
                compact
                label="Shout Command!"
                expectedKeywords={['kick', 'play', 'carry', 'fly', 'jump', 'fast', 'slow', 'stop']}
                enableVoiceEcho={settings.enableVoiceEcho}
                enableKeywordAsr={settings.enableKeywordAsr}
                onListeningChange={setListening}
                onEchoingChange={setEchoing}
                onVolumeChange={setVoiceLevel}
                onSuccess={(res) => void handleTeacherVoiceCommand(res)}
              />
            </div>

            <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3">
              {TEACHER_COMMANDS.map((cmd) => (
                <motion.button
                  key={cmd.label}
                  type="button"
                  whileTap={{ scale: 0.9 }}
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
