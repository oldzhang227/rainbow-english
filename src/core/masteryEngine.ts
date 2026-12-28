import type { AppProgress, ItemMastery } from '../data/types';

export function getItemMastery(mastery: Record<string, ItemMastery>, id: string): ItemMastery {
  return (
    mastery[id] ?? {
      id,
      exposures: 0,
      correct: 0,
      streak: 0,
      lastPracticedAt: 0,
      priorityBoost: false,
    }
  );
}

/**
 * Computes how strongly an item should be prioritized for Mingze's next round.
 * Higher score = shown more frequently (weak/boosted items & stale items).
 */
export function computePriorityWeight(m: ItemMastery, now = Date.now()): number {
  let weight = 10;
  if (m.priorityBoost) weight += 16;
  if (m.exposures === 0) weight += 8;
  // Reward mastery gently so mastered items still appear for confidence ("熟词带新词")
  weight -= Math.min(8, m.streak * 2);

  // Recency decay: items untouched for > 24h regain review priority
  if (m.lastPracticedAt > 0) {
    const hoursAgo = (now - m.lastPracticedAt) / (1000 * 60 * 60);
    if (hoursAgo > 24) weight += 6;
    else if (hoursAgo < 0.05) weight -= 3; // Slight cool-down right after practicing
  }
  return Math.max(2, weight);
}

export function recordAttempt(
  progress: AppProgress,
  itemId: string,
  wasCorrect: boolean,
  now = Date.now(),
): AppProgress {
  const prev = getItemMastery(progress.mastery, itemId);
  const nextStreak = wasCorrect ? prev.streak + 1 : 0;
  const nextMastery: ItemMastery = {
    ...prev,
    exposures: prev.exposures + 1,
    correct: prev.correct + (wasCorrect ? 1 : 0),
    streak: nextStreak,
    lastPracticedAt: now,
    // Keep priorityBoost until parent turns it off OR child hits a strong 5-streak
    priorityBoost: prev.priorityBoost && nextStreak < 5,
  };

  return {
    ...progress,
    stars: progress.stars + (wasCorrect ? 1 : 0),
    mastery: {
      ...progress.mastery,
      [itemId]: nextMastery,
    },
    updatedAt: now,
  };
}

export function togglePriorityBoost(progress: AppProgress, itemId: string): AppProgress {
  const prev = getItemMastery(progress.mastery, itemId);
  return {
    ...progress,
    mastery: {
      ...progress.mastery,
      [itemId]: {
        ...prev,
        priorityBoost: !prev.priorityBoost,
      },
    },
    updatedAt: Date.now(),
  };
}

/**
 * Picks `count` unique items weighted by mastery priority (weak/boosted items surface first,
 * while always preserving variety and familiar confidence-builders).
 */
export function pickWeightedItems<T extends { id: string }>(
  items: T[],
  masteryMap: Record<string, ItemMastery>,
  count: number,
  rng: () => number = Math.random,
): T[] {
  const pool = items.map((item) => ({
    item,
    weight: computePriorityWeight(getItemMastery(masteryMap, item.id)),
  }));

  const selected: T[] = [];
  const targetCount = Math.min(count, pool.length);

  while (selected.length < targetCount && pool.length > 0) {
    const totalWeight = pool.reduce((sum, entry) => sum + entry.weight, 0);
    let cursor = rng() * totalWeight;
    let chosenIdx = 0;
    for (let i = 0; i < pool.length; i++) {
      cursor -= pool[i].weight;
      if (cursor <= 0) {
        chosenIdx = i;
        break;
      }
    }
    selected.push(pool[chosenIdx].item);
    pool.splice(chosenIdx, 1);
  }
  return selected;
}

export function getMasteryLevel(m: ItemMastery): 'new' | 'boost' | 'learning' | 'mastered' {
  if (m.priorityBoost) return 'boost';
  if (m.exposures === 0) return 'new';
  if (m.streak >= 3 && m.correct / Math.max(1, m.exposures) >= 0.75) return 'mastered';
  return 'learning';
}
