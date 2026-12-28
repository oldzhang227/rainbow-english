import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { Home, RotateCcw, Sparkles } from 'lucide-react';
import type { StickerDef } from '../data/types';
import { VocabArt } from './illustrations/VocabArt';
import { audioEngine } from '../core/audioEngine';

interface RoundCompleteModalProps {
  starsEarned: number;
  newSticker?: StickerDef | null;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export const RoundCompleteModal: React.FC<RoundCompleteModalProps> = ({
  starsEarned,
  newSticker,
  onPlayAgain,
  onGoHome,
}) => {
  useEffect(() => {
    audioEngine.playSfx('cheer');
    if (newSticker) {
      void audioEngine.play('new_sticker');
    } else {
      void audioEngine.playRandomCheer();
    }
    try {
      confetti({
        particleCount: 80,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#A66CFF'],
      });
    } catch {
      // Ignore confetti error in headless environments
    }
  }, [newSticker]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.75, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', bounce: 0.45 }}
        className="w-full max-w-md rounded-[2rem] bg-gradient-to-b from-amber-50 to-white border-4 border-amber-300 shadow-2xl p-6 text-center flex flex-col items-center gap-4"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-200/80 text-amber-900 font-black text-lg">
          <Sparkles className="w-5 h-5" />
          <span>+{starsEarned} Stars!</span>
        </div>

        <h2 className="text-3xl font-black text-amber-600">Woohoo! Super Star!</h2>

        {newSticker && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => void audioEngine.play(newSticker.audioKey)}
            className="flex flex-col items-center gap-2 p-4 rounded-3xl bg-white border-4 border-dashed border-amber-300 shadow-inner"
          >
            <span className="text-xs font-extrabold uppercase tracking-wider text-rose-500">
              New Sticker Unlocked!
            </span>
            <VocabArt artId={newSticker.artId} className="w-28 h-28" />
            <span className="text-xl font-black text-slate-700">{newSticker.title}</span>
          </motion.button>
        )}

        <div className="flex items-center justify-center gap-4 w-full pt-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            onClick={onGoHome}
            className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-slate-100 border-2 border-slate-200 text-slate-700 font-extrabold text-lg"
          >
            <Home className="w-6 h-6" />
            <span>Map</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            onClick={onPlayAgain}
            className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-extrabold text-lg shadow-lg"
          >
            <RotateCcw className="w-6 h-6" />
            <span>Play Again</span>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};
