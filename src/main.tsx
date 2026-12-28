import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import App from './App';

export const APP_VERSION = 'v11';

let swRegistration: ServiceWorkerRegistration | null = null;

// Auto-update offline PWA cleanly on cold start AND whenever returning from iOS background!
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    void updateSW(true);
  },
  onRegisteredSW(_url, registration) {
    if (registration) {
      swRegistration = registration;
      void registration.update();
    }
  },
});

// Check for new deployments whenever the iOS standalone PWA resumes from background
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && swRegistration) {
      void swRegistration.update();
    }
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('focus', () => {
    if (swRegistration) {
      void swRegistration.update();
    }
  });
}

if ('serviceWorker' in navigator) {
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });
}

/**
 * One-tap force refresh for iOS Home Screen Standalone PWA (no browser reload bar):
 * Unregisters old Service Workers, clears cached assets, and reloads fresh from server!
 * Preserves child progress & custom recordings (stored in localStorage / IndexedDB).
 */
export async function forceRefreshApp(): Promise<void> {
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
    if ('caches' in window) {
      const names = await caches.keys();
      await Promise.all(names.map((n) => caches.delete(n)));
    }
  } catch {
    // Ignore cache API errors
  }
  const url = new URL(window.location.href);
  url.searchParams.set('r', String(Date.now()));
  window.location.replace(url.toString());
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
