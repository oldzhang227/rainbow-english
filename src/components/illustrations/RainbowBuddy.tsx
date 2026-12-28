import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type PupHeroId = 'chase' | 'wukong' | 'marshall' | 'skye' | 'rubble';

export type SpriteFrameName = 'idle' | 'blink' | 'talk' | 'cheer' | 'run1' | 'run2' | 'jump' | 'kick';

export interface PupHeroMeta {
  id: PupHeroId;
  name: string;
  role: string;
  badgeColor: string;
  ringColor: string;
  glowColor: string;
  emoji: string;
  image: string;
  hasSprites?: boolean;
  spritePrefix?: string;
}

export const PUP_HEROES: PupHeroMeta[] = [
  {
    id: 'chase',
    name: 'Police Pup',
    role: 'Captain Blue',
    badgeColor: 'bg-blue-600',
    ringColor: 'border-blue-400',
    glowColor: 'rgba(37, 99, 235, 0.42)',
    emoji: '🚓',
    image: './sprites/chase_idle.webp',
    hasSprites: true,
    spritePrefix: './sprites/chase',
  },
  {
    id: 'wukong',
    name: 'Monkey King',
    role: '1999 Sun Wukong',
    badgeColor: 'bg-orange-500',
    ringColor: 'border-yellow-400',
    glowColor: 'rgba(249, 115, 22, 0.46)',
    emoji: '🐵',
    image: './sprites/wukong_idle.webp',
    hasSprites: true,
    spritePrefix: './sprites/wukong',
  },
  {
    id: 'marshall',
    name: 'Fire Pup',
    role: 'Fire Spot',
    badgeColor: 'bg-red-500',
    ringColor: 'border-red-400',
    glowColor: 'rgba(239, 68, 68, 0.4)',
    emoji: '🚒',
    image: './art/hero_marshall.webp',
  },
  {
    id: 'skye',
    name: 'Sky Pup',
    role: 'Pilot Pink',
    badgeColor: 'bg-pink-500',
    ringColor: 'border-pink-400',
    glowColor: 'rgba(236, 72, 153, 0.4)',
    emoji: '🚁',
    image: './art/hero_skye.webp',
  },
  {
    id: 'rubble',
    name: 'Builder Pup',
    role: 'Digger Yellow',
    badgeColor: 'bg-amber-500',
    ringColor: 'border-amber-400',
    glowColor: 'rgba(245, 158, 11, 0.42)',
    emoji: '🚜',
    image: './art/hero_rubble.webp',
  },
];

const ALL_SPRITE_FRAMES: SpriteFrameName[] = [
  'idle',
  'blink',
  'talk',
  'cheer',
  'run1',
  'run2',
  'jump',
  'kick',
];

const preloadedPrefixes = new Set<string>();

function preloadHeroSprites(prefix: string) {
  if (typeof window === 'undefined' || preloadedPrefixes.has(prefix)) return;
  preloadedPrefixes.add(prefix);
  for (const frame of ALL_SPRITE_FRAMES) {
    const img = new Image();
    img.src = `${prefix}_${frame}.webp`;
  }
}

export type BuddyMood =
  | 'idle'
  | 'happy'
  | 'listening'
  | 'talking'
  | 'tickle'
  | 'jump'
  | 'run'
  | 'walk'
  | 'kick'
  | 'carry'
  | 'fly_cant'
  | 'freeze'
  | 'play';

interface RainbowBuddyProps {
  mood?: BuddyMood;
  hero?: PupHeroId;
  /** Optional 0..1 live voice level: louder shouts make the hero GROW GIANT! */
  voiceLevel?: number;
  className?: string;
}

function getComicBurst(mood: BuddyMood, voiceLevel: number): { text: string; color: string } | null {
  switch (mood) {
    case 'jump':
      return { text: 'BOING!! 🚀', color: 'bg-amber-400 text-blue-950' };
    case 'kick':
      return { text: 'BOOM! GOAL! 💥', color: 'bg-red-500 text-white' };
    case 'run':
      return { text: 'ZOOOM!! 🔥', color: 'bg-blue-600 text-amber-300' };
    case 'carry':
      return { text: 'OOF! HEAVY! 📦', color: 'bg-orange-500 text-white' };
    case 'fly_cant':
      return { text: 'BONK! 💫', color: 'bg-pink-500 text-white' };
    case 'freeze':
      return { text: 'FREEZE!! ❄️', color: 'bg-sky-500 text-white' };
    case 'play':
      return { text: 'YIPPEE!! 🎈', color: 'bg-emerald-500 text-white' };
    case 'tickle':
      return { text: 'HEHEHE!! 🤭', color: 'bg-rose-500 text-white' };
    case 'listening':
      if (voiceLevel > 0.45) return { text: 'GIANT!! 🌟', color: 'bg-fuchsia-500 text-white' };
      if (voiceLevel > 0.16) return { text: 'LOUDER!! 🔊', color: 'bg-amber-400 text-blue-950' };
      return null;
    default:
      return null;
  }
}

/**
 * Supercharged Exaggerated Cartoon Frame-by-Frame Sprite Animator!
 * - Big Disney squash-and-stretch (-80px rocket jump, comedic fly-tumble, wild sprint!)
 * - Real-time "Grow Giant!" scaling when kids shout into the Magic Mic!
 * - Bold comic pop bursts ("BOING!!", "BOOM! GOAL!", "FREEZE!!", "GIANT!!")
 */
export const RainbowBuddy: React.FC<RainbowBuddyProps> = ({
  mood = 'idle',
  hero = 'chase',
  voiceLevel = 0,
  className = 'w-40 h-40',
}) => {
  const meta = PUP_HEROES.find((h) => h.id === hero) ?? PUP_HEROES[0];
  const [frame, setFrame] = useState<SpriteFrameName>('idle');

  useEffect(() => {
    if (meta.hasSprites && meta.spritePrefix) {
      preloadHeroSprites(meta.spritePrefix);
    }
  }, [meta.hasSprites, meta.spritePrefix]);

  useEffect(() => {
    if (!meta.hasSprites) {
      setFrame('idle');
      return;
    }

    let timer: ReturnType<typeof setTimeout> | null = null;
    let interval: ReturnType<typeof setInterval> | null = null;

    if (mood === 'idle') {
      setFrame('idle');
      const scheduleBlink = () => {
        const waitMs = 2000 + Math.random() * 1600;
        timer = setTimeout(() => {
          setFrame('blink');
          timer = setTimeout(() => {
            setFrame('idle');
            scheduleBlink();
          }, 160);
        }, waitMs);
      };
      scheduleBlink();
    } else if (mood === 'talking') {
      const seq: SpriteFrameName[] = ['talk', 'cheer', 'talk', 'idle'];
      let i = 0;
      setFrame('talk');
      interval = setInterval(() => {
        i = (i + 1) % seq.length;
        setFrame(seq[i]);
      }, 115);
    } else if (mood === 'run') {
      let toggle = false;
      setFrame('run1');
      interval = setInterval(() => {
        toggle = !toggle;
        setFrame(toggle ? 'run2' : 'run1');
      }, 105);
    } else if (mood === 'walk' || mood === 'carry') {
      const seq: SpriteFrameName[] = ['run1', 'idle', 'run2', 'idle'];
      let i = 0;
      setFrame('run1');
      interval = setInterval(() => {
        i = (i + 1) % seq.length;
        setFrame(seq[i]);
      }, 280);
    } else if (mood === 'jump') {
      setFrame('idle');
      timer = setTimeout(() => {
        setFrame('jump');
        timer = setTimeout(() => {
          setFrame('cheer');
        }, 680);
      }, 100);
    } else if (mood === 'kick') {
      setFrame('run1');
      timer = setTimeout(() => {
        setFrame('kick');
        timer = setTimeout(() => {
          setFrame('cheer');
        }, 680);
      }, 110);
    } else if (mood === 'happy' || mood === 'tickle' || mood === 'play') {
      let toggle = false;
      setFrame('cheer');
      interval = setInterval(() => {
        toggle = !toggle;
        setFrame(toggle ? 'talk' : 'cheer');
      }, 200);
    } else if (mood === 'fly_cant') {
      let toggle = false;
      setFrame('jump');
      interval = setInterval(() => {
        toggle = !toggle;
        setFrame(toggle ? 'talk' : 'jump');
      }, 160);
    } else if (mood === 'freeze') {
      setFrame('run1');
    }

    return () => {
      if (timer) clearTimeout(timer);
      if (interval) clearInterval(interval);
    };
  }, [mood, meta.hasSprites]);

  // Real-time lip-sync & joyful cheer frame when shouting loudly!
  const effectiveFrame: SpriteFrameName =
    meta.hasSprites && mood === 'listening'
      ? voiceLevel > 0.42
        ? 'cheer'
        : voiceLevel > 0.12
          ? 'talk'
          : 'idle'
      : frame;

  const activeImageSrc =
    meta.hasSprites && meta.spritePrefix
      ? `${meta.spritePrefix}_${effectiveFrame}.webp`
      : meta.image;

  // EXAGGERATED, UNMISTAKABLE CARTOON PHYSICS!
  const stageMotion = (() => {
    switch (mood) {
      case 'jump':
        return {
          y: [0, 12, -82, -74, 10, 0],
          scaleX: [1, 1.24, 0.85, 0.9, 1.2, 1],
          scaleY: [1, 0.76, 1.18, 1.12, 0.82, 1],
          rotate: [0, 0, -10, 10, 0, 0],
          transition: { duration: 1.0, repeat: 1, ease: 'easeInOut' as const },
        };
      case 'run':
        return {
          x: [-16, 22, -16],
          y: [0, -18, 0],
          rotate: [8, 16, 8],
          scale: [1.04, 1.1, 1.04],
          transition: { duration: 0.22, repeat: Infinity },
        };
      case 'walk':
      case 'carry':
        return {
          x: [-24, 24, -24],
          y: [0, -9, 0, -9, 0],
          rotate: [-11, 11, -11],
          transition: { duration: 1.3, repeat: Infinity, ease: 'easeInOut' as const },
        };
      case 'kick':
        return {
          rotate: [0, -20, 20, -4, 0],
          x: [0, -14, 22, 0],
          scale: [1, 0.92, 1.18, 1],
          transition: { duration: 0.78 },
        };
      case 'fly_cant':
        return {
          y: [0, -44, -36, -48, 14, 0],
          rotate: [0, -18, 22, -24, 18, 0],
          scaleX: [1, 1.1, 0.95, 1.12, 1.24, 1],
          scaleY: [1, 0.92, 1.08, 0.9, 0.78, 1],
          transition: { duration: 1.1 },
        };
      case 'freeze':
        return { x: [-5, 5, -4, 4, 0], rotate: -8, scale: 1.08, transition: { duration: 0.25 } };
      case 'happy':
      case 'play':
        return {
          y: [0, -34, 0, -24, 0],
          rotate: [-12, 12, -10, 10, 0],
          scale: [1, 1.16, 0.94, 1.12, 1],
          transition: { duration: 0.75 },
        };
      case 'tickle':
        return {
          rotate: [-18, 18, -16, 16, 0],
          scaleX: [1, 1.18, 0.88, 1.14, 1],
          scaleY: [1, 0.85, 1.16, 0.9, 1],
          transition: { duration: 0.65 },
        };
      case 'talking':
        return {
          y: [0, -18, 0],
          rotate: [-6, 6, -6],
          scale: [1.06, 1.18, 1.06],
          transition: { duration: 0.3, repeat: Infinity },
        };
      case 'listening':
        // SHOUT LOUDER TO GROW GIANT!! (up to 1.42x!)
        return {
          scale: 1 + voiceLevel * 0.42,
          y: -voiceLevel * 24,
          rotate: voiceLevel > 0.25 ? (voiceLevel > 0.5 ? 6 : -5) : 0,
          transition: { duration: 0.08 },
        };
      default:
        return {
          y: [0, -6, 0],
          scaleY: [1, 1.04, 1],
          transition: { duration: 2.0, repeat: Infinity, ease: 'easeInOut' as const },
        };
    }
  })();

  const burst = getComicBurst(mood, voiceLevel);
  const shadowScale = mood === 'jump' ? [1, 0.35, 1] : mood === 'happy' ? [1, 0.6, 1] : [1, 0.92, 1];

  return (
    <div className={`relative inline-flex items-center justify-center select-none ${className}`}>
      {/* Big rainbow pulsing equalizer aura when shouting or echoing! */}
      {(mood === 'listening' || mood === 'talking') && (
        <>
          <motion.div
            animate={{ scale: [0.85, 1.38 + voiceLevel * 0.45], opacity: [0.7, 0] }}
            transition={{ duration: 0.75, repeat: Infinity }}
            className="absolute inset-0 rounded-full border-[5px] border-amber-400 pointer-events-none"
          />
          <motion.div
            animate={{ scale: [0.75, 1.24 + voiceLevel * 0.35], opacity: [0.75, 0] }}
            transition={{ duration: 0.75, repeat: Infinity, delay: 0.22 }}
            className="absolute inset-2 rounded-full border-[5px] border-pink-400 pointer-events-none"
          />
          <motion.div
            animate={{ scale: [0.65, 1.12 + voiceLevel * 0.25], opacity: [0.8, 0] }}
            transition={{ duration: 0.75, repeat: Infinity, delay: 0.44 }}
            className="absolute inset-4 rounded-full border-[5px] border-sky-400 pointer-events-none"
          />
        </>
      )}

      {/* Ground contact shadow */}
      <motion.div
        animate={{ scaleX: shadowScale }}
        transition={{ duration: mood === 'jump' ? 1.0 : 2.0, repeat: Infinity }}
        className="absolute bottom-1 w-3/5 h-4 rounded-full bg-slate-900/20 blur-[3px] pointer-events-none"
      />

      {/* Exaggerated Multi-Frame Sprite Stage */}
      <motion.div
        animate={stageMotion}
        style={{ transformOrigin: '50% 92%' }}
        className="relative w-full h-full flex items-center justify-center"
      >
        <img
          src={activeImageSrc}
          alt={meta.name}
          draggable={false}
          className="w-full h-full object-contain pointer-events-none"
          style={{ filter: `drop-shadow(0 10px 16px ${meta.glowColor})` }}
        />

        {/* Bold Comic Pop Burst Badge! */}
        <AnimatePresence>
          {burst && (
            <motion.div
              key={burst.text}
              initial={{ scale: 0.3, y: 12, rotate: -14, opacity: 0 }}
              animate={{ scale: 1.12, y: -12, rotate: -6, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: 'spring', bounce: 0.6 }}
              className={`absolute -top-5 -right-5 z-20 px-3 py-1 rounded-full font-black text-xs sm:text-sm shadow-lg border-2 border-white whitespace-nowrap pointer-events-none ${burst.color}`}
            >
              {burst.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Giant Flying Soccer Ball FX on kick! */}
        {mood === 'kick' && (
          <motion.div
            initial={{ x: -8, y: 20, rotate: 0, scale: 0.8 }}
            animate={{ x: [0, 56, 94], y: [20, -48, -18], rotate: [0, 320, 640], scale: [0.9, 1.35, 1.0] }}
            transition={{ duration: 0.72, ease: 'easeOut' }}
            className="absolute right-0 bottom-4 text-4xl sm:text-5xl pointer-events-none drop-shadow-lg"
          >
            ⚽
          </motion.div>
        )}

        {mood === 'carry' && (
          <motion.div
            animate={{ y: [0, -8, 0], rotate: [-8, 8, -8] }}
            transition={{ duration: 0.4, repeat: Infinity }}
            className="absolute -right-3 bottom-6 text-4xl pointer-events-none drop-shadow"
          >
            📦
          </motion.div>
        )}

        {mood === 'run' && (
          <motion.div
            animate={{ x: [0, -14, 0], scale: [0.9, 1.3, 0.9] }}
            transition={{ duration: 0.25, repeat: Infinity }}
            className="absolute -left-5 bottom-4 text-3xl pointer-events-none"
          >
            🔥💨
          </motion.div>
        )}

        {mood === 'talking' && (
          <motion.span
            animate={{ scale: [0.9, 1.28, 0.9], y: [0, -8, 0], rotate: [-6, 6, -6] }}
            transition={{ duration: 0.38, repeat: Infinity }}
            className="absolute -top-3 -left-3 z-20 px-3 py-1 rounded-full bg-amber-300 text-blue-950 font-black text-xs sm:text-sm shadow-lg border-2 border-white pointer-events-none"
          >
            {hero === 'wukong' ? '🐵 俺老孙来也!' : '🐾 ARF ARF!'}
          </motion.span>
        )}

        {(mood === 'tickle' || mood === 'happy') && (
          <>
            <motion.span
              animate={{ y: [0, -28], scale: [0.8, 1.3], opacity: [1, 0] }}
              transition={{ duration: 0.65, repeat: Infinity }}
              className="absolute -top-3 left-0 text-3xl pointer-events-none"
            >
              ⭐
            </motion.span>
            <motion.span
              animate={{ y: [0, -32], scale: [0.8, 1.3], opacity: [1, 0] }}
              transition={{ duration: 0.65, repeat: Infinity, delay: 0.18 }}
              className="absolute -top-2 right-0 text-3xl pointer-events-none"
            >
              {hero === 'wukong' ? '☁️' : '🐾'}
            </motion.span>
          </>
        )}

        {mood === 'freeze' && (
          <div className="absolute inset-0 rounded-3xl bg-sky-300/40 border-4 border-sky-400 backdrop-blur-[1px] pointer-events-none flex items-start justify-between p-1">
            <span className="text-3xl">❄️</span>
            <span className="text-3xl">❄️</span>
          </div>
        )}
      </motion.div>
    </div>
  );
};
