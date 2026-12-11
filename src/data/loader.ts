/** Data loader for lazy-loading vocabulary levels */

import type { Word, Level } from '@/types';

const LEVELS: Level[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];

/**
 * Lazy load a level's vocabulary
 * In production, these would be imported from JSON files
 * For now, return empty arrays (to be populated by data-engineer agent)
 */
export async function loadLevel(level: Level): Promise<Word[]> {
  try {
    // Try to import from JSON file
    const module = await import(`../data/levels/${level}.json`);
    return module.default || [];
  } catch (e) {
    console.warn(`Failed to load level ${level}:`, e);
    return [];
  }
}

/**
 * Load all levels (for initial load)
 */
export async function loadAllLevels(): Promise<Record<Level, Word[]>> {
  const result: Record<Level, Word[]> = {} as Record<Level, Word[]>;

  for (const level of LEVELS) {
    result[level] = await loadLevel(level);
  }

  return result;
}

/**
 * Get total word count per level
 */
export function getLevelCounts(): Record<Level, number> {
  const counts: Record<Level, number> = {} as Record<Level, number>;
  for (const level of LEVELS) {
    counts[level] = 0;
  }
  return counts;
}

/**
 * Get all words from all levels (for search)
 */
export async function getAllWords(): Promise<Word[]> {
  const all: Word[] = [];
  for (const level of LEVELS) {
    const words = await loadLevel(level);
    all.push(...words);
  }
  return all;
}