import React from 'react';
import { ArrowLeft, Star, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface GameHeaderProps {
  title: string;
  current: number;
  total: number;
  onBack: () => void;
  onReplayAudio?: () => void;
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  title,
  current,
  total,
  onBack,
  onReplayAudio,
}) => {
  return (
    <header className="w-full max-w-3xl mx-auto flex items-center justify-between gap-3 px-4 pt-3 pb-2">
      <motion.button
        type="button"
        whileTap={{ scale: 0.9 }}
        onClick={onBack}
        aria-label="Back"
        className="w-13 h-13 rounded-2xl bg-white/95 shadow-md border-2 border-amber-200 flex items-center justify-center text-amber-600"
      >
        <ArrowLeft className="w-7 h-7 stroke-[2.8]" />
      </motion.button>

      <div className="flex-1 flex flex-col items-center gap-1.5">
        <div className="text-sm sm:text-base font-extrabold text-amber-800 tracking-wide uppercase">
          {title}
        </div>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: total }).map((_, idx) => {
            const filled = idx < current;
            return (
              <motion.div
                key={idx}
                animate={filled ? { scale: [1, 1.35, 1] } : { scale: 1 }}
                transition={{ duration: 0.35 }}
              >
                <Star
                  className={`w-6 h-6 sm:w-7 sm:h-7 transition-colors ${
                    filled ? 'text-amber-400 fill-amber-400 drop-shadow-sm' : 'text-amber-200 fill-white'
                  }`}
                />
              </motion.div>
            );
          })}
        </div>
      </div>

      {onReplayAudio ? (
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={onReplayAudio}
          aria-label="Listen again"
          className="w-13 h-13 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-500 shadow-md border-2 border-white flex items-center justify-center text-white"
        >
          <Volume2 className="w-7 h-7 stroke-[2.6]" />
        </motion.button>
      ) : (
        <div className="w-13" />
      )}
    </header>
  );
};
