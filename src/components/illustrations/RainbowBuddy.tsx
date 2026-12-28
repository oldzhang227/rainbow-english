import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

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
    glowColor: 'rgba(37, 99, 235, 0.35)',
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
    glowColor: 'rgba(249, 115, 22, 0.4)',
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
    glowColor: 'rgba(239, 68, 68, 0.35)',
    emoji: '🚒',
    image: './art/hero_marshall.webp',
  },
  {
    id: 'skye',
    name: 'Sky Pup',
    role: 'Pilot Pink',
    badgeColor: 'bg-pink-500',
    ringColor: 'border-pink-400',
    glowColor: 'rgba(236, 72, 153, 0.35)',
    emoji: '🚁',
    image: './art/hero_skye.webp',
  },
  {
    id: 'rubble',
    name: 'Builder Pup',
    role: 'Digger Yellow',
    badgeColor: 'bg-amber-500',
    ringColor: 'border-amber-400',
    glowColor: 'rgba(245, 158, 11, 0.38)',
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
  /** Optional 0..1 live voice level for real-time lip-sync mouth switching & aura rings */
  voiceLevel?: number;
  className?: string;
}

/**
 * True Frame-by-Frame Sprite Animator for Police Pup & 1999 CCTV Sun Wukong!
 * - Real natural eye blinking in idle
 * - Real-time lip-sync mouth opening when speaking or echoing
 * - True multi-frame running gallop cycle, leaping jump sequence, and kicking soccer ball sequence!
 * - Graceful Disney squash-and-stretch fallback for additional heroes.
 */
export const RainbowBuddy: React.FC<RainbowBuddyProps> = ({
  mood = 'idle',
  hero = 'chase',
  voiceLevel = 0,
  className = 'w-40 h-40',
}) => {
  const meta = PUP_HEROES.find((h) => h.id === hero) ?? PUP_HEROES[0];
  const [frame, setFrame] = useState<SpriteFrameName>('idle');

  // Preload all 8 transparent WebP frames into browser cache so switching has ZERO flicker
  useEffect(() => {
    if (meta.hasSprites && meta.spritePrefix) {
      preloadHeroSprites(meta.spritePrefix);
    }
  }, [meta.hasSprites, meta.spritePrefix]);

  // Frame-by-frame animation state machine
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
        const waitMs = 2400 + Math.random() * 1800;
        timer = setTimeout(() => {
          setFrame('blink');
          timer = setTimeout(() => {
            setFrame('idle');
            scheduleBlink();
          }, 170);
        }, waitMs);
      };
      scheduleBlink();
    } else if (mood === 'talking') {
      const seq: SpriteFrameName[] = ['talk', 'idle', 'talk', 'cheer'];
      let i = 0;
      setFrame('talk');
      interval = setInterval(() => {
        i = (i + 1) % seq.length;
        setFrame(seq[i]);
      }, 150);
    } else if (mood === 'run') {
      let toggle = false;
      setFrame('run1');
      interval = setInterval(() => {
        toggle = !toggle;
        setFrame(toggle ? 'run2' : 'run1');
      }, 140);
    } else if (mood === 'walk' || mood === 'carry') {
      const seq: SpriteFrameName[] = ['run1', 'idle', 'run2', 'idle'];
      let i = 0;
      setFrame('run1');
      interval = setInterval(() => {
        i = (i + 1) % seq.length;
        setFrame(seq[i]);
      }, 320);
    } else if (mood === 'jump') {
      setFrame('idle');
      timer = setTimeout(() => {
        setFrame('jump');
        timer = setTimeout(() => {
          setFrame('cheer');
        }, 620);
      }, 110);
    } else if (mood === 'kick') {
      setFrame('run1');
      timer = setTimeout(() => {
        setFrame('kick');
        timer = setTimeout(() => {
          setFrame('cheer');
        }, 650);
      }, 120);
    } else if (mood === 'happy' || mood === 'tickle' || mood === 'play') {
      let toggle = false;
      setFrame('cheer');
      interval = setInterval(() => {
        toggle = !toggle;
        setFrame(toggle ? 'talk' : 'cheer');
      }, 260);
    } else if (mood === 'fly_cant') {
      let toggle = false;
      setFrame('jump');
      interval = setInterval(() => {
        toggle = !toggle;
        setFrame(toggle ? 'talk' : 'jump');
      }, 220);
    } else if (mood === 'freeze') {
      setFrame('run1');
    }

    return () => {
      if (timer) clearTimeout(timer);
      if (interval) clearInterval(interval);
    };
  }, [mood, meta.hasSprites]);

  // Real-time lip-sync while listening to Magic Mic!
  const effectiveFrame: SpriteFrameName =
    meta.hasSprites && mood === 'listening'
      ? voiceLevel > 0.14
        ? 'talk'
        : 'idle'
      : frame;

  const activeImageSrc =
    meta.hasSprites && meta.spritePrefix
      ? `${meta.spritePrefix}_${effectiveFrame}.webp`
      : meta.image;

  // Complementary subtle stage motion (keeps sprite frames rock-solid and grounded!)
  const stageMotion = (() => {
    switch (mood) {
      case 'jump':
        return { y: [0, 6, -42, -32, 0], transition: { duration: 0.9, repeat: 1 } };
      case 'run':
        return { x: [-6, 10, -6], y: [0, -8, 0], transition: { duration: 0.28, repeat: Infinity } };
      case 'walk':
      case 'carry':
        return { x: [-12, 12, -12], y: [0, -4, 0], transition: { duration: 1.4, repeat: Infinity } };
      case 'kick':
        return { x: [0, -6, 10, 0], transition: { duration: 0.7 } };
      case 'fly_cant':
        return { y: [0, -16, -4, -12, 4, 0], rotate: [-8, 10, -10, 8, 0], transition: { duration: 0.9 } };
      case 'freeze':
        return { x: [-2, 2, -2, 0], transition: { duration: 0.2 } };
      case 'happy':
      case 'tickle':
      case 'play':
        return { y: [0, -14, 0], transition: { duration: 0.55 } };
      case 'talking':
        return { y: [0, -6, 0], transition: { duration: 0.34, repeat: Infinity } };
      case 'listening':
        return { scale: 1 + voiceLevel * 0.08, y: -voiceLevel * 8, transition: { duration: 0.08 } };
      default:
        return { y: [0, -3, 0], transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' as const } };
    }
  })();

  const shadowScale = mood === 'jump' ? [1, 0.52, 1] : mood === 'happy' ? [1, 0.75, 1] : [1, 0.94, 1];

  return (
    <div className={`relative inline-flex items-center justify-center select-none ${className}`}>
      {/* Radiating voice-reactive soundwave rings when listening or echoing */}
      {(mood === 'listening' || mood === 'talking') && (
        <>
          <motion.div
            animate={{ scale: [0.85, 1.24 + voiceLevel * 0.28], opacity: [0.55, 0] }}
            transition={{ duration: 0.85, repeat: Infinity }}
            className="absolute inset-2 rounded-full border-4 border-amber-300 pointer-events-none"
          />
          <motion.div
            animate={{ scale: [0.75, 1.12 + voiceLevel * 0.22], opacity: [0.65, 0] }}
            transition={{ duration: 0.85, repeat: Infinity, delay: 0.28 }}
            className="absolute inset-4 rounded-full border-4 border-sky-300 pointer-events-none"
          />
        </>
      )}

      {/* Ground contact shadow */}
      <motion.div
        animate={{ scaleX: shadowScale }}
        transition={{ duration: mood === 'jump' ? 0.9 : 2.6, repeat: Infinity }}
        className="absolute bottom-1 w-3/5 h-3.5 rounded-full bg-slate-900/18 blur-[3px] pointer-events-none"
      />

      {/* Real Multi-Frame Sprite Renderer */}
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
          style={{ filter: `drop-shadow(0 8px 14px ${meta.glowColor})` }}
        />

        {/* Extra soccer ball FX for non-sprite heroes during kick */}
        {mood === 'kick' && !meta.hasSprites && (
          <motion.div
            initial={{ x: -6, y: 24, rotate: 0 }}
            animate={{ x: [0, 44, 72], y: [24, -36, -12], rotate: [0, 260, 520] }}
            transition={{ duration: 0.68, ease: 'easeOut' }}
            className="absolute right-0 bottom-4 text-3xl sm:text-4xl pointer-events-none"
          >
            ⚽
          </motion.div>
        )}

        {mood === 'carry' && (
          <motion.div
            animate={{ y: [0, -5, 0], rotate: [-4, 4, -4] }}
            transition={{ duration: 0.45, repeat: Infinity }}
            className="absolute -right-2 bottom-6 text-3xl sm:text-4xl pointer-events-none drop-shadow"
          >
            📦
          </motion.div>
        )}

        {mood === 'talking' && (
          <motion.span
            animate={{ scale: [0.85, 1.2, 0.85], y: [0, -6, 0] }}
            transition={{ duration: 0.45, repeat: Infinity }}
            className="absolute -top-2 -right-2 px-2.5 py-0.5 rounded-full bg-amber-300 text-blue-950 font-black text-xs sm:text-sm shadow border-2 border-white pointer-events-none"
          >
            {hero === 'wukong' ? '🐵 俺老孙来也!' : '🐾 Woof!'}
          </motion.span>
        )}

        {(mood === 'tickle' || mood === 'happy') && (
          <>
            <motion.span
              animate={{ y: [0, -20], opacity: [1, 0] }}
              transition={{ duration: 0.75, repeat: Infinity }}
              className="absolute -top-2 left-2 text-2xl pointer-events-none"
            >
              ⭐
            </motion.span>
            <motion.span
              animate={{ y: [0, -24], opacity: [1, 0] }}
              transition={{ duration: 0.75, repeat: Infinity, delay: 0.2 }}
              className="absolute -top-1 right-2 text-2xl pointer-events-none"
            >
              {hero === 'wukong' ? '☁️' : '🐾'}
            </motion.span>
          </>
        )}

        {mood === 'freeze' && (
          <div className="absolute inset-0 rounded-3xl bg-sky-300/35 border-4 border-sky-400 backdrop-blur-[1px] pointer-events-none flex items-start justify-between p-1">
            <span className="text-2xl">❄️</span>
            <span className="text-2xl">❄️</span>
          </div>
        )}
      </motion.div>
    </div>
  );
};
