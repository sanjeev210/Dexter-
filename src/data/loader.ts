/** Data loader for lazy-loading vocabulary levels */

import type { Word, Level } from '@/types';

const LEVELS: Level[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];

// Static import map keeps Vite code-splitting per level and avoids a fully
// dynamic import expression. A missing/broken level resolves to an empty list.
const importers: Record<Level, () => Promise<{ default: unknown }>> = {
  A0: () => import('./levels/a0.json'),
  A1: () => import('./levels/a1.json'),
  A2: () => import('./levels/a2.json'),
  B1: () => import('./levels/b1.json'),
  B2: () => import('./levels/b2.json'),
  C1: () => import('./levels/c1.json'),
};

const cache = new Map<Level, Word[]>();

function isWordArray(value: unknown): value is Word[] {
  return Array.isArray(value);
}

/**
 * Lazy load a level's vocabulary. Never throws for a missing or malformed
 * level; the caller gets an empty array instead.
 */
export async function loadLevel(level: Level): Promise<Word[]> {
  const cached = cache.get(level);
  if (cached) return cached;

  try {
    const module = await importers[level]();
    const words = isWordArray(module.default) ? module.default : [];
    cache.set(level, words);
    return words;
  } catch (error) {
    console.warn(`Failed to load level ${level}:`, error);
    cache.set(level, []);
    return [];
  }
}

/** Load all levels; each level is cached after its first load. */
export async function loadAllLevels(): Promise<Record<Level, Word[]>> {
  const entries = await Promise.all(
    LEVELS.map(async level => [level, await loadLevel(level)] as const)
  );
  return Object.fromEntries(entries) as Record<Level, Word[]>;
}

/** Word count per level for levels that have already been loaded. */
export function getLevelCounts(): Record<Level, number> {
  const counts = {} as Record<Level, number>;
  for (const level of LEVELS) {
    counts[level] = cache.get(level)?.length ?? 0;
  }
  return counts;
}

/** Load every word from every level (used by search). */
export async function getAllWords(): Promise<Word[]> {
  const levels = await loadAllLevels();
  return LEVELS.flatMap(level => levels[level]);
}

/** Test seam: clear the in-memory cache. */
export function clearLevelCache(): void {
  cache.clear();
}
