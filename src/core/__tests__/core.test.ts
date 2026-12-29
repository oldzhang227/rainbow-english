import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACTIVE_WEEK, AVAILABLE_WEEKS, getInitialBoostIds, getWeekByNumber } from '../../data/curriculum';
import { AUDIO_MANIFEST } from '../../data/audioManifest';
import {
  computePriorityWeight,
  getItemMastery,
  pickWeightedItems,
  recordAttempt,
  togglePriorityBoost,
} from '../masteryEngine';
import { createInitialProgress, exportProgressJson, parseProgressBackup } from '../storage';
import { matchesKeywords } from '../voiceInputEngine';

const ROOT_DIR = path.resolve(__dirname, '../../..');

describe('Multi-Chapter Curriculum, Audio & Art Asset Integrity (Weeks 5 & 6)', () => {
  it('registers both Week 5 and Week 6 and verifies every audio key exists in AUDIO_MANIFEST & on disk', () => {
    expect(AVAILABLE_WEEKS.map((w) => w.weekNumber)).toEqual([5, 6]);
    expect(getWeekByNumber(6).titleEn).toBe('Animals Far Away');

    const missingKeys: string[] = [];
    const missingFiles: string[] = [];

    const check = (key?: string) => {
      if (!key) return;
      const meta = AUDIO_MANIFEST[key];
      if (!meta) {
        missingKeys.push(key);
        return;
      }
      const rel = meta.url.replace(/^\.\//, '');
      const abs = path.join(ROOT_DIR, 'public', rel);
      if (!fs.existsSync(abs) || fs.statSync(abs).size < 1000) {
        missingFiles.push(rel);
      }
    };

    for (const week of AVAILABLE_WEEKS) {
      for (const v of week.vocab) {
        check(v.audioKey);
        check(v.slowAudioKey);
        check(v.showPromptKey);
        check(v.yesConfirmKey);
      }
      for (const s of week.sentences) {
        check(s.questionAudioKey);
        check(s.answerAudioKey);
      }
      const phonicsList = [week.phonics, ...(week.extraPhonics ?? [])];
      for (const p of phonicsList) {
        check(p.bigAudioKey);
        check(p.smallAudioKey);
        check(p.findBigKey);
        check(p.findSmallKey);
        check(p.phonemeAudioKey);
        check(p.phonemePureKey);
        check(p.askAudioKey);
        check(p.yesAudioKey);
        check(p.noAudioKey);
        for (const ex of p.examples) {
          check(ex.audioKey);
        }
      }
      for (const rp of week.rhythmPairs) {
        check(rp.chantAudioKey);
      }
      for (const st of week.stickers) {
        check(st.audioKey);
      }
    }

    expect(missingKeys).toEqual([]);
    expect(missingFiles).toEqual([]);
  });

  it('verifies all Week 5 and Week 6 animated WebP cards exist on disk', () => {
    const requiredCards = [
      'card_kick.webp',
      'card_play.webp',
      'card_carry.webp',
      'card_fly.webp',
      'card_fast.webp',
      'card_slow.webp',
      'card_tree.webp',
      'card_jump.webp',
      'card_run.webp',
      'card_walk.webp',
      'card_dog.webp',
      'card_cat.webp',
      'card_penguin.webp',
      'card_horse.webp',
      'card_bull.webp',
      'card_climb.webp',
      'card_sleep.webp',
    ];
    for (const file of requiredCards) {
      const abs = path.join(ROOT_DIR, 'public', 'art', file);
      expect(fs.existsSync(abs), `Missing animated art asset: ${file}`).toBe(true);
      expect(fs.statSync(abs).size).toBeGreaterThan(5000);
    }
  });

  it('includes true phonics examples and distractors for Week 5 (T/t) and Week 6 (C/c & P/p)', () => {
    const w5 = getWeekByNumber(5);
    expect(w5.phonics.examples.filter((e) => e.matchesSound).length).toBeGreaterThanOrEqual(5);
    expect(w5.phonics.examples.filter((e) => !e.matchesSound).length).toBeGreaterThanOrEqual(3);

    const w6 = getWeekByNumber(6);
    expect(w6.phonics.upper).toBe('C');
    expect(w6.extraPhonics?.length).toBe(1);
    expect(w6.extraPhonics?.[0].upper).toBe('P');
    for (const ph of [w6.phonics, ...(w6.extraPhonics ?? [])]) {
      expect(ph.examples.filter((e) => e.matchesSound).length).toBeGreaterThanOrEqual(4);
      expect(ph.examples.filter((e) => !e.matchesSound).length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('Mastery & Mingze Priority Boost Engine', () => {
  it('pre-boosts Mingze Week 5 & Week 6 priority items', () => {
    const boosts = getInitialBoostIds();
    expect(boosts).toContain('w5-play');
    expect(boosts).toContain('w5-carry');
    expect(boosts).toContain('phonics-t');
    expect(boosts).toContain('w6-penguin');
    expect(boosts).toContain('w6-climb');
    expect(boosts).toContain('phonics-c');
    expect(boosts).toContain('phonics-p');

    const progress = createInitialProgress(boosts);
    const playWeight = computePriorityWeight(getItemMastery(progress.mastery, 'w5-play'));
    const kickWeight = computePriorityWeight(getItemMastery(progress.mastery, 'w5-kick'));
    expect(playWeight).toBeGreaterThan(kickWeight);
  });

  it('updates streaks, stars, and toggles priority boost cleanly', () => {
    let progress = createInitialProgress(getInitialBoostIds());
    progress = recordAttempt(progress, 'w5-play', true);
    expect(progress.stars).toBe(1);
    expect(progress.mastery['w5-play'].streak).toBe(1);

    progress = togglePriorityBoost(progress, 'w5-kick');
    expect(progress.mastery['w5-kick'].priorityBoost).toBe(true);

    const picked = pickWeightedItems(ACTIVE_WEEK.vocab, progress.mastery, 5, () => 0.1);
    expect(picked.length).toBe(5);
    expect(new Set(picked.map((x) => x.id)).size).toBe(5);
  });
});

describe('Offline Backup & Keyword Matching', () => {
  it('round-trips progress JSON export and import', () => {
    const initial = recordAttempt(createInitialProgress(getInitialBoostIds()), 'w6-penguin', true);
    const raw = exportProgressJson(initial);
    const restored = parseProgressBackup(raw);
    expect(restored).not.toBeNull();
    expect(restored?.stars).toBe(1);
    expect(restored?.mastery['w6-penguin'].correct).toBe(1);
  });

  it('matches spoken English keywords leniently for toddlers', () => {
    expect(matchesKeywords('I can kick the ball!', ['kick', 'ball'])).toBe(true);
    expect(matchesKeywords("No I can't fly", ['fly', "can't"])).toBe(true);
    expect(matchesKeywords('That is a penguin!', ['penguin', 'that is a penguin'])).toBe(true);
    expect(matchesKeywords('hello world', ['carry'])).toBe(false);
  });
});
