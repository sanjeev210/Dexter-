/** Quiz generators for 6 practice modes */

import type { Word, QuizQuestion, QuizMode } from '@/types';
import { normalizeGerman, getVariants, similarityRatio } from './normalize';

// Deterministic pseudo-random for reproducible distractors
export class SeededRandom {
  private seed: number;
  constructor(seed: number) {
    this.seed = seed;
  }
  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 0xffffffff;
  }
  nextInt(max: number): number {
    return Math.floor(this.next() * max);
  }
  shuffle<T>(array: T[]): T[] {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = this.nextInt(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
}

/**
 * Generate a deterministic seed from word ID and session
 */
function makeSeed(wordId: string, sessionId: string): number {
  let hash = 0;
  const str = wordId + sessionId;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/**
 * Get distractor pool for a word
 */
function getDistractorPool(
  word: Word,
  allWords: Word[],
  count: number,
  rng: SeededRandom
): Word[] {
  const candidates = allWords.filter(w =>
    w.id !== word.id &&
    w.pos === word.pos &&
    (w.level === word.level ||
      (word.level === 'A0' && w.level === 'A1') ||
      (word.level === 'C1' && w.level === 'B2'))
  );

  // For nouns, prefer same gender
  let scored = candidates.map(w => {
    let score = 0;
    if (word.pos === 'noun' && w.article === word.article) score += 10;
    if (word.pos === 'verb' && w.perfekt && word.perfekt) {
      const wAux = w.perfekt.split(' ')[0];
      const wordAux = word.perfekt?.split(' ')[0];
      if (wAux === wordAux) score += 10;
    }
    // Frequency similarity (closer is better for distractors)
    return { word: w, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, Math.max(count * 3, 10)).map(s => s.word);
  return rng.shuffle(top).slice(0, count);
}

/**
 * Multiple Choice Quiz
 * 4 options: 1 correct, 3 distractors
 */
export function generateMultipleChoice(
  word: Word,
  allWords: Word[],
  sessionId: string
): QuizQuestion {
  const rng = new SeededRandom(makeSeed(word.id, sessionId + 'mc'));
  const distractors = getDistractorPool(word, allWords, 3, rng);

  const options = [
    word.meaning_en,
    ...distractors.map(w => w.meaning_en),
  ];

  const shuffled = rng.shuffle(options);
  const correctIndex = shuffled.indexOf(word.meaning_en);

  return {
    id: `q-${word.id}-mc-${sessionId}`,
    mode: 'multipleChoice',
    wordId: word.id,
    prompt: `${word.article !== 'null' ? word.article + ' ' : ''}${word.lemma} (${word.pos})`,
    correctAnswer: word.meaning_en,
    options: shuffled,
    distractors: distractors.map(w => w.meaning_en),
  };
}

/**
 * Typing Quiz
 * User types the German word
 */
export function generateTyping(
  word: Word,
  _allWords: Word[],
  sessionId: string
): QuizQuestion {
  return {
    id: `q-${word.id}-typing-${sessionId}`,
    mode: 'typing',
    wordId: word.id,
    prompt: word.meaning_en,
    correctAnswer: word.lemma,
    audioText: word.lemma,
  };
}

/**
 * Article Quiz
 * User selects der/die/das
 */
export function generateArticle(
  word: Word,
  _allWords: Word[],
  sessionId: string
): QuizQuestion {
  if (word.article === 'null') {
    // Should not happen for nouns, but fallback
    return generateMultipleChoice(word, _allWords, sessionId);
  }

  const options = ['der', 'die', 'das'];
  const rng = new SeededRandom(makeSeed(word.id, sessionId + 'art'));
  const shuffled = rng.shuffle(options);

  return {
    id: `q-${word.id}-article-${sessionId}`,
    mode: 'article',
    wordId: word.id,
    prompt: `${word.meaning_en} (${word.lemma})`,
    correctAnswer: word.article,
    options: shuffled,
  };
}

/**
 * Listening Quiz
 * TTS plays word, user types or picks
 */
export function generateListening(
  word: Word,
  allWords: Word[],
  sessionId: string,
  variant: 'typing' | 'choice' = 'typing'
): QuizQuestion {
  if (variant === 'choice') {
    const mc = generateMultipleChoice(word, allWords, sessionId);
    return { ...mc, mode: 'listening', audioText: word.lemma };
  }
  return {
    id: `q-${word.id}-listening-${sessionId}`,
    mode: 'listening',
    wordId: word.id,
    prompt: 'Listen and type the German word',
    correctAnswer: word.lemma,
    audioText: word.lemma,
  };
}

/**
 * Cloze Quiz
 * Fill in blank in example sentence
 */
export function generateCloze(
  word: Word,
  _allWords: Word[],
  sessionId: string
): QuizQuestion {
  const example = word.example_de;
  const lemma = word.lemma;

  // Find lemma in example (case-insensitive, word boundary)
  const regex = new RegExp(`\\b${escapeRegExp(lemma)}\\b`, 'i');
  const match = example.match(regex);

  if (!match) {
    // Fallback: blank a random word
    const words = example.split(/\s+/);
    const idx = Math.floor(words.length / 2);
    const answer = words[idx];
    words[idx] = '_____';
    return {
      id: `q-${word.id}-cloze-${sessionId}`,
      mode: 'cloze',
      wordId: word.id,
      prompt: words.join(' '),
      correctAnswer: answer,
      clozeText: words.join(' '),
      clozeAnswer: answer,
    };
  }

  const clozeText = example.replace(regex, '_____');
  return {
    id: `q-${word.id}-cloze-${sessionId}`,
    mode: 'cloze',
    wordId: word.id,
    prompt: clozeText,
    correctAnswer: lemma,
    clozeText,
    clozeAnswer: lemma,
  };
}

/**
 * Sprechen Quiz
 * Speech recognition - delegates to speaking mode
 */
export function generateSprechen(
  word: Word,
  _allWords: Word[],
  sessionId: string
): QuizQuestion {
  return {
    id: `q-${word.id}-sprechen-${sessionId}`,
    mode: 'sprechen',
    wordId: word.id,
    prompt: `Say: ${word.article !== 'null' ? word.article + ' ' : ''}${word.lemma}`,
    correctAnswer: word.lemma,
    audioText: word.lemma,
  };
}

/**
 * Generate quiz question for any mode
 */
export function generateQuiz(
  mode: QuizMode,
  word: Word,
  allWords: Word[],
  sessionId: string
): QuizQuestion {
  switch (mode) {
    case 'multipleChoice':
      return generateMultipleChoice(word, allWords, sessionId);
    case 'typing':
      return generateTyping(word, allWords, sessionId);
    case 'article':
      return generateArticle(word, allWords, sessionId);
    case 'listening':
      return generateListening(word, allWords, sessionId);
    case 'cloze':
      return generateCloze(word, allWords, sessionId);
    case 'sprechen':
      return generateSprechen(word, allWords, sessionId);
  }
}

/**
 * Check answer for a quiz question
 */
export function checkAnswer(question: QuizQuestion, userAnswer: string): boolean {
  switch (question.mode) {
    case 'multipleChoice':
      return userAnswer === question.correctAnswer;
    case 'typing':
      return normalizeGerman(userAnswer) === normalizeGerman(question.correctAnswer);
    case 'article':
      return userAnswer === question.correctAnswer;
    case 'listening':
      return normalizeGerman(userAnswer) === normalizeGerman(question.correctAnswer);
    case 'cloze':
      return normalizeGerman(userAnswer) === normalizeGerman(question.correctAnswer);
    case 'sprechen':
      // Handled by speech recognition scoring
      return false;
  }
}

/**
 * Get grade for SM-2 based on quiz mode and correctness
 */
export function getGradeForQuiz(mode: QuizMode, correct: boolean, _timeMs?: number): 0 | 1 | 3 | 5 {
  if (!correct) return 0; // Again

  // For speaking, grade comes from pronunciation score
  if (mode === 'sprechen') return 3; // Default, overridden by speaking coach

  // Time-based bonus for other modes
  // if (timeMs && timeMs < 3000) return 5; // Easy
  // if (timeMs && timeMs < 5000) return 3; // Good
  return 3; // Good (default)
}

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Generate a practice session (mixed modes)
 */
export function generateSession(
  words: Word[],
  allWords: Word[],
  sessionId: string,
  modes: QuizMode[] = ['multipleChoice', 'typing', 'article', 'listening', 'cloze']
): QuizQuestion[] {
  const rng = new SeededRandom(makeSeed('session', sessionId));
  const shuffledWords = rng.shuffle(words);

  return shuffledWords.map((word, i) => {
    const mode = modes[i % modes.length];
    return generateQuiz(mode, word, allWords, `${sessionId}-${i}`);
  });
}