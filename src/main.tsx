import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import App from './App';
import { checkForAppUpdate, setSwRegistration } from './core/pwaUpdate';

// Auto-update offline PWA cleanly on cold start AND whenever returning from iOS background!
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    void updateSW(true);
  },
  onRegisteredSW(_url, registration) {
    if (registration) {
      setSwRegistration(registration);
      checkForAppUpdate();
    }
  },
});

// Check for new deployments whenever the iOS standalone PWA resumes from background
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkForAppUpdate();
    }
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('focus', () => {
    checkForAppUpdate();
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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
