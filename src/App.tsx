import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Play, Shield, Volume2 } from 'lucide-react';
import { ACTIVE_WEEK, getInitialBoostIds } from './data/curriculum';
import type { AppProgress, ParentSettings, StickerDef } from './data/types';
import { createInitialProgress, loadProgress, saveProgress } from './core/storage';
import { recordAttempt, togglePriorityBoost } from './core/masteryEngine';
import { audioEngine } from './core/audioEngine';
import {
  PUP_HEROES,
  RainbowBuddy,
  type BuddyMood,
  type PupHeroId,
} from './components/illustrations/RainbowBuddy';
import {
  CelebrationBurstOverlay,
  type CelebrationBurstData,
} from './components/CelebrationBurstOverlay';
import { PupWorldBackdrop } from './components/illustrations/PupWorldBackdrop';
import { IosInstallPrompt } from './components/IosInstallPrompt';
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
  const [selectedHero, setSelectedHero] = useState<PupHeroId>('chase');
  const [audioReady, setAudioReady] = useState(false);
  const [route, setRoute] = useState<'home' | GameRoute>('home');
  const [showBreakModal, setShowBreakModal] = useState(false);
  const [burst, setBurst] = useState<CelebrationBurstData | null>(null);

  const triggerCelebrate = (headline: string, subline?: string, mood: BuddyMood = 'happy', emoji = '⭐') => {
    const id = Date.now();
    setBurst({ id, headline, subline, mood, emoji });
    setTimeout(() => {
      setBurst((curr) => (curr && curr.id === id ? null : curr));
    }, 1150);
  };

  useEffect(() => {
    saveProgress(progress);
    audioEngine.setVolume(progress.settings.volume);
  }, [progress]);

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
    audioEngine.playSfx('fanfare');
    setAudioReady(true);
    void audioEngine.play('welcome');
  };

  const handleRecordResult = (itemId: string, wasCorrect: boolean) => {
    setProgress((prev) => recordAttempt(prev, itemId, wasCorrect));
  };

  const handleCompleteRound = (stars: number, stepId?: string): StickerDef | null => {
    let newlyUnlocked: StickerDef | null = null;
    setProgress((prev) => {
      const locked = ACTIVE_WEEK.stickers.filter((s) => !prev.unlockedStickers.includes(s.id));
      if (locked.length > 0) {
        newlyUnlocked = locked[0];
      }
      const prevSteps = prev.completedSteps ?? [];
      const nextSteps =
        stepId && !prevSteps.includes(stepId) ? [...prevSteps, stepId] : prevSteps;
      return {
        ...prev,
        stars: prev.stars + stars,
        sessionsCompleted: prev.sessionsCompleted + 1,
        completedSteps: nextSteps,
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
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 text-center relative">
        <PupWorldBackdrop />
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-md rounded-[2.6rem] bg-white/95 backdrop-blur border-4 border-blue-400 shadow-2xl p-7 flex flex-col items-center gap-4"
        >
          <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-300 text-blue-950 font-black text-xs tracking-wider shadow-sm">
            <Shield className="w-4 h-4 fill-blue-900" />
            <span>RESCUE PUP SQUAD · ENGLISH</span>
          </div>

          <RainbowBuddy hero={selectedHero} mood="happy" className="w-44 h-44" />

          {/* Quick hero picker right on splash! */}
          <div className="flex flex-wrap justify-center gap-1.5">
            {PUP_HEROES.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => setSelectedHero(h.id)}
                className={`px-3 py-1 rounded-full text-xs font-black border-2 transition ${
                  selectedHero === h.id
                    ? 'bg-blue-600 text-white border-amber-300 shadow scale-105'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {h.emoji} {h.name}
              </button>
            ))}
          </div>

          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-blue-700 tracking-tight">
              Pup Patrol English
            </h1>
            <p className="text-base font-extrabold text-amber-600 mt-0.5">
              Week 5 · What Can I Do?
            </p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            onClick={() => void handleStartSplash()}
            className="w-full py-5 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-red-500 text-white font-black text-2xl shadow-xl border-4 border-amber-300 flex items-center justify-center gap-3"
          >
            <Play className="w-8 h-8 fill-amber-300 text-amber-300" />
            <span>Let&apos;s Play! 🐾</span>
          </motion.button>

          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400">
            <Volume2 className="w-4 h-4" />
            <span>Sound ON · iPad, iPhone &amp; PC</span>
          </div>
        </motion.div>

        <IosInstallPrompt />
      </div>
    );
  }

  return (
    <>
      {route !== 'parent' && <PupWorldBackdrop />}

      {route === 'home' && (
        <HomeIsland
          week={ACTIVE_WEEK}
          progress={progress}
          selectedHero={selectedHero}
          onSelectHero={setSelectedHero}
          onNavigate={(next) => setRoute(next)}
        />
      )}

      {route === 'whack' && (
        <WhackGame
          week={ACTIVE_WEEK}
          mastery={progress.mastery}
          settings={progress.settings}
          onCelebrate={triggerCelebrate}
          onRecordResult={handleRecordResult}
          onCompleteRound={(s) => handleCompleteRound(s, 'w5-step-1-whack')}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'curtain' && (
        <MagicCurtainGame
          week={ACTIVE_WEEK}
          mastery={progress.mastery}
          highWinRateMode={progress.settings.highWinRateMode}
          onCelebrate={triggerCelebrate}
          onRecordResult={handleRecordResult}
          onCompleteRound={(s) => handleCompleteRound(s, 'w5-step-3-curtain')}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'parade' && (
        <ContrastActionGame
          hero={selectedHero}
          onCelebrate={triggerCelebrate}
          onRecordResult={handleRecordResult}
          onCompleteRound={(s) => handleCompleteRound(s, 'w5-step-2-parade')}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'phonics' && (
        <PhonicsHuntGame
          phonics={ACTIVE_WEEK.phonics}
          settings={progress.settings}
          onCelebrate={triggerCelebrate}
          onRecordResult={handleRecordResult}
          onCompleteRound={(s) => handleCompleteRound(s, 'w5-step-4-phonics')}
          onBack={() => setRoute('home')}
        />
      )}

      {route === 'sentence' && (
        <SentenceStageGame
          week={ACTIVE_WEEK}
          settings={progress.settings}
          hero={selectedHero}
          onSelectHero={setSelectedHero}
          onCelebrate={triggerCelebrate}
          onRecordResult={handleRecordResult}
          onCompleteRound={(s) => handleCompleteRound(s, 'w5-step-5-sentence')}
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

      {/* Global Full-Screen Exaggerated Celebration Overlay */}
      <CelebrationBurstOverlay burst={burst} hero={selectedHero} />

      {/* Automatic iOS Safari / Android / Windows Add-to-Home-Screen prompt */}
      {route === 'home' && <IosInstallPrompt />}

      {/* Gentle Eye-Care Break Modal */}
      {showBreakModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-[2rem] bg-gradient-to-b from-indigo-50 to-white border-4 border-indigo-200 p-6 text-center flex flex-col items-center gap-4 shadow-2xl">
            <Moon className="w-14 h-14 text-indigo-500 fill-amber-300" />
            <h2 className="text-2xl font-black text-indigo-800">Time for a Pup Nap!</h2>
            <p className="text-sm font-bold text-slate-500">
              Pawsome job playing today! Look far away and stretch your paws!
            </p>
            <button
              type="button"
              onClick={() => setShowBreakModal(false)}
              className="w-full py-3.5 rounded-2xl bg-indigo-500 text-white font-black text-lg"
            >
              OK! Continue Mission
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default App;
