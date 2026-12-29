export const APP_VERSION = 'v12';

let swRegistration: ServiceWorkerRegistration | null = null;

export function setSwRegistration(reg: ServiceWorkerRegistration | null): void {
  swRegistration = reg;
}

export function checkForAppUpdate(): void {
  if (swRegistration) {
    void swRegistration.update();
  }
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
