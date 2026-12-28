import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock, Volume2 } from 'lucide-react';
import type { StickerDef } from '../data/types';
import { audioEngine } from '../core/audioEngine';
import { VocabArt } from '../components/illustrations/VocabArt';

interface StickerAlbumProps {
  stickers: StickerDef[];
  unlockedIds: string[];
  totalStars: number;
  onBack: () => void;
}

export const StickerAlbum: React.FC<StickerAlbumProps> = ({
  stickers,
  unlockedIds,
  totalStars,
  onBack,
}) => {
  return (
    <div className="min-h-[100dvh] flex flex-col pb-10">
      <header className="w-full max-w-4xl mx-auto flex items-center justify-between px-4 pt-4 pb-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={onBack}
          className="w-13 h-13 rounded-2xl bg-white shadow-md border-2 border-amber-200 flex items-center justify-center text-amber-600"
        >
          <ArrowLeft className="w-7 h-7 stroke-[2.8]" />
        </motion.button>

        <h1 className="text-2xl sm:text-3xl font-black text-amber-700">🌈 Sticker Album</h1>

        <div className="px-4 py-2 rounded-full bg-amber-100 border-2 border-amber-300 font-black text-amber-800">
          ⭐ {totalStars}
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 flex flex-col gap-5">
        <p className="text-center text-base font-extrabold text-amber-700/80">
          Tap any sticker to hear it speak! ({unlockedIds.length}/{stickers.length})
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stickers.map((st) => {
            const unlocked = unlockedIds.includes(st.id);
            return (
              <motion.button
                key={st.id}
                type="button"
                whileTap={unlocked ? { scale: 0.92, rotate: -3 } : undefined}
                onClick={() => {
                  if (unlocked) {
                    audioEngine.playSfx('pop');
                    void audioEngine.play(st.audioKey);
                  }
                }}
                className={`rounded-[2rem] p-4 border-4 flex flex-col items-center justify-center gap-2 min-h-[180px] transition ${
                  unlocked
                    ? 'card-tactile bg-white border-amber-200'
                    : 'bg-white/50 border-dashed border-slate-300 opacity-70'
                }`}
              >
                {unlocked ? (
                  <>
                    <VocabArt artId={st.artId} className="w-26 h-26" />
                    <div className="flex items-center gap-1.5 text-lg font-black text-slate-700">
                      <Volume2 className="w-4 h-4 text-sky-500" />
                      <span>{st.title}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-20 h-20 rounded-full bg-slate-200/80 flex items-center justify-center text-slate-400">
                      <Lock className="w-9 h-9" />
                    </div>
                    <span className="text-sm font-extrabold text-slate-400">Play to unlock!</span>
                  </>
                )}
              </motion.button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
