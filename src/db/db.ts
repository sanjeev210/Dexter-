/** Dexie database layer for Dexter */

import Dexie, { Table } from 'dexie';
import type { SrsCard, Settings, SpeakAttempt, DailyStat, Word } from '@/types';

export class DexterDB extends Dexie {
  progress!: Table<SrsCard>;
  stats!: Table<DailyStat>;
  settings!: Table<Settings>;
  speakingAttempts!: Table<SpeakAttempt>;
  words!: Table<Word>;

  constructor() {
    super('DexterDB');
    this.version(1).stores({
      progress: 'id, wordId, dueDate',
      stats: 'date',
      settings: 'id',
      speakingAttempts: 'id, wordId, timestamp',
      words: 'id, lemma, level, topic, pos'
    });
  }
}

export const db = new DexterDB();

// Default settings
export const defaultSettings: Settings = {
  id: 'user-settings',
  dailyGoal: 10,
  ttsSpeed: 'normal',
  theme: 'system',
  language: 'en',
  streakFreezeCount: 1,
  autoPlayAudio: false,
  showHindiPronunciation: true,
  lastSync: undefined,
};

// Settings helpers
export async function getSettings(): Promise<Settings> {
  const settings = await db.settings.get('user-settings');
  return settings ?? defaultSettings;
}

export async function updateSettings(partial: Partial<Settings>): Promise<Settings> {
  const current = await getSettings();
  const updated = { ...current, ...partial };
  await db.settings.put(updated);
  return updated;
}

// Progress helpers
export async function getDueCards(limit = 50): Promise<SrsCard[]> {
  const today = new Date().toISOString().split('T')[0];
  return db.progress
    .where('dueDate')
    .belowOrEqual(today)
    .limit(limit)
    .toArray();
}

export async function getCard(wordId: string): Promise<SrsCard | undefined> {
  return db.progress.where('wordId').equals(wordId).first();
}

export async function upsertCard(card: SrsCard): Promise<void> {
  await db.progress.put(card);
}

export async function getAllCards(): Promise<SrsCard[]> {
  return db.progress.toArray();
}

// Stats helpers
export async function getTodayStat(): Promise<DailyStat | undefined> {
  const today = new Date().toISOString().split('T')[0];
  return db.stats.get(today);
}

export async function incrementStat(updates: Partial<DailyStat>): Promise<void> {
  const today = new Date().toISOString().split('T')[0];
  const existing = await db.stats.get(today);
  const stat: DailyStat = existing ?? {
    date: today,
    cardsReviewed: 0,
    correct: 0,
    timeSpent: 0,
    speakingSessions: 0,
    speakingScore: 0,
  };
  if (updates.cardsReviewed !== undefined) stat.cardsReviewed += updates.cardsReviewed;
  if (updates.correct !== undefined) stat.correct += updates.correct;
  if (updates.timeSpent !== undefined) stat.timeSpent += updates.timeSpent;
  if (updates.speakingSessions !== undefined) stat.speakingSessions += updates.speakingSessions;
  if (updates.speakingScore !== undefined) {
    // Running average over all speaking sessions recorded today.
    const total = Math.max(stat.speakingSessions, 1);
    stat.speakingScore = (stat.speakingScore * (total - 1) + updates.speakingScore) / total;
  }
  await db.stats.put(stat);
}

export async function getStatsRange(days: number): Promise<DailyStat[]> {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days + 1);
  const startStr = start.toISOString().split('T')[0];
  const endStr = end.toISOString().split('T')[0];
  return db.stats.where('date').between(startStr, endStr, true, true).toArray();
}

// Speaking attempts
export async function addSpeakAttempt(attempt: SpeakAttempt): Promise<void> {
  await db.speakingAttempts.put(attempt);
}

export async function getRecentSpeakAttempts(limit = 100): Promise<SpeakAttempt[]> {
  return db.speakingAttempts.orderBy('timestamp').reverse().limit(limit).toArray();
}

export async function getSpeakAttemptsForWord(wordId: string): Promise<SpeakAttempt[]> {
  return db.speakingAttempts.where('wordId').equals(wordId).toArray();
}

// Words (read-only, populated from JSON)
export async function putWords(words: Word[]): Promise<void> {
  await db.words.bulkPut(words);
}

export async function getWordsByLevel(level: string): Promise<Word[]> {
  return db.words.where('level').equals(level).toArray();
}

export async function getWordById(id: string): Promise<Word | undefined> {
  return db.words.get(id);
}

export async function searchWords(query: string, level?: string, pos?: string): Promise<Word[]> {
  let collection = db.words.toCollection();
  if (level) collection = collection.filter(w => w.level === level);
  if (pos) collection = collection.filter(w => w.pos === pos);
  const all = await collection.toArray();
  const q = query.toLowerCase();
  return all.filter(w =>
    w.lemma.toLowerCase().includes(q) ||
    w.meaning_en.toLowerCase().includes(q) ||
    w.meaning_hi.toLowerCase().includes(q)
  );
}

/** Delete all user data and restore default settings. */
export async function resetAllData(): Promise<void> {
  await db.transaction('rw', db.progress, db.stats, db.settings, db.speakingAttempts, db.words, async () => {
    await Promise.all([
      db.progress.clear(),
      db.stats.clear(),
      db.settings.clear(),
      db.speakingAttempts.clear(),
      db.words.clear(),
    ]);
    await db.settings.put(defaultSettings);
  });
}

// Initialize database with default settings
export async function initDB(): Promise<void> {
  const settings = await db.settings.get('user-settings');
  if (!settings) {
    await db.settings.put(defaultSettings);
  }
}