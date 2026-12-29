import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { Award, Check, Lock, Play, Settings, Shield, Star, Trophy } from 'lucide-react';
import type { AppProgress, WeekUnit } from '../data/types';
import { STAGE_1_ROADMAP } from '../data/weeks/roadmap';
import { audioEngine } from '../core/audioEngine';
import {
  PUP_HEROES,
  RainbowBuddy,
  type BuddyMood,
  type PupHeroId,
} from '../components/illustrations/RainbowBuddy';

export type GameRoute =
  | 'whack'
  | 'curtain'
  | 'parade'
  | 'telescope'
  | 'phonics'
  | 'sentence'
  | 'stickers'
  | 'parent';

export interface LinearMissionStep {
  stepId: string;
  stepNum: number;
  route: GameRoute;
  emoji: string;
  title: string;
  subtitle: string;
  color: string;
  ring: string;
  offsetClass: string;
}

/**
 * Pedagogically ordered linear quest path for Week 5:
 * 1. Listen & Tap -> 2. Move & Freeze -> 3. Memory & Rhythm -> 4. Phonics T/t -> 5. Speak & Command!
 */
export const WEEK5_LINEAR_STEPS: LinearMissionStep[] = [
  {
    stepId: 'w5-step-1-whack',
    stepNum: 1,
    route: 'whack',
    emoji: '🔨',
    title: '1. Listen & Tap',
    subtitle: 'Kick · Play · Carry · Fly',
    color: 'from-rose-400 to-pink-500',
    ring: 'ring-rose-300',
    offsetClass: '-translate-x-8 sm:-translate-x-16',
  },
  {
    stepId: 'w5-step-2-parade',
    stepNum: 2,
    route: 'parade',
    emoji: '🚓',
    title: '2. Fast · Slow · Stop!',
    subtitle: 'Rescue Patrol Dash',
    color: 'from-emerald-400 to-teal-500',
    ring: 'ring-emerald-300',
    offsetClass: 'translate-x-10 sm:translate-x-20',
  },
  {
    stepId: 'w5-step-3-curtain',
    stepNum: 3,
    route: 'curtain',
    emoji: '🎪',
    title: '3. Magic Theater',
    subtitle: "What's missing? · Rhythm",
    color: 'from-violet-400 to-purple-600',
    ring: 'ring-violet-300',
    offsetClass: '-translate-x-10 sm:-translate-x-20',
  },
  {
    stepId: 'w5-step-4-phonics',
    stepNum: 4,
    route: 'phonics',
    emoji: '🔍',
    title: '4. Letter T/t Hunt',
    subtitle: 'Big T · Small t · /t/ Chest',
    color: 'from-amber-400 to-orange-500',
    ring: 'ring-amber-300',
    offsetClass: 'translate-x-8 sm:translate-x-16',
  },
  {
    stepId: 'w5-step-5-sentence',
    stepNum: 5,
    route: 'sentence',
    emoji: '🎤',
    title: '5. Shout & Captain!',
    subtitle: 'I Can! · Grow Giant Mic',
    color: 'from-blue-500 to-cyan-500',
    ring: 'ring-sky-300',
    offsetClass: 'translate-x-0',
  },
];

export const WEEK6_LINEAR_STEPS: LinearMissionStep[] = [
  {
    stepId: 'w6-step-1-whack',
    stepNum: 1,
    route: 'whack',
    emoji: '🔨',
    title: '1. Listen & Tap',
    subtitle: 'Dog · Cat · Penguin · Horse',
    color: 'from-sky-500 to-blue-600',
    ring: 'ring-sky-300',
    offsetClass: '-translate-x-8 sm:-translate-x-16',
  },
  {
    stepId: 'w6-step-2-telescope',
    stepNum: 2,
    route: 'telescope',
    emoji: '🔭',
    title: '2. Lookout Telescope',
    subtitle: "What's That? Far Away!",
    color: 'from-indigo-500 to-violet-600',
    ring: 'ring-indigo-300',
    offsetClass: 'translate-x-10 sm:translate-x-20',
  },
  {
    stepId: 'w6-step-3-curtain',
    stepNum: 3,
    route: 'curtain',
    emoji: '🎪',
    title: '3. Magic Theater',
    subtitle: "What's missing? · Rhythm",
    color: 'from-pink-500 to-rose-500',
    ring: 'ring-pink-300',
    offsetClass: '-translate-x-10 sm:-translate-x-20',
  },
  {
    stepId: 'w6-step-4-phonics',
    stepNum: 4,
    route: 'phonics',
    emoji: '🔍',
    title: '4. Letters C/c & P/p',
    subtitle: 'Cat /k/ · Penguin /p/',
    color: 'from-amber-400 to-orange-500',
    ring: 'ring-amber-300',
    offsetClass: 'translate-x-8 sm:translate-x-16',
  },
  {
    stepId: 'w6-step-5-sentence',
    stepNum: 5,
    route: 'sentence',
    emoji: '🎤',
    title: '5. Shout & Captain!',
    subtitle: 'That Is A... · Grow Giant',
    color: 'from-emerald-400 to-teal-500',
    ring: 'ring-emerald-300',
    offsetClass: 'translate-x-0',
  },
];

export function getLinearStepsForWeek(weekNumber: number): LinearMissionStep[] {
  return weekNumber === 6 ? WEEK6_LINEAR_STEPS : WEEK5_LINEAR_STEPS;
}

interface HomeIslandProps {
  week: WeekUnit;
  progress: AppProgress;
  selectedHero: PupHeroId;
  onSelectHero: (hero: PupHeroId) => void;
  onSelectWeek: (weekNumber: number) => void;
  onNavigate: (route: GameRoute) => void;
}

const GIGGLE_KEYS = ['buddy_giggle_1', 'buddy_giggle_2', 'buddy_giggle_3'];

export const HomeIsland: React.FC<HomeIslandProps> = ({
  week,
  progress,
  selectedHero,
  onSelectHero,
  onSelectWeek,
  onNavigate,
}) => {
  const [buddyMood, setBuddyMood] = useState<BuddyMood>('idle');
  const [giggleCount, setGiggleCount] = useState(0);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, []);

  const scheduleTimer = (fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      timersRef.current.delete(t);
      fn();
    }, ms);
    timersRef.current.add(t);
  };

  const linearSteps = getLinearStepsForWeek(week.weekNumber);
  const completed = progress.completedSteps ?? [];
  const completedInChapter = linearSteps.filter((s) => completed.includes(s.stepId));
  const nextStep =
    linearSteps.find((s) => !completed.includes(s.stepId)) ?? linearSteps[0];
  const chapterComplete = linearSteps.every((s) => completed.includes(s.stepId));

  const handleTickleBuddy = () => {
    audioEngine.playSfx('giggle');
    setBuddyMood('tickle');
    const key = GIGGLE_KEYS[giggleCount % GIGGLE_KEYS.length];
    setGiggleCount((c) => c + 1);
    void audioEngine.play(key);
    try {
      confetti({
        particleCount: 30,
        spread: 60,
        origin: { x: 0.72, y: 0.3 },
        colors: ['#2563EB', '#EF4444', '#FACC15', '#EC4899'],
      });
    } catch {
      // ignore
    }
    scheduleTimer(() => setBuddyMood('idle'), 950);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col pb-20">
      {/* Top Bar */}
      <header className="w-full max-w-4xl mx-auto px-4 pt-4 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="px-4 py-2 rounded-full bg-white/95 shadow border-2 border-amber-300 flex items-center gap-2">
            <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
            <span className="text-xl font-black text-amber-700">{progress.stars}</span>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              audioEngine.playSfx('coin');
              onNavigate('stickers');
            }}
            className="px-4 py-2 rounded-full bg-white/95 shadow border-2 border-blue-200 flex items-center gap-1.5 font-extrabold text-blue-700"
          >
            <Award className="w-5 h-5 text-amber-500" />
            <span>
              {progress.unlockedStickers.length}/{week.stickers.length}
            </span>
          </motion.button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('parent')}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition bg-white/85 text-slate-600 border border-slate-200 hover:bg-white"
          title="Parent Center"
        >
          <Settings className="w-4 h-4" />
          <span>Parent</span>
        </button>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 flex flex-col gap-5 pt-1">
        {/* 1. CHAPTER DIRECTORY (章节目录栏) */}
        <section className="rounded-[2rem] bg-white/90 backdrop-blur border-2 border-white shadow-md p-3.5 sm:p-4">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-blue-800">
              📚 Chapter Directory
            </span>
            <span className="text-xs font-extrabold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
              Ch.{week.weekNumber}: {completedInChapter.length}/{linearSteps.length} Steps
            </span>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {STAGE_1_ROADMAP.map((ch) => {
              const isActive = ch.weekNumber === week.weekNumber;
              return (
                <button
                  key={ch.weekNumber}
                  type="button"
                  onClick={() => {
                    if (ch.ready) {
                      setLockedNotice(null);
                      audioEngine.playSfx('pop');
                      onSelectWeek(ch.weekNumber);
                    } else {
                      audioEngine.playSfx('gentle');
                      setLockedNotice(`Chapter ${ch.weekNumber} (${ch.themeEmoji} ${ch.themeLabel}) coming soon!`);
                      scheduleTimer(() => setLockedNotice(null), 2600);
                    }
                  }}
                  className={`shrink-0 w-36 rounded-2xl p-2.5 border-2 text-left transition flex flex-col gap-0.5 ${
                    isActive
                      ? 'bg-gradient-to-br from-blue-600 to-blue-500 text-white border-amber-300 shadow-md scale-[1.02]'
                      : 'bg-slate-50 text-slate-600 border-slate-200 opacity-75 hover:opacity-95'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-black">
                    <span>CH.{ch.weekNumber}</span>
                    {ch.ready ? (
                      <span className="px-1.5 py-0.5 rounded bg-amber-300 text-blue-950 text-[10px]">
                        NOW
                      </span>
                    ) : (
                      <Lock className="w-3 h-3 opacity-60" />
                    )}
                  </div>
                  <div className="text-xs font-black truncate">{ch.titleEn}</div>
                  <div
                    className={`text-[11px] font-bold flex items-center gap-1 ${
                      isActive ? 'text-amber-200' : 'text-amber-700'
                    }`}
                  >
                    <span>{ch.themeEmoji}</span>
                    <span className="truncate">{ch.themeLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {lockedNotice && (
            <div className="mt-2 text-center text-xs font-extrabold text-amber-700 bg-amber-50 rounded-xl py-1.5 px-3">
              ✨ {lockedNotice}
            </div>
          )}
        </section>

        {/* 2. ACTIVE CHAPTER HERO HEADER + QUICK CONTINUE CTA */}
        <section className="relative rounded-[2.4rem] bg-gradient-to-br from-blue-600 via-blue-500 to-red-500 p-5 sm:p-6 text-white shadow-xl border-4 border-white overflow-hidden">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-300 text-blue-950 text-xs sm:text-sm font-black tracking-wide shadow">
                <Shield className="w-4 h-4 fill-blue-900" />
                <span>CHAPTER {week.weekNumber} · {week.titleEn.toUpperCase()}</span>
              </div>

              {/* Selectable Hero Squad Bar */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 pt-1">
                {PUP_HEROES.map((h) => {
                  const active = selectedHero === h.id;
                  return (
                    <motion.button
                      key={h.id}
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        audioEngine.playSfx('boing');
                        onSelectHero(h.id);
                        setBuddyMood('happy');
                        scheduleTimer(() => setBuddyMood('idle'), 650);
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-black flex items-center gap-1 transition border-2 ${
                        active
                          ? 'bg-amber-300 text-slate-900 border-white shadow-md scale-105'
                          : 'bg-white/20 text-white border-white/40 hover:bg-white/30'
                      }`}
                    >
                      <span>{h.emoji}</span>
                      <span>{h.name}</span>
                    </motion.button>
                  );
                })}
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                animate={{ scale: [1, 1.04, 1] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                onClick={() => {
                  audioEngine.playSfx('fanfare');
                  onNavigate(nextStep.route);
                }}
                className="mt-2 inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-amber-300 text-blue-950 font-black text-xl shadow-lg border-2 border-white"
              >
                <Play className="w-6 h-6 fill-blue-950" />
                <span>
                  {chapterComplete ? 'Replay Chapter!' : `Go! Step ${nextStep.stepNum}`}
                </span>
              </motion.button>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={handleTickleBuddy}
              aria-label="Tickle Hero"
              className="flex flex-col items-center shrink-0"
            >
              <RainbowBuddy hero={selectedHero} mood={buddyMood} className="w-36 h-36 sm:w-44 sm:h-44" />
              <span className="text-xs font-black bg-white/25 backdrop-blur-sm px-3 py-0.5 rounded-full -mt-1">
                Tap me! 🐾
              </span>
            </motion.button>
          </div>
        </section>

        {/* 3. LINEAR WINDING STEPPING-STONE LEARNING PATH (线性闯关路线) */}
        <section className="relative rounded-[2.4rem] bg-white/85 backdrop-blur border-4 border-white shadow-xl px-4 py-8 flex flex-col items-center">
          <div className="text-sm sm:text-base font-black uppercase tracking-wider text-blue-800 mb-6 flex items-center gap-2">
            <span>🗺️ Chapter {week.weekNumber} Quest Path</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
              Follow Steps 1 → 5!
            </span>
          </div>

          <div className="relative w-full max-w-md flex flex-col items-center gap-7">
            {/* Vertical dashed adventure trail line */}
            <div className="absolute top-10 bottom-14 left-1/2 -translate-x-1/2 w-2 border-l-4 border-dashed border-amber-300 pointer-events-none" />

            {linearSteps.map((step) => {
              const isDone = completed.includes(step.stepId);
              const isCurrent = nextStep.stepId === step.stepId && !chapterComplete;

              return (
                <div
                  key={step.stepId}
                  className={`relative z-10 flex items-center gap-4 ${step.offsetClass}`}
                >
                  {/* Animated "NEXT!" pulsing beacon for current linear step */}
                  {isCurrent && (
                    <motion.div
                      animate={{ y: [0, -7, 0] }}
                      transition={{ duration: 0.9, repeat: Infinity }}
                      className="absolute -top-7 left-6 px-3 py-0.5 rounded-full bg-red-500 text-white font-black text-xs shadow-md border-2 border-white"
                    >
                      START HERE! 👇
                    </motion.div>
                  )}

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.91 }}
                    animate={isCurrent ? { scale: [1, 1.06, 1] } : undefined}
                    transition={isCurrent ? { duration: 1.5, repeat: Infinity } : undefined}
                    onClick={() => {
                      audioEngine.playSfx('boing');
                      onNavigate(step.route);
                    }}
                    className={`relative card-tactile flex items-center gap-4 pl-3 pr-5 py-3 rounded-[2rem] bg-gradient-to-r ${step.color} border-4 border-white text-white shadow-xl ${
                      isCurrent ? `ring-4 ${step.ring}` : ''
                    }`}
                  >
                    {/* Step Circle Badge */}
                    <div className="relative w-16 h-16 rounded-full bg-white/25 backdrop-blur-sm border-2 border-white flex items-center justify-center text-3xl shrink-0">
                      <span>{step.emoji}</span>
                      {isDone && (
                        <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow">
                          <Check className="w-4 h-4 stroke-[3.5] text-white" />
                        </span>
                      )}
                    </div>

                    <div className="text-left">
                      <div className="text-lg sm:text-xl font-black leading-tight">{step.title}</div>
                      <div className="text-white/95 font-bold text-xs sm:text-sm mt-0.5">
                        {step.subtitle}
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`w-4 h-4 ${
                              isDone ? 'text-amber-300 fill-amber-300' : 'text-white/40 fill-white/15'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </motion.button>
                </div>
              );
            })}

            {/* Chapter Finish Trophy Node */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                audioEngine.playSfx(chapterComplete ? 'fanfare' : 'pop');
                onNavigate('stickers');
              }}
              className={`relative z-10 mt-2 px-7 py-4 rounded-[2rem] border-4 border-white shadow-xl flex items-center gap-3 font-black text-lg ${
                chapterComplete
                  ? 'bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 text-blue-950'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              <Trophy className={`w-8 h-8 ${chapterComplete ? 'text-blue-950' : 'text-amber-500'}`} />
              <span>
                {chapterComplete
                  ? `🏆 Chapter ${week.weekNumber} Master! Open Badges!`
                  : `🏆 Chapter ${week.weekNumber} Badge Chest`}
              </span>
            </motion.button>
          </div>
        </section>
      </main>
    </div>
  );
};
