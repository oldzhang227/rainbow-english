import React from 'react';
import { motion } from 'framer-motion';
import type { ArtId } from '../../data/types';

interface VocabArtProps {
  artId: ArtId;
  className?: string;
  animate?: boolean;
}

const CARD_IMAGE_MAP: Partial<Record<ArtId, string>> = {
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
};

/**
 * High-craft 3D Pixar-style illustrated storybook cards with smooth whole-card motion
 * (zero detached limbs, ultra-crisp Retina artwork, ~25KB WebP offline cached).
 */
export const VocabArt: React.FC<VocabArtProps> = ({ artId, className = 'w-28 h-28', animate = true }) => {
  const imgSrc = CARD_IMAGE_MAP[artId];

  if (imgSrc) {
    const subtleMotion = (() => {
      if (!animate) return undefined;
      switch (artId) {
        case 'jump':
        case 'fly':
          return { y: [0, -5, 0], transition: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' as const } };
        case 'fast':
        case 'run':
          return { x: [-2, 3, -2], transition: { duration: 0.65, repeat: Infinity, ease: 'easeInOut' as const } };
        case 'slow':
          return { x: [-2, 2, -2], transition: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' as const } };
        case 'stop':
          return { scale: [1, 1.04, 1], transition: { duration: 1.2, repeat: Infinity } };
        default:
          return { scale: [1, 1.025, 1], transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' as const } };
      }
    })();

    return (
      <motion.div
        animate={subtleMotion}
        className={`relative rounded-[1.5rem] overflow-hidden shadow-md border-[3px] border-white bg-sky-50 shrink-0 ${className}`}
      >
        <img
          src={imgSrc}
          alt={artId}
          draggable={false}
          className="w-full h-full object-cover pointer-events-none"
        />
        {/* Subtle glossy storybook card sheen */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/25 pointer-events-none" />
      </motion.div>
    );
  }

  const FALLBACK_BADGES: Record<string, { emoji: string; bg: string; border: string; label?: string }> = {
    cat: { emoji: '🐱', bg: 'from-amber-100 via-orange-50 to-white', border: 'border-amber-300' },
    rabbit: { emoji: '🐰', bg: 'from-pink-100 via-rose-50 to-white', border: 'border-pink-300' },
    tall: { emoji: '🦒', bg: 'from-yellow-100 via-lime-50 to-white', border: 'border-yellow-300' },
  };
  const badge = FALLBACK_BADGES[artId];
  if (badge) {
    return (
      <motion.div
        animate={animate ? { y: [-3, 4, -3] } : undefined}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className={`relative rounded-[1.5rem] bg-gradient-to-br ${badge.bg} border-[3px] ${badge.border} shadow-md flex items-center justify-center shrink-0 ${className}`}
      >
        <span className="text-6xl drop-shadow-sm">{badge.emoji}</span>
      </motion.div>
    );
  }

  // Clean fluffy cloud badge for function words ("the", "they", "this") in Phonics Hunt
  return (
    <motion.div
      animate={animate ? { y: [-3, 4, -3] } : undefined}
      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      className={`relative rounded-[1.5rem] bg-gradient-to-br from-indigo-100 via-sky-100 to-white border-[3px] border-indigo-200 shadow-md flex flex-col items-center justify-center ${className}`}
    >
      <span className="text-4xl mb-0.5">☁️</span>
      <span className="text-2xl font-black text-indigo-700 tracking-wide">{artId}</span>
    </motion.div>
  );
};
