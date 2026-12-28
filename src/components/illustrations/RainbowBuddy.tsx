import React from 'react';
import { motion } from 'framer-motion';

export type PupHeroId = 'chase' | 'marshall' | 'skye' | 'rubble' | 'wukong';

export interface PupHeroMeta {
  id: PupHeroId;
  name: string;
  role: string;
  badgeColor: string;
  ringColor: string;
  glowColor: string;
  emoji: string;
  image: string;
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
    image: './art/hero_chase.webp',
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
  {
    id: 'wukong',
    name: 'Monkey King',
    role: 'Sun Wukong',
    badgeColor: 'bg-orange-500',
    ringColor: 'border-yellow-400',
    glowColor: 'rgba(249, 115, 22, 0.4)',
    emoji: '🐵',
    image: './art/hero_wukong.webp',
  },
];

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
  /** Optional 0..1 live voice level for smooth reactive bounce & aura rings */
  voiceLevel?: number;
  className?: string;
}

/**
 * Studio-quality illustrated Rescue Pup Squad & Classic Monkey King hero component!
 * Uses authentic Disney whole-character squash-and-stretch + layered prop effects
 * (flying soccer ball, turbo flame, ice freeze block, voice aura rings) so limbs NEVER detach!
 */
export const RainbowBuddy: React.FC<RainbowBuddyProps> = ({
  mood = 'idle',
  hero = 'chase',
  voiceLevel = 0,
  className = 'w-40 h-40',
}) => {
  const meta = PUP_HEROES.find((h) => h.id === hero) ?? PUP_HEROES[0];

  const charMotion = (() => {
    switch (mood) {
      case 'jump':
        return {
          y: [0, 8, -44, -36, 6, 0],
          scaleX: [1, 1.12, 0.92, 0.95, 1.09, 1],
          scaleY: [1, 0.88, 1.1, 1.06, 0.91, 1],
          transition: { duration: 0.9, repeat: 1, ease: 'easeInOut' as const },
        };
      case 'run':
        return {
          x: [-8, 12, -8],
          y: [0, -10, 0],
          rotate: [6, 12, 6],
          scaleX: [1.03, 0.97, 1.03],
          transition: { duration: 0.28, repeat: 5 },
        };
      case 'walk':
        return {
          x: [-12, 12, -12],
          y: [0, -6, 0, -6, 0],
          rotate: [-4, 4, -4],
          transition: { duration: 1.7, repeat: 2, ease: 'easeInOut' as const },
        };
      case 'kick':
        return {
          rotate: [0, -12, 14, 0],
          x: [0, -8, 10, 0],
          scaleX: [1, 0.95, 1.08, 1],
          transition: { duration: 0.65 },
        };
      case 'carry':
        return {
          x: [-16, 16, -16],
          y: [0, -5, 0, -5, 0],
          rotate: [-3, 3, -3],
          transition: { duration: 1.4, repeat: 2 },
        };
      case 'fly_cant':
        return {
          y: [0, -16, -4, -14, 6, 0],
          rotate: [-12, 14, -14, 12, 0],
          transition: { duration: 0.95 },
        };
      case 'freeze':
        return { x: [-2, 2, -2, 0], rotate: -4, transition: { duration: 0.22 } };
      case 'play':
        return {
          y: [0, -18, 0, -12, 0],
          rotate: [-7, 7, -7, 7, 0],
          scale: [1, 1.07, 1],
          transition: { duration: 0.8 },
        };
      case 'tickle':
        return {
          rotate: [-10, 10, -8, 8, 0],
          scaleX: [1, 1.1, 0.94, 1.06, 1],
          scaleY: [1, 0.92, 1.08, 0.96, 1],
          transition: { duration: 0.62 },
        };
      case 'talking':
        return {
          y: [0, -10, 0],
          scaleX: [1, 1.06, 0.96, 1.05, 1],
          scaleY: [1, 0.95, 1.07, 0.97, 1],
          transition: { duration: 0.36, repeat: Infinity },
        };
      case 'happy':
        return {
          y: [0, -22, 0, -12, 0],
          scaleX: [1, 0.94, 1.08, 1],
          scaleY: [1, 1.08, 0.94, 1],
          transition: { duration: 0.65 },
        };
      case 'listening':
        return {
          scale: 1 + voiceLevel * 0.14,
          y: -voiceLevel * 12,
          transition: { duration: 0.08 },
        };
      default:
        return {
          y: [0, -6, 0],
          scaleY: [1, 1.025, 1],
          transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' as const },
        };
    }
  })();

  const shadowScale = mood === 'jump' ? [1, 0.55, 1] : mood === 'happy' ? [1, 0.72, 1] : [1, 0.92, 1];

  return (
    <div className={`relative inline-flex items-center justify-center select-none ${className}`}>
      {/* Soft radial aura / voice-reactive soundwave rings behind hero */}
      {(mood === 'listening' || mood === 'talking') && (
        <>
          <motion.div
            animate={{ scale: [0.85, 1.25 + voiceLevel * 0.3], opacity: [0.55, 0] }}
            transition={{ duration: 0.9, repeat: Infinity }}
            className="absolute inset-2 rounded-full border-4 border-amber-300 pointer-events-none"
          />
          <motion.div
            animate={{ scale: [0.75, 1.12 + voiceLevel * 0.25], opacity: [0.65, 0] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: 0.3 }}
            className="absolute inset-4 rounded-full border-4 border-sky-300 pointer-events-none"
          />
        </>
      )}

      {/* Ground contact shadow that shrinks realistically on jumps */}
      <motion.div
        animate={{ scaleX: shadowScale }}
        transition={{ duration: mood === 'jump' ? 0.9 : 2.4, repeat: Infinity }}
        className="absolute bottom-1 w-3/5 h-3.5 rounded-full bg-slate-900/18 blur-[3px] pointer-events-none"
      />

      {/* Intact Studio-Grade 3D Character Cutout with Disney Squash & Stretch */}
      <motion.div
        animate={charMotion}
        style={{ transformOrigin: '50% 88%' }}
        className="relative w-full h-full flex items-center justify-center"
      >
        <img
          src={meta.image}
          alt={meta.name}
          draggable={false}
          className="w-full h-full object-contain pointer-events-none"
          style={{ filter: `drop-shadow(0 8px 14px ${meta.glowColor})` }}
        />

        {/* Layered Props & Visual FX (never distort the hero's body!) */}
        {mood === 'kick' && (
          <motion.div
            initial={{ x: -6, y: 24, rotate: 0, scale: 0.85, opacity: 1 }}
            animate={{ x: [0, 44, 72], y: [24, -36, -12], rotate: [0, 260, 520], scale: [0.9, 1.15, 0.95] }}
            transition={{ duration: 0.68, ease: 'easeOut' }}
            className="absolute right-0 bottom-4 text-3xl sm:text-4xl pointer-events-none drop-shadow"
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

        {mood === 'play' && (
          <>
            <motion.span
              animate={{ y: [0, -24, 0], rotate: [0, 180] }}
              transition={{ duration: 0.6, repeat: Infinity }}
              className="absolute -left-2 top-2 text-2xl sm:text-3xl pointer-events-none"
            >
              🎈
            </motion.span>
            <motion.span
              animate={{ y: [-20, 0, -20] }}
              transition={{ duration: 0.6, repeat: Infinity }}
              className="absolute -right-2 top-2 text-2xl sm:text-3xl pointer-events-none"
            >
              ⚽
            </motion.span>
          </>
        )}

        {mood === 'fly_cant' && (
          <motion.span
            animate={{ rotate: [0, 360], scale: [0.9, 1.2, 0.9] }}
            transition={{ duration: 0.8, repeat: Infinity }}
            className="absolute -top-2 right-2 text-2xl sm:text-3xl pointer-events-none"
          >
            💫
          </motion.span>
        )}

        {mood === 'talking' && (
          <motion.span
            animate={{ scale: [0.85, 1.2, 0.85], y: [0, -6, 0] }}
            transition={{ duration: 0.45, repeat: Infinity }}
            className="absolute -top-2 -right-2 px-2.5 py-0.5 rounded-full bg-amber-300 text-blue-950 font-black text-xs sm:text-sm shadow border-2 border-white pointer-events-none"
          >
            {hero === 'wukong' ? '🐵 哈哈!' : '🐾 Woof!'}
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
              🐾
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
