import { describe, it, expect } from 'vitest';
import { updateSrs, createInitialCard } from '@/lib/srs';

describe('SM-2 Algorithm', () => {
  const today = new Date().toISOString().split('T')[0];

  it('creates initial card with correct defaults', () => {
    const card = createInitialCard('word-1');
    expect(card.wordId).toBe('word-1');
    expect(card.interval).toBe(0);
    expect(card.easeFactor).toBe(2.5);
    expect(card.repetitions).toBe(0);
    expect(card.dueDate).toBe(today);
    expect(card.lapses).toBe(0);
  });

  describe('Again (grade 0)', () => {
    it('resets interval to 1 day', () => {
      const card = { interval: 10, easeFactor: 2.5, repetitions: 3, dueDate: today, lapses: 0 };
      const updated = updateSrs(card, 0);
      expect(updated.interval).toBe(1);
      expect(updated.repetitions).toBe(0);
      expect(updated.lapses).toBe(1);
    });

    it('decreases ease factor by 0.2', () => {
      const card = { interval: 10, easeFactor: 2.5, repetitions: 3, dueDate: today, lapses: 0 };
      const updated = updateSrs(card, 0);
      expect(updated.easeFactor).toBe(2.3);
    });

    it('does not go below minimum ease factor', () => {
      const card = { interval: 10, easeFactor: 1.3, repetitions: 3, dueDate: today, lapses: 0 };
      const updated = updateSrs(card, 0);
      expect(updated.easeFactor).toBe(1.3);
    });
  });

  describe('Hard (grade 1)', () => {
    it('increases interval by 1.2x for subsequent reviews', () => {
      const card = { interval: 10, easeFactor: 2.5, repetitions: 3, dueDate: today, lapses: 0 };
      const updated = updateSrs(card, 1);
      expect(updated.interval).toBe(12); // 10 * 1.2
      expect(updated.repetitions).toBe(4);
    });

    it('sets interval to 6 days for first review', () => {
      const card = { interval: 0, easeFactor: 2.5, repetitions: 0, dueDate: today, lapses: 0 };
      const updated = updateSrs(card, 1);
      expect(updated.interval).toBe(6);
    });

    it('decreases ease factor by 0.15', () => {
      const card = { interval: 10, easeFactor: 2.5, repetitions: 3, dueDate: today, lapses: 0 };
      const updated = updateSrs(card, 1);
      expect(updated.easeFactor).toBe(2.35);
    });
  });

  describe('Good (grade 3)', () => {
    it('multiplies interval by ease factor', () => {
      const card = { interval: 10, easeFactor: 2.5, repetitions: 3, dueDate: today, lapses: 0 };
      const updated = updateSrs(card, 3);
      expect(updated.interval).toBe(25); // 10 * 2.5
      expect(updated.repetitions).toBe(4);
    });

    it('sets interval to 6 days for first review', () => {
      const card = { interval: 0, easeFactor: 2.5, repetitions: 0, dueDate: today, lapses: 0 };
      const updated = updateSrs(card, 3);
      expect(updated.interval).toBe(6);
    });

    it('does not change ease factor', () => {
      const card = { interval: 10, easeFactor: 2.5, repetitions: 3, dueDate: today, lapses: 0 };
      const updated = updateSrs(card, 3);
      expect(updated.easeFactor).toBe(2.5);
    });
  });

  describe('Easy (grade 5)', () => {
    it('multiplies interval by ease factor * 1.3', () => {
      const card = { interval: 10, easeFactor: 2.5, repetitions: 3, dueDate: today, lapses: 0 };
      const updated = updateSrs(card, 5);
      expect(updated.interval).toBe(33); // 10 * 2.5 * 1.3 = 32.5 -> Math.round(32.5) = 33
      expect(updated.repetitions).toBe(4);
    });

    it('sets interval to ~8 days for first review', () => {
      const card = { interval: 0, easeFactor: 2.5, repetitions: 0, dueDate: today, lapses: 0 };
      const updated = updateSrs(card, 5);
      expect(updated.interval).toBe(8); // 6 * 1.3 = 7.8 -> 8
    });

    it('increases ease factor by 0.1', () => {
      const card = { interval: 10, easeFactor: 2.5, repetitions: 3, dueDate: today, lapses: 0 };
      const updated = updateSrs(card, 5);
      expect(updated.easeFactor).toBe(2.6);
    });
  });

  it('never decreases interval except for Again', () => {
    const card = { interval: 10, easeFactor: 2.5, repetitions: 3, dueDate: today, lapses: 0 };
    const hard = updateSrs(card, 1);
    const good = updateSrs(card, 3);
    const easy = updateSrs(card, 5);
    expect(hard.interval).toBeGreaterThanOrEqual(card.interval);
    expect(good.interval).toBeGreaterThanOrEqual(card.interval);
    expect(easy.interval).toBeGreaterThanOrEqual(card.interval);
  });
});