import { describe, expect, it } from 'vitest';
import { ACTIVE_WEEK, getInitialBoostIds } from '../../data/curriculum';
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

describe('Week 5 Curriculum & Audio Integrity', () => {
  it('ensures every vocab, sentence, phonics, rhythmPair, and sticker audio key exists in AUDIO_MANIFEST', () => {
    const missing: string[] = [];
    const check = (key?: string) => {
      if (key && !AUDIO_MANIFEST[key]) missing.push(key);
    };

    for (const v of ACTIVE_WEEK.vocab) {
      check(v.audioKey);
      check(v.slowAudioKey);
      check(v.showPromptKey);
      check(v.yesConfirmKey);
    }
    for (const s of ACTIVE_WEEK.sentences) {
      check(s.questionAudioKey);
      check(s.answerAudioKey);
    }
    const p = ACTIVE_WEEK.phonics;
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
    for (const rp of ACTIVE_WEEK.rhythmPairs) {
      check(rp.chantAudioKey);
    }
    for (const st of ACTIVE_WEEK.stickers) {
      check(st.audioKey);
    }

    expect(missing).toEqual([]);
  });

  it('includes both true /t/ examples and th-distractors in Week 5 phonics hunt', () => {
    const matches = ACTIVE_WEEK.phonics.examples.filter((e) => e.matchesSound);
    const nonMatches = ACTIVE_WEEK.phonics.examples.filter((e) => !e.matchesSound);
    expect(matches.length).toBeGreaterThanOrEqual(5);
    expect(nonMatches.length).toBeGreaterThanOrEqual(3);
  });
});

describe('Mastery & Mingze Priority Boost Engine', () => {
  it('pre-boosts Mingze Week 5 priority items (play, carry, phonics-t)', () => {
    const boosts = getInitialBoostIds();
    expect(boosts).toContain('w5-play');
    expect(boosts).toContain('w5-carry');
    expect(boosts).toContain('phonics-t');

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
    const initial = recordAttempt(createInitialProgress(getInitialBoostIds()), 'w5-carry', true);
    const raw = exportProgressJson(initial);
    const restored = parseProgressBackup(raw);
    expect(restored).not.toBeNull();
    expect(restored?.stars).toBe(1);
    expect(restored?.mastery['w5-carry'].correct).toBe(1);
  });

  it('matches spoken English keywords leniently for toddlers', () => {
    expect(matchesKeywords('I can kick the ball!', ['kick', 'ball'])).toBe(true);
    expect(matchesKeywords("No I can't fly", ['fly', "can't"])).toBe(true);
    expect(matchesKeywords('hello world', ['carry'])).toBe(false);
  });
});
