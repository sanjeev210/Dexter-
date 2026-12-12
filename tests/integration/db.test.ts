import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import {
  db,
  getSettings,
  updateSettings,
  getDueCards,
  getCard,
  upsertCard,
  addSpeakAttempt,
  getRecentSpeakAttempts,
  getTodayStat,
  incrementStat,
} from '@/db/db';
import type { SrsCard, DailyStat, SpeakAttempt } from '@/types';

const today = new Date().toISOString().split('T')[0];

async function clearDatabase(): Promise<void> {
  await Promise.all([
    db.progress.clear(),
    db.stats.clear(),
    db.settings.clear(),
    db.speakingAttempts.clear(),
    db.words.clear(),
  ]);
}

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await db.close();
  await db.delete();
});

describe('Database Operations', () => {
  it('imports database functions', () => {
    expect(getSettings).toBeDefined();
    expect(updateSettings).toBeDefined();
    expect(getDueCards).toBeDefined();
    expect(getCard).toBeDefined();
    expect(upsertCard).toBeDefined();
    expect(addSpeakAttempt).toBeDefined();
    expect(getRecentSpeakAttempts).toBeDefined();
    expect(getTodayStat).toBeDefined();
    expect(incrementStat).toBeDefined();
  });
});

describe('Settings', () => {
  it('returns default settings when none exist', async () => {
    const settings = await getSettings();
    expect(settings.dailyGoal).toBe(10);
    expect(settings.theme).toBe('system');
    expect(settings.language).toBe('en');
  });

  it('updates settings', async () => {
    await updateSettings({ dailyGoal: 20, theme: 'dark' });
    const settings = await getSettings();
    expect(settings.dailyGoal).toBe(20);
    expect(settings.theme).toBe('dark');
  });
});

describe('Progress', () => {
  it('stores and retrieves SRS cards', async () => {
    const card: SrsCard = {
      id: 'test-1',
      wordId: 'word-1',
      interval: 10,
      easeFactor: 2.5,
      repetitions: 3,
      dueDate: today,
      lapses: 0,
    };
    await upsertCard(card);
    const retrieved = await getCard('word-1');
    expect(retrieved).toEqual(card);
  });

  it('gets due cards', async () => {
    const card: SrsCard = {
      id: 'test-1',
      wordId: 'word-1',
      interval: 10,
      easeFactor: 2.5,
      repetitions: 3,
      dueDate: today,
      lapses: 0,
    };
    await upsertCard(card);
    const due = await getDueCards();
    expect(due).toContainEqual(card);
  });
});

describe('Speaking Attempts', () => {
  it('stores speaking attempts', async () => {
    const attempt: SpeakAttempt = {
      id: 'attempt-1',
      wordId: 'word-1',
      mode: 'word',
      expected: 'haus',
      recognized: 'haus',
      alternatives: [],
      score: 100,
      wordResults: [],
      verdict: 'perfect',
      timestamp: new Date().toISOString(),
    };
    await addSpeakAttempt(attempt);
    const attempts = await getRecentSpeakAttempts(10);
    expect(attempts).toContainEqual(attempt);
  });
});

describe('Stats', () => {
  it('increments today stats without double-counting the base value', async () => {
    await incrementStat({ cardsReviewed: 1, correct: 1 });
    const stat: DailyStat = {
      date: today,
      cardsReviewed: 1,
      correct: 1,
      timeSpent: 0,
      speakingSessions: 0,
      speakingScore: 0,
    };
    expect(await getTodayStat()).toEqual(stat);

    await incrementStat({ cardsReviewed: 1, correct: 0 });
    const updated = await getTodayStat();
    expect(updated?.cardsReviewed).toBe(2);
    expect(updated?.correct).toBe(1);
  });
});
