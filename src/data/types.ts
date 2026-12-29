export type VocabCategory = 'action' | 'contrast' | 'object' | 'animal' | 'color';

export type ArtId =
  | 'kick'
  | 'play'
  | 'carry'
  | 'fly'
  | 'fast'
  | 'slow'
  | 'tree'
  | 'jump'
  | 'run'
  | 'walk'
  | 'stop'
  | 'tiger'
  | 'tomato'
  | 'tall'
  | 'cat'
  | 'rabbit'
  | 'water'
  | 'sit'
  | 'the'
  | 'they'
  | 'this'
  // Week 6: Animals Far Away + C/c & P/p phonics
  | 'dog'
  | 'penguin'
  | 'horse'
  | 'bull'
  | 'climb'
  | 'sleep'
  | 'pig'
  | 'panda'
  | 'car'
  | 'cup'
  | 'sun';

export interface VocabItem {
  id: string;
  word: string;
  artId: ArtId;
  category: VocabCategory;
  audioKey: string;
  slowAudioKey?: string;
  showPromptKey: string;
  yesConfirmKey: string;
  /** Parent-only Chinese label shown exclusively inside the PIN-locked Parent Dashboard */
  parentZh: string;
  /** Optional parent coaching note from teacher's weekly report */
  parentTip?: string;
  /** Initial priority boost based on Mingze's classroom report */
  initialBoost?: boolean;
  /** Whether this is a review word from earlier weeks */
  isReview?: boolean;
  /** Keywords accepted if optional speech recognition is enabled */
  speechKeywords: string[];
}

export interface SentenceItem {
  id: string;
  questionText: string;
  questionAudioKey: string;
  answerText: string;
  answerAudioKey: string;
  artId: ArtId;
  actionMode: 'can' | 'cant' | 'object';
  parentZh: string;
  initialBoost?: boolean;
  speechKeywords: string[];
}

export interface PhonicsWordExample {
  id: string;
  word: string;
  artId: ArtId;
  audioKey: string;
  /** True if the target letter makes the target phoneme in this word */
  matchesSound: boolean;
  /** Index of the target letter to highlight in the word */
  highlightIndex: number;
  parentNote: string;
}

export interface PhonicsLesson {
  id: string;
  upper: string;
  lower: string;
  ipa: string;
  bigAudioKey: string;
  smallAudioKey: string;
  findBigKey: string;
  findSmallKey: string;
  phonemeAudioKey: string;
  phonemePureKey: string;
  askAudioKey: string;
  yesAudioKey: string;
  noAudioKey: string;
  distractorLetters: string[];
  examples: PhonicsWordExample[];
  initialBoost?: boolean;
  parentZh: string;
  parentTip: string;
}

export interface RhythmPair {
  id: string;
  leftVocabId: string;
  rightVocabId: string;
  chantAudioKey: string;
}

export interface StickerDef {
  id: string;
  title: string;
  artId: ArtId;
  audioKey: string;
  color: string;
}

export interface WeekUnit {
  weekNumber: number;
  titleEn: string;
  titleZh: string;
  subtitleEn: string;
  themeGradient: string;
  accentColor: string;
  unlocked: boolean;
  vocab: VocabItem[];
  sentences: SentenceItem[];
  phonics: PhonicsLesson;
  /** Optional additional letters taught in the same week (e.g. Week 6 teaches both C/c and P/p) */
  extraPhonics?: PhonicsLesson[];
  rhythmPairs: RhythmPair[];
  stickers: StickerDef[];
}

export interface ItemMastery {
  id: string;
  exposures: number;
  correct: number;
  streak: number;
  lastPracticedAt: number;
  priorityBoost: boolean;
}

export interface ParentSettings {
  /** Minutes before showing a gentle break reminder */
  sessionLimitMinutes: number;
  /** Play back the child's cute voice echo after speaking into the magic mic */
  enableVoiceEcho: boolean;
  /** Optional SpeechRecognition keyword matching (gracefully falls back to VAD) */
  enableKeywordAsr: boolean;
  /** High win-rate magic mode (~80% win rate in Rhythm Guess per teacher's tip) */
  highWinRateMode: boolean;
  /** Background subtle audio volume (0..1) */
  volume: number;
}

export interface AppProgress {
  childName: string;
  stars: number;
  sessionsCompleted: number;
  completedSteps: string[];
  unlockedStickers: string[];
  stickerPlacements: Record<string, { x: number; y: number }>;
  mastery: Record<string, ItemMastery>;
  settings: ParentSettings;
  customWords: Array<{
    id: string;
    word: string;
    parentZh: string;
    weekNumber: number;
  }>;
  updatedAt: number;
}
