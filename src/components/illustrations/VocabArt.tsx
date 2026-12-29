import React from 'react';
import { motion } from 'framer-motion';
import type { ArtId } from '../../data/types';

interface VocabArtProps {
  artId: ArtId;
  className?: string;
  animate?: boolean;
}

const CARD_IMAGE_MAP: Partial<Record<ArtId, string>> = {
  // Week 5 animated WebP cards
  kick: './art/card_kick.webp',
  play: './art/card_play.webp',
  carry: './art/card_carry.webp',
  fly: './art/card_fly.webp',
  fast: './art/card_fast.webp',
  slow: './art/card_slow.webp',
  tree: './art/card_tree.webp',
  jump: './art/card_jump.webp',
  run: './art/card_run.webp',
  walk: './art/card_walk.webp',
  stop: './art/card_stop.webp',
  tiger: './art/card_tiger.webp',
  tomato: './art/card_tomato.webp',
  // Week 6 animated WebP cards
  dog: './art/card_dog.webp',
  cat: './art/card_cat.webp',
  penguin: './art/card_penguin.webp',
  horse: './art/card_horse.webp',
  bull: './art/card_bull.webp',
  climb: './art/card_climb.webp',
  sleep: './art/card_sleep.webp',
};

/**
 * Animated 3D Pixar-style illustrated storybook cards!
 * The outer rounded card frame stays rock-steady while the characters INSIDE the picture
 * play true 4-frame looping Animated WebP cartoons!
 */
export const VocabArt: React.FC<VocabArtProps> = ({ artId, className = 'w-28 h-28', animate = true }) => {
  const imgSrc = CARD_IMAGE_MAP[artId];

  if (imgSrc) {
    return (
      <div
        className={`relative rounded-[1.5rem] overflow-hidden shadow-md border-[3px] border-white bg-sky-50 shrink-0 ${className}`}
      >
        <img
          src={imgSrc}
          alt={artId}
          draggable={false}
          className="w-full h-full object-cover pointer-events-none"
        />
        {/* Crisp storybook card glass highlight */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/20 pointer-events-none" />
      </div>
    );
  }

  const FALLBACK_BADGES: Record<string, { emoji: string; bg: string; border: string }> = {
    rabbit: { emoji: '🐰', bg: 'from-pink-100 via-rose-50 to-white', border: 'border-pink-300' },
    tall: { emoji: '🦒', bg: 'from-yellow-100 via-lime-50 to-white', border: 'border-yellow-300' },
    pig: { emoji: '🐷', bg: 'from-pink-100 via-rose-50 to-white', border: 'border-pink-300' },
    panda: { emoji: '🐼', bg: 'from-emerald-100 via-teal-50 to-white', border: 'border-emerald-300' },
    car: { emoji: '🚗', bg: 'from-red-100 via-amber-50 to-white', border: 'border-red-300' },
    cup: { emoji: '☕', bg: 'from-sky-100 via-cyan-50 to-white', border: 'border-sky-300' },
    sun: { emoji: '☀️', bg: 'from-amber-100 via-yellow-50 to-white', border: 'border-amber-300' },
  };
  const badge = FALLBACK_BADGES[artId];
  if (badge) {
    return (
      <div
        className={`relative rounded-[1.5rem] bg-gradient-to-br ${badge.bg} border-[3px] ${badge.border} shadow-md flex items-center justify-center shrink-0 ${className}`}
      >
        <motion.span
          animate={animate ? { y: [-3, 4, -3], scale: [1, 1.08, 1] } : undefined}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="text-6xl drop-shadow-sm"
        >
          {badge.emoji}
        </motion.span>
      </div>
    );
  }

  // Clean fluffy cloud badge for function words ("the", "they", "this") in Phonics Hunt
  return (
    <div
      className={`relative rounded-[1.5rem] bg-gradient-to-br from-indigo-100 via-sky-100 to-white border-[3px] border-indigo-200 shadow-md flex flex-col items-center justify-center ${className}`}
    >
      <motion.span
        animate={animate ? { y: [-3, 3, -3] } : undefined}
        transition={{ duration: 2.0, repeat: Infinity }}
        className="text-4xl mb-0.5"
      >
        ☁️
      </motion.span>
      <span className="text-2xl font-black text-indigo-700 tracking-wide">{artId}</span>
    </div>
  );
};
