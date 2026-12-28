import React, { useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { Award, Lock, Play, Settings, Shield, Star } from 'lucide-react';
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
  | 'phonics'
  | 'sentence'
  | 'stickers'
  | 'parent';

interface HomeIslandProps {
  week: WeekUnit;
  progress: AppProgress;
  selectedHero: PupHeroId;
  onSelectHero: (hero: PupHeroId) => void;
  onNavigate: (route: GameRoute) => void;
}

const GAME_CARDS: Array<{
  route: GameRoute;
  emoji: string;
  title: string;
  subtitle: string;
  gradient: string;
  badge?: string;
}> = [
  {
    route: 'sentence',
    emoji: '🐾',
    title: 'Talking Pup Stage',
    subtitle: 'Squeaky Echo · Repeat 3x!',
    gradient: 'from-blue-500 via-sky-500 to-cyan-400',
    badge: 'FUN VOICE',
  },
  {
    route: 'phonics',
    emoji: '🔍',
    title: 'T / t Rescue Hunt',
    subtitle: 'Pop Big T · Open /t/ Chest',
    gradient: 'from-amber-400 via-orange-500 to-red-500',
    badge: 'STAR MISSION',
  },
  {
    route: 'whack',
    emoji: '🔨',
    title: 'Pup Paw Hammer',
    subtitle: 'BONK! Kick · Play · Carry',
    gradient: 'from-rose-500 to-pink-500',
  },
  {
    route: 'parade',
    emoji: '🚓',
    title: 'Rescue Patrol Dash',
    subtitle: 'Turbo Fast · Slow · Freeze!',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    route: 'curtain',
    emoji: '🎪',
    title: 'Magic Theater Box',
    subtitle: "What's missing? · Rhythm",
    gradient: 'from-violet-500 to-purple-600',
  },
];

const GIGGLE_KEYS = ['buddy_giggle_1', 'buddy_giggle_2', 'buddy_giggle_3'];

export const HomeIsland: React.FC<HomeIslandProps> = ({
  week,
  progress,
  selectedHero,
  onSelectHero,
  onNavigate,
}) => {
  const [holdingParent, setHoldingParent] = useState(false);
  const [buddyMood, setBuddyMood] = useState<BuddyMood>('idle');
  const [giggleCount, setGiggleCount] = useState(0);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startHold = () => {
    setHoldingParent(true);
    holdTimer.current = setTimeout(() => {
      setHoldingParent(false);
      onNavigate('parent');
    }, 1200);
  };

  const cancelHold = () => {
    setHoldingParent(false);
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  };

  const handleTickleBuddy = () => {
    audioEngine.playSfx('giggle');
    setBuddyMood('tickle');
    const key = GIGGLE_KEYS[giggleCount % GIGGLE_KEYS.length];
    setGiggleCount((c) => c + 1);
    void audioEngine.play(key);
    try {
      confetti({
        particleCount: 28,
        spread: 55,
        origin: { x: 0.72, y: 0.3 },
        colors: ['#2563EB', '#EF4444', '#FACC15', '#EC4899'],
      });
    } catch {
      // ignore
    }
    setTimeout(() => setBuddyMood('idle'), 950);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col pb-16">
      {/* Top bar */}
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
          onPointerDown={startHold}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          onClick={() => onNavigate('parent')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition ${
            holdingParent
              ? 'bg-blue-600 text-white scale-105'
              : 'bg-white/85 text-slate-600 border border-slate-200 hover:bg-white'
          }`}
          title="Parent Center"
        >
          <Settings className="w-4 h-4" />
          <span>Parent</span>
        </button>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 flex flex-col gap-5 pt-2">
        {/* Hero Lookout Headquarters Banner */}
        <section className="relative rounded-[2.4rem] bg-gradient-to-br from-blue-600 via-blue-500 to-red-500 p-5 sm:p-7 text-white shadow-2xl border-4 border-white overflow-hidden">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-400 text-blue-950 text-xs sm:text-sm font-black tracking-wide shadow">
                <Shield className="w-4 h-4 fill-blue-900" />
                <span>WEEK {week.weekNumber} · RESCUE PUP SQUAD</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black drop-shadow-sm">{week.titleEn}</h1>
              <p className="text-white/95 font-bold text-base sm:text-lg">{week.subtitleEn}</p>

              {/* Selectable Rescue Pup Squad + Monkey King Sneak Peek! */}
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
                        setTimeout(() => setBuddyMood('idle'), 650);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1 transition border-2 ${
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
                onClick={() => {
                  audioEngine.playSfx('fanfare');
                  onNavigate('sentence');
                }}
                className="mt-2 inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-amber-300 text-blue-950 font-black text-xl shadow-lg border-2 border-white"
              >
                <Play className="w-6 h-6 fill-blue-950" />
                <span>Pup Mission Go!</span>
              </motion.button>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={handleTickleBuddy}
              aria-label="Tickle Rescue Pup"
              className="flex flex-col items-center shrink-0"
            >
              <RainbowBuddy hero={selectedHero} mood={buddyMood} className="w-40 h-40 sm:w-48 sm:h-48" />
              <span className="text-xs font-black bg-white/25 backdrop-blur-sm px-3 py-0.5 rounded-full -mt-1">
                Tap me! 🐾
              </span>
            </motion.button>
          </div>
        </section>

        {/* 5 Interactive Rescue Missions Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAME_CARDS.map((card, i) => (
            <motion.button
              key={card.route}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                audioEngine.playSfx('boing');
                onNavigate(card.route);
              }}
              className={`relative card-tactile rounded-[2rem] bg-gradient-to-br ${card.gradient} p-5 border-4 border-white text-left text-white flex items-center sm:flex-col sm:items-start gap-4`}
            >
              {card.badge && (
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-amber-300 text-blue-950 text-xs font-black shadow">
                  🐾 {card.badge}
                </span>
              )}
              <div className="w-16 h-16 rounded-2xl bg-white/25 backdrop-blur-sm flex items-center justify-center text-4xl shrink-0">
                {card.emoji}
              </div>
              <div>
                <div className="text-2xl font-black leading-tight">{card.title}</div>
                <div className="text-white/95 font-bold text-sm mt-1">{card.subtitle}</div>
              </div>
            </motion.button>
          ))}
        </section>

        {/* Multi-Theme Stage 1 Adventure Map (Rescue Pups + Monkey King Journey West!) */}
        <section className="rounded-[2rem] bg-white/85 backdrop-blur-sm border-2 border-white shadow-md p-4 sm:p-5">
          <div className="text-sm font-black uppercase tracking-wider text-blue-800 mb-3">
            🗺️ Hero Adventure Map (Different Hero Every Chapter!)
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {STAGE_1_ROADMAP.map((item) => (
              <div
                key={item.weekNumber}
                className={`shrink-0 w-40 rounded-2xl p-3 border-2 flex flex-col gap-1 ${
                  item.ready
                    ? 'bg-blue-50 border-blue-400 shadow-sm'
                    : 'bg-slate-50/90 border-slate-200 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-black">
                  <span className={item.ready ? 'text-blue-700' : 'text-slate-400'}>
                    WEEK {item.weekNumber}
                  </span>
                  {item.ready ? (
                    <span className="text-emerald-600">PLAY</span>
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </div>
                <div className="text-sm font-extrabold text-slate-800 leading-snug">{item.titleEn}</div>
                <div className="text-xs font-black text-amber-700 mt-auto flex items-center gap-1">
                  <span>{item.themeEmoji}</span>
                  <span>{item.themeLabel}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
