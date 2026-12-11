import { describe, it, expect } from 'vitest';
import { calculateStreak, rollingAccuracy, dailyGoalProgress, levelProgress, speakingAccuracy, getWeakWords, mostMissedSounds } from '@/lib/stats';
import type { SrsCard, DailyStat, SpeakAttempt, Word, Level } from '@/types';

describe('Statistics', () => {
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const twoDaysAgo = new Date(Date.now() - 172800000).toISOString().split('T')[0];

  describe('calculateStreak', () => {
    it('calculates current streak', () => {
      const stats: DailyStat[] = [
        { date: today, cardsReviewed: 10, correct: 8, timeSpent: 100, speakingSessions: 0, speakingScore: 0 },
        { date: yesterday, cardsReviewed: 5, correct: 4, timeSpent: 50, speakingSessions: 0, speakingScore: 0 },
        { date: twoDaysAgo, cardsReviewed: 3, correct: 2, timeSpent: 30, speakingSessions: 0, speakingScore: 0 },
      ];
      const streak = calculateStreak(stats);
      expect(streak.current).toBe(3);
    });

    it('breaks streak on gap', () => {
      const threeDaysAgo = new Date(Date.now() - 259200000).toISOString().split('T')[0];
      const stats: DailyStat[] = [
        { date: today, cardsReviewed: 10, correct: 8, timeSpent: 100, speakingSessions: 0, speakingScore: 0 },
        { date: yesterday, cardsReviewed: 0, correct: 0, timeSpent: 0, speakingSessions: 0, speakingScore: 0 },
        { date: twoDaysAgo, cardsReviewed: 5, correct: 4, timeSpent: 50, speakingSessions: 0, speakingScore: 0 },
        { date: threeDaysAgo, cardsReviewed: 3, correct: 2, timeSpent: 30, speakingSessions: 0, speakingScore: 0 },
      ];
      const streak = calculateStreak(stats);
      expect(streak.current).toBe(1); // Only today
    });

    it('calculates longest streak', () => {
      const stats: DailyStat[] = [
        { date: today, cardsReviewed: 10, correct: 8, timeSpent: 100, speakingSessions: 0, speakingScore: 0 },
        { date: yesterday, cardsReviewed: 5, correct: 4, timeSpent: 50, speakingSessions: 0, speakingScore: 0 },
        { date: twoDaysAgo, cardsReviewed: 0, correct: 0, timeSpent: 0, speakingSessions: 0, speakingScore: 0 },
        { date: new Date(Date.now() - 345600000).toISOString().split('T')[0], cardsReviewed: 3, correct: 2, timeSpent: 30, speakingSessions: 0, speakingScore: 0 },
        { date: new Date(Date.now() - 432000000).toISOString().split('T')[0], cardsReviewed: 3, correct: 2, timeSpent: 30, speakingSessions: 0, speakingScore: 0 },
        { date: new Date(Date.now() - 518400000).toISOString().split('T')[0], cardsReviewed: 3, correct: 2, timeSpent: 30, speakingSessions: 0, speakingScore: 0 },
      ];
      const streak = calculateStreak(stats);
      expect(streak.longest).toBe(3); // Three days ago streak
    });
  });

  describe('dailyGoalProgress', () => {
    it('calculates progress correctly', () => {
      const stats: DailyStat[] = [
        { date: today, cardsReviewed: 7, correct: 5, timeSpent: 100, speakingSessions: 0, speakingScore: 0 },
      ];
      const progress = dailyGoalProgress(stats, 10);
      expect(progress.progress).toBe(7);
      expect(progress.goal).toBe(10);
      expect(progress.completed).toBe(false);
    });

    it('marks completed when goal reached', () => {
      const stats: DailyStat[] = [
        { date: today, cardsReviewed: 12, correct: 10, timeSpent: 100, speakingSessions: 0, speakingScore: 0 },
      ];
      const progress = dailyGoalProgress(stats, 10);
      expect(progress.completed).toBe(true);
    });
  });

  describe('rollingAccuracy', () => {
    it('calculates accuracy over window', () => {
      const stats: DailyStat[] = [
        { date: today, cardsReviewed: 10, correct: 8, timeSpent: 100, speakingSessions: 0, speakingScore: 0 },
        { date: yesterday, cardsReviewed: 10, correct: 5, timeSpent: 100, speakingSessions: 0, speakingScore: 0 },
      ];
      expect(rollingAccuracy(stats, 2)).toBe(65); // 13/20 = 65%
    });

    it('returns 0 for no reviews', () => {
      expect(rollingAccuracy([], 30)).toBe(0);
    });
  });

  describe('levelProgress', () => {
    const cards: SrsCard[] = [
      { id: '1', wordId: 'w1', interval: 10, easeFactor: 2.5, repetitions: 3, dueDate: today, lapses: 0 },
      { id: '2', wordId: 'w2', interval: 5, easeFactor: 2.5, repetitions: 2, dueDate: today, lapses: 0 },
      { id: '3', wordId: 'w3', interval: 1, easeFactor: 2.5, repetitions: 1, dueDate: today, lapses: 0 },
    ];

    const words: Word[] = [
      { id: 'w1', lemma: 'w1', article: 'das', pos: 'noun', ipa: '', level: 'A1', topic: 't', meaning_en: '', meaning_hi: '', example_de: '', example_en: '', example_hi: '', tags: [], needs_review: false },
      { id: 'w2', lemma: 'w2', article: 'das', pos: 'noun', ipa: '', level: 'A1', topic: 't', meaning_en: '', meaning_hi: '', example_de: '', example_en: '', example_hi: '', tags: [], needs_review: false },
      { id: 'w3', lemma: 'w3', article: 'das', pos: 'noun', ipa: '', level: 'A2', topic: 't', meaning_en: '', meaning_hi: '', example_de: '', example_en: '', example_hi: '', tags: [], needs_review: false },
      { id: 'w4', lemma: 'w4', article: 'das', pos: 'noun', ipa: '', level: 'A1', topic: 't', meaning_en: '', meaning_hi: '', example_de: '', example_en: '', example_hi: '', tags: [], needs_review: false },
    ];

    it('calculates progress per level', () => {
      const progress = levelProgress(cards, words);
      expect(progress.A1.learned).toBe(2); // w1, w2 have repetitions >= 2
      expect(progress.A1.total).toBe(3); // w1, w2, w4
      expect(progress.A2.learned).toBe(0);
      expect(progress.A2.total).toBe(1);
    });
  });

  describe('speakingAccuracy', () => {
    const attempts: SpeakAttempt[] = [
      { id: '1', wordId: 'w1', mode: 'word', expected: 'haus', recognized: 'haus', alternatives: [], score: 100, wordResults: [], verdict: 'perfect', timestamp: today },
      { id: '2', wordId: 'w2', mode: 'word', expected: 'buch', recognized: 'buk', alternatives: [], score: 80, wordResults: [], verdict: 'close', timestamp: today },
      { id: '3', wordId: 'w3', mode: 'word', expected: 'auto', recognized: 'auto', alternatives: [], score: 90, wordResults: [], verdict: 'perfect', timestamp: today },
    ];

    it('calculates average score', () => {
      expect(speakingAccuracy(attempts)).toBe(90); // (100 + 80 + 90) / 3
    });

    it('returns 0 for empty', () => {
      expect(speakingAccuracy([])).toBe(0);
    });
  });

  describe('getWeakWords', () => {
    const wordMap = new Map<string, Word>([
      ['w1', { id: 'w1', lemma: 'w1', article: 'das', pos: 'noun', ipa: '', level: 'A1', topic: 't', meaning_en: '', meaning_hi: '', example_de: '', example_en: '', example_hi: '', tags: [], needs_review: false }],
      ['w2', { id: 'w2', lemma: 'w2', article: 'das', pos: 'noun', ipa: '', level: 'A1', topic: 't', meaning_en: '', meaning_hi: '', example_de: '', example_en: '', example_hi: '', tags: [], needs_review: false }],
      ['w3', { id: 'w3', lemma: 'w3', article: 'das', pos: 'noun', ipa: '', level: 'A1', topic: 't', meaning_en: '', meaning_hi: '', example_de: '', example_en: '', example_hi: '', tags: [], needs_review: false }],
    ]);

    const cards: SrsCard[] = [
      { id: '1', wordId: 'w1', interval: 1, easeFactor: 1.5, repetitions: 0, dueDate: today, lapses: 5 },
      { id: '2', wordId: 'w2', interval: 10, easeFactor: 2.5, repetitions: 3, dueDate: today, lapses: 0 },
      { id: '3', wordId: 'w3', interval: 5, easeFactor: 2.5, repetitions: 2, dueDate: today, lapses: 4 },
    ];

    it('identifies weak words by ease factor', () => {
      const weak = getWeakWords(cards, wordMap);
      expect(weak.some(w => w.id === 'w1')).toBe(true);
    });

    it('identifies weak words by lapses', () => {
      const weak = getWeakWords(cards, wordMap);
      expect(weak.some(w => w.id === 'w3')).toBe(true);
    });

    it('excludes strong words', () => {
      const weak = getWeakWords(cards, wordMap);
      expect(weak.some(w => w.id === 'w2')).toBe(false);
    });
  });

  describe('mostMissedSounds', () => {
    const attempts: SpeakAttempt[] = [
      {
        id: '1', wordId: 'w1', mode: 'word', expected: 'schön', recognized: 'schon', alternatives: [],
        score: 70, wordResults: [{ expected: 'schön', recognized: 'schon', similarity: 0.8, status: 'wrong' }],
        verdict: 'close', timestamp: today,
      },
      {
        id: '2', wordId: 'w2', mode: 'word', expected: 'für', recognized: 'fur', alternatives: [],
        score: 75, wordResults: [{ expected: 'für', recognized: 'fur', similarity: 0.7, status: 'wrong' }],
        verdict: 'close', timestamp: today,
      },
      {
        id: '3', wordId: 'w3', mode: 'word', expected: 'wasser', recognized: 'vasser', alternatives: [],
        score: 60, wordResults: [{ expected: 'wasser', recognized: 'vasser', similarity: 0.5, status: 'wrong' }],
        verdict: 'retry', timestamp: today,
      },
    ];

    it('counts missed sounds', () => {
      const missed = mostMissedSounds(attempts);
      expect(missed.length).toBeGreaterThan(0);
      expect(missed[0].count).toBeGreaterThanOrEqual(1);
    });
  });
});