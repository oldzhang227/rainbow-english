import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Share, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'happylearn_install_prompt_dismissed_at';

function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isClassicIos = /iPhone|iPad|iPod/i.test(ua);
  // Modern iPadOS reports Macintosh with multi-touch
  const isIpadOs = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  return isClassicIos || isIpadOs;
}

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    nav.standalone === true
  );
}

/**
 * Automatic Cross-Platform "Add to Home Screen" Guide:
 * - On iOS/iPadOS Safari (when not yet installed), automatically shows a friendly floating guide
 *   with Share icon -> "添加到主屏幕".
 * - On Android Chrome / Windows Edge, captures native `beforeinstallprompt` for 1-tap install!
 */
export const IosInstallPrompt: React.FC = () => {
  const [mode, setMode] = useState<'none' | 'ios' | 'native'>('none');
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (isStandaloneMode()) return;

    try {
      const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) ?? '0');
      // Hide for 24h after user manually closes it
      if (dismissedAt && Date.now() - dismissedAt < 24 * 60 * 60 * 1000) {
        return;
      }
    } catch {
      // ignore
    }

    if (isIosDevice()) {
      const timer = setTimeout(() => setMode('ios'), 900);
      return () => clearTimeout(timer);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setMode('native');
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleDismiss = () => {
    setMode('none');
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore
    }
  };

  const handleNativeInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setMode('none');
  };

  return (
    <AnimatePresence>
      {mode !== 'none' && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: 'spring', bounce: 0.35 }}
          className="fixed bottom-4 inset-x-3 z-50 flex justify-center pointer-events-none"
        >
          <div className="pointer-events-auto w-full max-w-md rounded-3xl bg-white/95 backdrop-blur-md border-4 border-blue-400 shadow-2xl p-4 text-slate-800">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-red-500 flex items-center justify-center text-2xl shadow shrink-0">
                  🐾
                </div>
                <div>
                  <div className="font-black text-base text-blue-800">
                    把汪汪特工队保存到桌面
                  </div>
                  <div className="text-xs text-slate-500 font-semibold mt-0.5">
                    全屏像原生 App 一样玩，断网也能离线听英语！
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Close"
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {mode === 'ios' ? (
              <div className="mt-3 rounded-2xl bg-blue-50 border border-blue-200 p-3 text-xs sm:text-sm text-blue-900 font-bold flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="inline-flex items-center gap-1">
                    点击 Safari 的分享按钮 <Share className="w-4 h-4 text-blue-600 inline" />
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>向下滑动选择「添加到主屏幕」，点右上角「添加」即可！</span>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 font-bold text-xs"
                >
                  下次再说
                </button>
                <button
                  type="button"
                  onClick={() => void handleNativeInstall()}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-black text-xs inline-flex items-center gap-1.5 shadow"
                >
                  <Download className="w-4 h-4" />
                  <span>一键安装到桌面</span>
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
