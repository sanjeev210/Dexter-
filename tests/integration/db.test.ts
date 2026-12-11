import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { getSettings, updateSettings, getDueCards, getCard, upsertCard, addSpeakAttempt, getRecentSpeakAttempts, getTodayStat, incrementStat } from '@/db/db';
import type { SrsCard, Settings, DailyStat, SpeakAttempt, Word } from '@/types';

// Mock IndexedDB
const mockDB = {
  progress: new Map<string, SrsCard>(),
  stats: new Map<string, DailyStat>(),
  settings: new Map<string, Settings>(),
  speakingAttempts: new Map<string, SpeakAttempt>(),
  words: new Map<string, Word>(),
};

vi.mock('dexie', () => {
  return {
    default: class MockDexie {
      version() { return this; }
      stores() { return this; }
      constructor() {}
      progress = {
        toArray: () => Promise.resolve(Array.from(mockDB.progress.values())),
        where: () => ({
          equals: () => ({
            first: () => Promise.resolve(null),
            toArray: () => Promise.resolve([]),
          }),
          lte: () => ({
            limit: () => ({ toArray: () => Promise.resolve([]) }),
          }),
          between: () => ({ toArray: () => Promise.resolve([]) }),
        }),
        put: (card: SrsCard) => { mockDB.progress.set(card.id, card); return Promise.resolve(card.id); },
        get: (id: string) => Promise.resolve(mockDB.progress.get(id)),
        clear: () => { mockDB.progress.clear(); return Promise.resolve(); },
        bulkPut: (cards: SrsCard[]) => { cards.forEach(c => mockDB.progress.set(c.id, c)); return Promise.resolve(); },
        orderBy: () => ({ reverse: () => ({ limit: () => ({ toArray: () => Promise.resolve([]) }) }) }),
      };
      stats = {
        toArray: () => Promise.resolve(Array.from(mockDB.stats.values())),
        get: (date: string) => Promise.resolve(mockDB.stats.get(date)),
        put: (stat: DailyStat) => { mockDB.stats.set(stat.date, stat); return Promise.resolve(); },
        clear: () => { mockDB.stats.clear(); return Promise.resolve(); },
        where: () => ({
          between: () => ({ toArray: () => Promise.resolve([]) }),
        }),
      };
      settings = {
        toArray: () => Promise.resolve(Array.from(mockDB.settings.values())),
        get: (id: string) => Promise.resolve(mockDB.settings.get(id)),
        put: (setting: Settings) => { mockDB.settings.set(setting.id, setting); return Promise.resolve(); },
        clear: () => { mockDB.settings.clear(); return Promise.resolve(); },
      };
      speakingAttempts = {
        toArray: () => Promise.resolve(Array.from(mockDB.speakingAttempts.values())),
        put: (attempt: SpeakAttempt) => { mockDB.speakingAttempts.set(attempt.id, attempt); return Promise.resolve(); },
        get: (id: string) => Promise.resolve(mockDB.speakingAttempts.get(id)),
        clear: () => { mockDB.speakingAttempts.clear(); return Promise.resolve(); },
        where: () => ({
          equals: () => ({ toArray: () => Promise.resolve([]) }),
        }),
        orderBy: () => ({ reverse: () => ({ limit: () => ({ toArray: () => Promise.resolve([]) }) }) }),
      };
      words = {
        toArray: () => Promise.resolve(Array.from(mockDB.words.values())),
        get: (id: string) => Promise.resolve(mockDB.words.get(id)),
        put: (word: Word) => { mockDB.words.set(word.id, word); return Promise.resolve(); },
        bulkPut: (words: Word[]) => { words.forEach(w => mockDB.words.set(w.id, w)); return Promise.resolve(); },
        where: () => ({
          equals: () => ({ toArray: () => Promise.resolve([]) }),
        }),
      };
      transaction = (mode: string, ...tables: any[]) => {
        const callback = tables[tables.length - 1];
        return callback();
      };
    },
  };
});

describe('Database Operations', () => {
  beforeEach(() => {
    mockDB.progress.clear();
    mockDB.stats.clear();
    mockDB.settings.clear();
    mockDB.speakingAttempts.clear();
    mockDB.words.clear();
  });

  it('imports database functions', () => {
    // Just verify imports work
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
  beforeEach(() => {
    mockDB.settings.clear();
  });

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
  beforeEach(() => {
    mockDB.progress.clear();
  });

  it('stores and retrieves SRS cards', async () => {
    const card: SrsCard = {
      id: 'test-1',
      wordId: 'word-1',
      interval: 10,
      easeFactor: 2.5,
      repetitions: 3,
      dueDate: new Date().toISOString().split('T')[0],
      lapses: 0,
    };
    await upsertCard(card);
    const retrieved = await getCard('word-1');
    expect(retrieved).toEqual(card);
  });

  it('gets due cards', async () => {
    const today = new Date().toISOString().split('T')[0];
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
  beforeEach(() => {
    mockDB.speakingAttempts.clear();
  });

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