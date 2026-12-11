/** SM-2 Spaced Repetition Algorithm */

import type { SrsCard } from '@/types';

export type Grade = 0 | 1 | 3 | 5; // Again, Hard, Good, Easy

export interface SrsInput {
  interval: number;
  easeFactor: number;
  repetitions: number;
  dueDate: string;
  lapses: number;
}

export interface SrsOutput {
  interval: number;
  easeFactor: number;
  repetitions: number;
  dueDate: string;
  lapses: number;
}

const MIN_EASE_FACTOR = 1.3;
const AGAIN_INTERVAL = 1;
const HARD_MULTIPLIER = 1.2;
const EASY_BONUS = 1.3;
const FIRST_GOOD_INTERVAL = 6;
const FIRST_HARD_INTERVAL = 6;

/**
 * Calculate next review date
 */
function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

/**
 * Get today as ISO date string
 */
function today(): string {
  return new Date().toISOString().split('T')[0];
}

/**
 * Update SRS card based on grade (SM-2 algorithm)
 */
export function updateSrs(card: SrsInput, grade: Grade): SrsOutput {
  let { interval, easeFactor, repetitions, dueDate, lapses } = card;

  // Validate ease factor
  easeFactor = Math.max(easeFactor, MIN_EASE_FACTOR);

  switch (grade) {
    case 0: // Again - complete blackout
      interval = AGAIN_INTERVAL;
      repetitions = 0;
      easeFactor = Math.max(easeFactor - 0.2, MIN_EASE_FACTOR);
      lapses += 1;
      break;

    case 1: // Hard - incorrect but recognized
      if (repetitions === 0) {
        interval = FIRST_HARD_INTERVAL;
      } else {
        interval = Math.round(interval * HARD_MULTIPLIER);
      }
      easeFactor = Math.max(easeFactor - 0.15, MIN_EASE_FACTOR);
      repetitions += 1;
      break;

    case 3: // Good - correct with effort
      if (repetitions === 0) {
        interval = FIRST_GOOD_INTERVAL;
      } else if (repetitions === 1) {
        interval = Math.round(interval * easeFactor);
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions += 1;
      break;

    case 5: // Easy - perfect recall
      if (repetitions === 0) {
        interval = Math.round(FIRST_GOOD_INTERVAL * EASY_BONUS);
      } else {
        interval = Math.round(interval * easeFactor * EASY_BONUS);
      }
      easeFactor = easeFactor + 0.1;
      repetitions += 1;
      break;
  }

  dueDate = addDays(today(), interval);

  return {
    interval,
    easeFactor: Number(easeFactor.toFixed(2)),
    repetitions,
    dueDate,
    lapses,
  };
}

/**
 * Create initial SRS card for a new word
 */
export function createInitialCard(wordId: string): SrsCard {
  return {
    id: `srs-${wordId}-${Date.now()}`,
    wordId,
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    dueDate: today(),
    lapses: 0,
  };
}

/**
 * Check if card is due for review
 */
export function isDue(card: SrsCard): boolean {
  return new Date(card.dueDate) <= new Date(today());
}

/**
 * Get cards due today, sorted by priority (overdue first, then by ease factor)
 */
export function getDueCardsSorted(cards: SrsCard[]): SrsCard[] {
  return cards
    .filter(isDue)
    .sort((a, b) => {
      // Overdue cards first
      const aOverdue = new Date(a.dueDate) < new Date(today());
      const bOverdue = new Date(b.dueDate) < new Date(today());
      if (aOverdue !== bOverdue) return aOverdue ? -1 : 1;

      // Then by ease factor (harder cards first)
      return a.easeFactor - b.easeFactor;
    });
}

/**
 * Calculate retention rate for a set of cards
 */
export function calculateRetention(cards: SrsCard[]): number {
  if (cards.length === 0) return 1;
  const reviewed = cards.filter(c => c.repetitions > 0);
  if (reviewed.length === 0) return 1;
  const retained = reviewed.filter(c => c.lapses === 0);
  return retained.length / reviewed.length;
}

/**
 * Estimate workload for next N days
 */
export function estimateWorkload(cards: SrsCard[], days: number): number[] {
  const workload: number[] = new Array(days).fill(0);
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + days);

  for (const card of cards) {
    const due = new Date(card.dueDate);
    if (due <= endDate) {
      const dayIndex = Math.floor((due.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      if (dayIndex >= 0 && dayIndex < days) {
        workload[dayIndex]++;
      }
    }
  }
  return workload;
}