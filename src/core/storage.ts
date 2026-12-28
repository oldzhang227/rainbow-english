import type { AppProgress, ParentSettings } from '../data/types';

const PROGRESS_KEY = 'happylearn_progress_v1';
const DB_NAME = 'happylearn_media_db';
const DB_VERSION = 1;
const AUDIO_STORE = 'custom_audio';

export const DEFAULT_SETTINGS: ParentSettings = {
  sessionLimitMinutes: 8,
  enableVoiceEcho: true,
  enableKeywordAsr: false,
  highWinRateMode: true,
  volume: 1.0,
};

export function createInitialProgress(initialBoostIds: string[]): AppProgress {
  const mastery: AppProgress['mastery'] = {};
  for (const id of initialBoostIds) {
    mastery[id] = {
      id,
      exposures: 0,
      correct: 0,
      streak: 0,
      lastPracticedAt: 0,
      priorityBoost: true,
    };
  }
  return {
    childName: 'Mingze',
    stars: 0,
    sessionsCompleted: 0,
    completedSteps: [],
    unlockedStickers: ['sticker-tree'],
    stickerPlacements: {
      'sticker-tree': { x: 18, y: 58 },
    },
    mastery,
    settings: { ...DEFAULT_SETTINGS },
    customWords: [],
    updatedAt: Date.now(),
  };
}

export function loadProgress(initialBoostIds: string[]): AppProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) {
      const fresh = createInitialProgress(initialBoostIds);
      saveProgress(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<AppProgress>;
    const base = createInitialProgress(initialBoostIds);
    return {
      ...base,
      ...parsed,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
      mastery: {
        ...base.mastery,
        ...(parsed.mastery ?? {}),
      },
      completedSteps: parsed.completedSteps ?? [],
      unlockedStickers: parsed.unlockedStickers ?? base.unlockedStickers,
      stickerPlacements: parsed.stickerPlacements ?? base.stickerPlacements,
      customWords: parsed.customWords ?? [],
    };
  } catch {
    return createInitialProgress(initialBoostIds);
  }
}

export function saveProgress(progress: AppProgress): void {
  try {
    const next = { ...progress, updatedAt: Date.now() };
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in private browsing modes
  }
}

export function exportProgressJson(progress: AppProgress): string {
  return JSON.stringify(
    {
      format: 'happylearn-backup-v1',
      exportedAt: new Date().toISOString(),
      progress,
    },
    null,
    2,
  );
}

export function parseProgressBackup(raw: string): AppProgress | null {
  try {
    const obj = JSON.parse(raw) as { format?: string; progress?: AppProgress };
    if (obj.format !== 'happylearn-backup-v1' || !obj.progress) {
      return null;
    }
    return {
      ...obj.progress,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(obj.progress.settings ?? {}),
      },
      updatedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(AUDIO_STORE)) {
        db.createObjectStore(AUDIO_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function saveCustomAudio(key: string, blob: Blob): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE, 'readwrite');
    tx.objectStore(AUDIO_STORE).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getCustomAudio(key: string): Promise<Blob | null> {
  try {
    const db = await openMediaDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE, 'readonly');
      const req = tx.objectStore(AUDIO_STORE).get(key);
      req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteCustomAudio(key: string): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE, 'readwrite');
    tx.objectStore(AUDIO_STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listCustomAudioKeys(): Promise<string[]> {
  try {
    const db = await openMediaDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE, 'readonly');
      const req = tx.objectStore(AUDIO_STORE).getAllKeys();
      req.onsuccess = () => resolve((req.result as string[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}
