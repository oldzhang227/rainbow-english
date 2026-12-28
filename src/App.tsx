import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Play, Volume2 } from 'lucide-react';
import { ACTIVE_WEEK, getInitialBoostIds } from './data/curriculum';
import type { AppProgress, ParentSettings, StickerDef } from './data/types';
import { createInitialProgress, loadProgress, saveProgress } from './core/storage';
import { recordAttempt, togglePriorityBoost } from './core/masteryEngine';
import { audioEngine } from './core/audioEngine';
import { RainbowBuddy } from './components/illustrations/RainbowBuddy';
import { HomeIsland, type GameRoute } from './pages/HomeIsland';
import { StickerAlbum } from './pages/StickerAlbum';
import { ParentDashboard } from './pages/ParentDashboard';
import { WhackGame } from './games/WhackGame';
import { MagicCurtainGame } from './games/MagicCurtainGame';
import { ContrastActionGame } from './games/ContrastActionGame';
import { PhonicsHuntGame } from './games/PhonicsHuntGame';
import { SentenceStageGame } from './games/SentenceStageGame';

export const App: React.FC = () => {
  const initialBoostIds = getInitialBoostIds();
  const [progress, setProgress] = useState<AppProgress>(() => loadProgress(initialBoostIds));
  const [audioReady, setAudioReady] = useState(false);
  const [route, setRoute] = useState<'home' | GameRoute>('home');
  const [showBreakModal, setShowBreakModal] = useState(false);

  // Persist progress & sync volume
  useEffect(() => {
    saveProgress(progress);
    audioEngine.setVolume(progress.settings.volume);
  }, [progress]);

  // Gentle eye-care break timer
  useEffect(() => {
    if (!audioReady || progress.settings.sessionLimitMinutes <= 0) return;
    const ms = progress.settings.sessionLimitMinutes * 60 * 1000;
    const timer = setTimeout(() => {
      setShowBreakModal(true);
    }, ms);
    return () => clearTimeout(timer);
  }, [audioReady, progress.settings.sessionLimitMinutes]);

  const handleStartSplash = async () => {
    await audioEngine.unlock();
    audioEngine.playSfx('cheer');
    setAudioReady(true);
    void audioEngine.play('welcome');
  };

  const handleRecordResult = (itemId: string, wasCorrect: boolean) => {
    setProgress((prev) => recordAttempt(prev, itemId, wasCorrect));
  };

  const handleCompleteRound = (stars: number): StickerDef | null => {
    let newlyUnlocked: StickerDef | null = null;
    setProgress((prev) => {
      const locked = ACTIVE_WEEK.stickers.filter((s) => !prev.unlockedStickers.includes(s.id));
      if (locked.length > 0) {
        newlyUnlocked = locked[0];
      }
      return {
        ...prev,
        stars: prev.stars + stars,
        sessionsCompleted: prev.sessionsCompleted + 1,
        unlockedStickers: newlyUnlocked
          ? [...prev.unlockedStickers, newlyUnlocked.id]
          : prev.unlockedStickers,
        updatedAt: Date.now(),
      };
    });
    return newlyUnlocked;
  };

  const handleToggleBoost = (itemId: string) => {
    setProgress((prev) => togglePriorityBoost(prev, itemId));
  };

  const handleUpdateSettings = (patch: Partial<ParentSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
      updatedAt: Date.now(),
    }));
  };

  const handleResetProgress = () => {
    const fresh = createInitialProgress(initialBoostIds);
    setProgress(fresh);
  };

  // First-tap Audio Unlock Splash (essential for iOS Safari / Standalone PWA!)
  if (!audioReady) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-md rounded-[2.6rem] bg-white/95 border-4 border-amber-300 shadow-2xl p-8 flex flex-col items-center gap-5"
        >
          <RainbowBuddy mood="happy" className="w-44 h-44" />

          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-orange-500 tracking-tight">
              Rainbow English
            </h1>
            <p className="text-lg font-extrabold text-amber-700/80 mt-1">
              Week 5 · What Can I Do?
            </p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            onClick={() => void handleStartSplash()}
            className="w-full py-5 rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-white font-black text-2xl shadow-xl border-4 border-white flex items-center justify-center gap-3"
          >
            <Play className="w-8 h-8 fill-white" />
            <span>Let&apos;s Play!</span>
          </motion.button>

          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400">
            <Volume2 className="w-4 h-4" />
            <span>Sound ON · Ready for iPad, iPhone &amp; PC</span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      {route === 'home' && (
        <HomeIsland
          week={ACTIVE_WEEK}
          progress={progress}
          onNavigate={(next) => setRoute(next)}
        />
      )}

      {route === 'whack' && (
        <WhackGame
          week={ACTIVE_WEEK}
          mastery={progress.mastery}
          settings={progress.settings}
          onRecordResult={handleRecordResult}
          onCompleteRound={handleCompleteRound}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'curtain' && (
        <MagicCurtainGame
          week={ACTIVE_WEEK}
          mastery={progress.mastery}
          highWinRateMode={progress.settings.highWinRateMode}
          onRecordResult={handleRecordResult}
          onCompleteRound={handleCompleteRound}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'parade' && (
        <ContrastActionGame
          onRecordResult={handleRecordResult}
          onCompleteRound={handleCompleteRound}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'phonics' && (
        <PhonicsHuntGame
          phonics={ACTIVE_WEEK.phonics}
          settings={progress.settings}
          onRecordResult={handleRecordResult}
          onCompleteRound={handleCompleteRound}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'sentence' && (
        <SentenceStageGame
          week={ACTIVE_WEEK}
          settings={progress.settings}
          onRecordResult={handleRecordResult}
          onCompleteRound={handleCompleteRound}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'stickers' && (
        <StickerAlbum
          stickers={ACTIVE_WEEK.stickers}
          unlockedIds={progress.unlockedStickers}
          totalStars={progress.stars}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'parent' && (
        <ParentDashboard
          week={ACTIVE_WEEK}
          progress={progress}
          onToggleBoost={handleToggleBoost}
          onUpdateSettings={handleUpdateSettings}
          onImportProgress={(imported) => setProgress(imported)}
          onResetProgress={handleResetProgress}
          onBack={() => setRoute('home')}
        />
      )}

      {/* Gentle Eye-Care Break Modal */}
      {showBreakModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-[2rem] bg-gradient-to-b from-indigo-50 to-white border-4 border-indigo-200 p-6 text-center flex flex-col items-center gap-4 shadow-2xl">
            <Moon className="w-14 h-14 text-indigo-500 fill-amber-300" />
            <h2 className="text-2xl font-black text-indigo-800">Time for a Little Rest!</h2>
            <p className="text-sm font-bold text-slate-500">
              Great job playing today! Look far away and stretch your arms!
            </p>
            <button
              type="button"
              onClick={() => setShowBreakModal(false)}
              className="w-full py-3.5 rounded-2xl bg-indigo-500 text-white font-black text-lg"
            >
              OK! Continue Playing
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default App;
