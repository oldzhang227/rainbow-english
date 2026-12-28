import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RainbowBuddy, type BuddyMood, type PupHeroId } from './illustrations/RainbowBuddy';

export interface CelebrationBurstData {
  id: number;
  headline: string;
  subline?: string;
  mood?: BuddyMood;
  emoji?: string;
}

interface CelebrationBurstOverlayProps {
  burst: CelebrationBurstData | null;
  hero: PupHeroId;
}

/**
 * Full-screen exaggerated cartoon celebration overlay triggered whenever the child
 * answers correctly or speaks out loud!
 * Shows spinning golden sunburst rays, giant leaping hero animation, flying stars,
 * and a bold comic impact stamp — auto-clears cleanly so gameplay stays snappy!
 */
export const CelebrationBurstOverlay: React.FC<CelebrationBurstOverlayProps> = ({
  burst,
  hero,
}) => {
  return (
    <AnimatePresence>
      {burst && (
        <motion.div
          key={burst.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden"
        >
          {/* Soft warm glow backdrop */}
          <div className="absolute inset-0 bg-amber-300/20 backdrop-blur-[1px]" />

          {/* Spinning golden cartoon sunburst rays! */}
          <motion.div
            initial={{ scale: 0.3, rotate: 0, opacity: 0 }}
            animate={{ scale: 1.35, rotate: 90, opacity: 0.55 }}
            exit={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="absolute w-[420px] h-[420px] sm:w-[540px] sm:h-[540px]"
          >
            <svg viewBox="0 0 200 200" className="w-full h-full">
              {Array.from({ length: 12 }).map((_, i) => (
                <polygon
                  key={i}
                  points="100,100 90,6 110,6"
                  fill={i % 2 === 0 ? '#FACC15' : '#FB923C'}
                  transform={`rotate(${i * 30} 100 100)`}
                />
              ))}
            </svg>
          </motion.div>

          {/* Flying star & paw burst ring */}
          {['⭐', '🌟', '🐾', '🎉', '✨', '💥'].map((icon, idx) => {
            const angle = (idx / 6) * Math.PI * 2;
            const tx = Math.cos(angle) * 145;
            const ty = Math.sin(angle) * 125;
            return (
              <motion.span
                key={idx}
                initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                animate={{ x: tx, y: ty, scale: 1.45, opacity: 0 }}
                transition={{ duration: 0.95, ease: 'easeOut' }}
                className="absolute text-4xl sm:text-5xl drop-shadow"
              >
                {icon}
              </motion.span>
            );
          })}

          {/* Center Hero + Giant Comic Stamp */}
          <motion.div
            initial={{ scale: 0.4, y: 40, rotate: -10 }}
            animate={{ scale: 1.05, y: 0, rotate: 0 }}
            exit={{ scale: 0.75, y: -30, opacity: 0 }}
            transition={{ type: 'spring', bounce: 0.55 }}
            className="relative z-10 flex flex-col items-center gap-2"
          >
            <RainbowBuddy
              hero={hero}
              mood={burst.mood ?? 'happy'}
              className="w-44 h-44 sm:w-52 sm:h-52"
            />
            <motion.div
              initial={{ scale: 0.5 }}
              animate={{ scale: [1.22, 1] }}
              className="px-7 py-2.5 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 border-4 border-white shadow-2xl text-white font-black text-2xl sm:text-3xl tracking-wide drop-shadow"
            >
              {burst.emoji ? `${burst.emoji} ` : ''}
              {burst.headline}
            </motion.div>
            {burst.subline && (
              <div className="px-4 py-1 rounded-full bg-white/95 border-2 border-amber-300 text-orange-700 font-black text-base sm:text-lg shadow">
                {burst.subline}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
