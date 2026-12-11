/** Backup/Restore for Dexter database */

import type { SrsCard, Settings, SpeakAttempt, DailyStat, Word } from '@/types';
import { db } from './db';

export interface BackupData {
  version: number;
  timestamp: string;
  progress: SrsCard[];
  stats: DailyStat[];
  settings: Settings;
  speakingAttempts: SpeakAttempt[];
}

const BACKUP_KEY = 'dexter-backup';
const CURRENT_VERSION = 1;

export async function exportBackup(): Promise<BackupData> {
  const [progress, stats, settings, speakingAttempts] = await Promise.all([
    db.progress.toArray(),
    db.stats.toArray(),
    db.settings.toArray(),
    db.speakingAttempts.toArray(),
  ]);

  const backup: BackupData = {
    version: CURRENT_VERSION,
    timestamp: new Date().toISOString(),
    progress,
    stats,
    settings: settings[0] ?? { id: 'user-settings', dailyGoal: 10, ttsSpeed: 'normal' as const, theme: 'system' as const, language: 'en' as const, streakFreezeCount: 1, autoPlayAudio: false, showHindiPronunciation: true },
    speakingAttempts,
  };

  // Also store in localStorage for quick access
  localStorage.setItem(BACKUP_KEY, JSON.stringify(backup));

  return backup;
}

export async function downloadBackup(): Promise<void> {
  const backup = await exportBackup();
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dexter-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function validateBackup(data: unknown): data is BackupData {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  return (
    typeof d.version === 'number' &&
    typeof d.timestamp === 'string' &&
    Array.isArray(d.progress) &&
    Array.isArray(d.stats) &&
    (d.settings === null || typeof d.settings === 'object') &&
    Array.isArray(d.speakingAttempts)
  );
}

export async function importBackup(data: BackupData, merge = true): Promise<void> {
  if (!validateBackup(data)) {
    throw new Error('Invalid backup format');
  }

  if (data.version !== CURRENT_VERSION) {
    console.warn(`Backup version ${data.version} differs from current ${CURRENT_VERSION}`);
  }

  if (!merge) {
    // Clear all tables
    await db.transaction('rw', db.progress, db.stats, db.settings, db.speakingAttempts, async () => {
      await Promise.all([
        db.progress.clear(),
        db.stats.clear(),
        db.settings.clear(),
        db.speakingAttempts.clear(),
      ]);
    });
  }

  await db.transaction('rw', db.progress, db.stats, db.settings, db.speakingAttempts, async () => {
    // Merge strategy: keep newer by timestamp
    if (data.progress.length) {
      for (const card of data.progress) {
        const existing = await db.progress.get(card.id);
        if (!existing || new Date(card.lastReviewed ?? 0) > new Date(existing.lastReviewed ?? 0)) {
          await db.progress.put(card);
        }
      }
    }

    if (data.stats.length) {
      for (const stat of data.stats) {
        const existing = await db.stats.get(stat.date);
        if (!existing || new Date(stat.date) > new Date(existing.date)) {
          await db.stats.put(stat);
        }
      }
    }

    if (data.settings) {
      const existing = await db.settings.get('user-settings');
      if (!existing || new Date(data.timestamp) > new Date(existing.lastSync ?? 0)) {
        await db.settings.put({ ...data.settings, id: 'user-settings', lastSync: data.timestamp });
      }
    }

    if (data.speakingAttempts.length) {
      for (const attempt of data.speakingAttempts) {
        const existing = await db.speakingAttempts.get(attempt.id);
        if (!existing || new Date(attempt.timestamp) > new Date(existing.timestamp)) {
          await db.speakingAttempts.put(attempt);
        }
      }
    }
  });

  localStorage.setItem(BACKUP_KEY, JSON.stringify(data));
}

export async function loadBackupFromFile(file: File): Promise<BackupData> {
  const text = await file.text();
  const data = JSON.parse(text);
  if (!validateBackup(data)) {
    throw new Error('Invalid backup file');
  }
  return data;
}

export async function autoBackup(): Promise<void> {
  const lastBackup = localStorage.getItem(BACKUP_KEY);
  const now = Date.now();
  const week = 7 * 24 * 60 * 60 * 1000;

  if (!lastBackup) {
    await exportBackup();
    return;
  }

  try {
    const backup = JSON.parse(lastBackup) as BackupData;
    const lastTime = new Date(backup.timestamp).getTime();
    if (now - lastTime > week) {
      await exportBackup();
    }
  } catch {
    await exportBackup();
  }
}

export function getLastBackupTime(): Date | null {
  const lastBackup = localStorage.getItem(BACKUP_KEY);
  if (!lastBackup) return null;
  try {
    const backup = JSON.parse(lastBackup) as BackupData;
    return new Date(backup.timestamp);
  } catch {
    return null;
  }
}