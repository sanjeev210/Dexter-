/** Core type definitions for Dexter German Learning PWA */

export type Level = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type POS = 'noun' | 'verb' | 'adjective' | 'adverb' | 'preposition' | 'pronoun' | 'conjunction' | 'interjection' | 'article' | 'numeral';
export type Article = 'der' | 'die' | 'das';

export interface Word {
  id: string;
  lemma: string;
  /** Required for nouns, omitted for every other part of speech. */
  article?: Article;
  pos: POS;
  plural?: string;
  perfekt?: string;
  separable?: boolean;
  irregular?: boolean;
  ipa: string;
  level: Level;
  topic: string;
  meaning_en: string;
  meaning_hi: string;
  example_de: string;
  example_en: string;
  example_hi: string;
  tags: string[];
  needs_review: boolean;
}

export interface SrsCard {
  id: string;
  wordId: string;
  interval: number; // days
  easeFactor: number;
  repetitions: number;
  dueDate: string; // ISO date
  lapses: number;
  lastReviewed?: string;
}

export interface Settings {
  id: string;
  dailyGoal: number;
  ttsSpeed: 'slow' | 'normal';
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'hi';
  streakFreezeCount: number;
  lastSync?: string;
  autoPlayAudio: boolean;
  showHindiPronunciation: boolean;
}

export type QuizMode = 'multipleChoice' | 'typing' | 'article' | 'listening' | 'cloze' | 'sprechen';

export interface QuizQuestion {
  id: string;
  mode: QuizMode;
  wordId: string;
  prompt: string;
  correctAnswer: string;
  options?: string[]; // for multiple choice
  distractors?: string[]; // for typing/article (shown after)
  audioText?: string; // for listening
  clozeText?: string; // for cloze: "Ich ____ nach Hause"
  clozeAnswer?: string; // "gehe"
}

export interface SpeakAttempt {
  id: string;
  wordId: string;
  mode: 'word' | 'phrase' | 'sentence' | 'free';
  expected: string;
  recognized: string;
  alternatives: RecognitionAlternative[];
  score: number; // 0-100
  wordResults: WordResult[];
  verdict: 'perfect' | 'close' | 'retry';
  hint?: PronunciationHint;
  timestamp: string; // ISO
}

export interface RecognitionAlternative {
  transcript: string;
  confidence: number;
}

export interface WordResult {
  expected: string;
  recognized: string;
  similarity: number; // 0-1
  status: 'match' | 'wrong' | 'missing' | 'extra';
}

export interface PronunciationHint {
  pattern: string;
  detected: string;
  hint_en: string;
  hint_hi: string;
  sound: 'vowel' | 'consonant' | 'cluster' | 'prosody';
}

export interface PronunciationScorer {
  score(expected: string, audio: Blob | AudioBuffer): Promise<PronunciationResult>;
}

export interface PronunciationResult {
  score: number;
  wordResults: WordResult[];
  phonemeResults?: PhonemeResult[];
  verdict: 'perfect' | 'close' | 'retry';
}

export interface PhonemeResult {
  expected: string;
  recognized: string;
  accuracy: number;
}

export interface DailyStat {
  date: string; // YYYY-MM-DD
  cardsReviewed: number;
  correct: number;
  timeSpent: number; // seconds
  speakingSessions: number;
  speakingScore: number; // average
}

export interface RecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

export interface RecognitionError {
  error: string;
  message: string;
}

export interface AudioProvider {
  speak(text: string, options?: { slow?: boolean; rate?: number; onEnd?: () => void }): Promise<void>;
  cancel(): void;
  getVoices(): SpeechSynthesisVoice[];
  isSupported(): boolean;
}

export interface RecognitionProvider {
  start(options: { lang: string; continuous?: boolean; interimResults?: boolean; maxAlternatives?: number }): Promise<void>;
  stop(): void;
  abort(): void;
  onResult: (results: RecognitionResult[]) => void;
  onError: (error: RecognitionError) => void;
  onEnd: () => void;
  isSupported(): boolean;
  isListening(): boolean;
}

export interface SearchResult {
  word: Word;
  score: number;
  matchedFields: string[];
}