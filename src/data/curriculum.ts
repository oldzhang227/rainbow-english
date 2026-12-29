import { WEEK_5 } from './weeks/week5';
import { WEEK_6 } from './weeks/week6';
import type { WeekUnit } from './types';

export const AVAILABLE_WEEKS: WeekUnit[] = [WEEK_5, WEEK_6];

export const ACTIVE_WEEK: WeekUnit = WEEK_5;

export function getWeekByNumber(weekNumber: number): WeekUnit {
  return AVAILABLE_WEEKS.find((w) => w.weekNumber === weekNumber) ?? WEEK_5;
}

export function getInitialBoostIds(): string[] {
  const ids: string[] = [];
  for (const week of AVAILABLE_WEEKS) {
    for (const v of week.vocab) {
      if (v.initialBoost) ids.push(v.id);
    }
    for (const s of week.sentences) {
      if (s.initialBoost) ids.push(s.id);
    }
    if (week.phonics.initialBoost) {
      ids.push(week.phonics.id);
    }
    if (week.extraPhonics) {
      for (const ep of week.extraPhonics) {
        if (ep.initialBoost) ids.push(ep.id);
      }
    }
  }
  return ids;
}
