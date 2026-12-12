/** Statistics: streak, accuracy, weak words, level progress */

import type { SrsCard, DailyStat, SpeakAttempt, Word, Level } from '@/types';

const DAY_MS = 24 * 60 * 60 * 1000;

function todayStr(d = new Date()): string {
  return d.toISOString().split('T')[0];
}

function addDaysStr(dateStr: string, days: number): string {
  // Work in UTC so the result does not shift in positive/negative timezones.
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().split('T')[0];
}

export interface StreakResult {
  current: number;
  longest: number;
  totalActiveDays: number;
}

/**
 * Calculate streak from daily stats
 * A day counts if cardsReviewed > 0 or speakingSessions > 0
 */
export function calculateStreak(stats: DailyStat[]): StreakResult {
  const activeDays = new Set<string>();
  for (const s of stats) {
    if (s.cardsReviewed > 0 || s.speakingSessions > 0) {
      activeDays.add(s.date);
    }
  }

  let current = 0;
  const cursor = todayStr();

  // Streak continues if today not yet active (don't break before day ends)
  if (!activeDays.has(cursor)) {
    const yesterday = addDaysStr(cursor, -1);
    if (activeDays.has(yesterday)) {
      // Count from yesterday
      let day = yesterday;
      while (activeDays.has(day)) {
        current++;
        day = addDaysStr(day, -1);
      }
    }
  } else {
    let day = cursor;
    while (activeDays.has(day)) {
      current++;
      day = addDaysStr(day, -1);
    }
  }

  // Longest streak
  let longest = 0;
  if (activeDays.size > 0) {
    const sorted = Array.from(activeDays).sort();
    let run = 1;
    longest = 1;
    for (let i = 1; i < sorted.length; i++) {
      if (addDaysStr(sorted[i - 1], 1) === sorted[i]) {
        run++;
      } else {
        run = 1;
      }
      longest = Math.max(longest, run);
    }
  }

  return {
    current,
    longest,
    totalActiveDays: activeDays.size,
  };
}

/**
 * Daily goal progress for today
 */
export function dailyGoalProgress(stats: DailyStat[], goal: number): {
  progress: number;
  goal: number;
  completed: boolean;
} {
  const today = stats.find(s => s.date === todayStr());
  const reviewed = today?.cardsReviewed ?? 0;
  return {
    progress: reviewed,
    goal,
    completed: reviewed >= goal,
  };
}

/**
 * Rolling accuracy over N days
 */
export function rollingAccuracy(stats: DailyStat[], days = 30): number {
  const cutoff = addDaysStr(todayStr(), -(days - 1));
  const relevant = stats.filter(s => s.date >= cutoff);
  const total = relevant.reduce((sum, s) => sum + s.cardsReviewed, 0);
  if (total === 0) return 0;
  const correct = relevant.reduce((sum, s) => sum + s.correct, 0);
  return Math.round((correct / total) * 100);
}

/**
 * Words that are weak: low ease factor or many lapses
 */
export function getWeakWords(cards: SrsCard[], words: Map<string, Word>, limit = 20): Word[] {
  const weak = cards
    .filter(c => c.easeFactor < 2.0 || c.lapses > 3)
    .sort((a, b) => a.easeFactor - b.easeFactor)
    .slice(0, limit);
  return weak
    .map(c => words.get(c.wordId))
    .filter((w): w is Word => w !== undefined);
}

/**
 * Per-level progress: learned (repetitions >= 2) vs total
 */
export function levelProgress(
  cards: SrsCard[],
  words: Word[]
): Record<Level, { learned: number; total: number; percent: number }> {
  const levels: Level[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
  const cardMap = new Map(cards.map(c => [c.wordId, c]));

  const result = {} as Record<Level, { learned: number; total: number; percent: number }>;
  for (const level of levels) {
    const levelWords = words.filter(w => w.level === level);
    const total = levelWords.length;
    const learned = levelWords.filter(w => {
      const card = cardMap.get(w.id);
      return card && card.repetitions >= 2;
    }).length;
    result[level] = {
      learned,
      total,
      percent: total > 0 ? Math.round((learned / total) * 100) : 0,
    };
  }
  return result;
}

/**
 * Speaking accuracy: average score across recent attempts
 */
export function speakingAccuracy(attempts: SpeakAttempt[], limit = 50): number {
  if (attempts.length === 0) return 0;
  const recent = attempts.slice(0, limit);
  return Math.round(
    recent.reduce((sum, a) => sum + a.score, 0) / recent.length
  );
}

/**
 * Most-missed sounds: aggregate wrong/missing words and count sound patterns
 */
export function mostMissedSounds(
  attempts: SpeakAttempt[],
  limit = 5
): { sound: string; count: number }[] {
  const counts = new Map<string, number>();

  for (const attempt of attempts) {
    for (const wr of attempt.wordResults) {
      if (wr.status === 'wrong' || wr.status === 'missing') {
        const sound = classifySound(wr.expected);
        if (sound) {
          counts.set(sound, (counts.get(sound) ?? 0) + 1);
        }
      }
    }
  }

  return Array.from(counts.entries())
    .map(([sound, count]) => ({ sound, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/**
 * Classify what kind of sound a German word contains (for miss tracking)
 */
export function classifySound(word: string): string | null {
  const w = word.toLowerCase();
  if (w.includes('sch')) return 'sch';
  if (w.includes('ch')) return 'ch';
  if (w.includes('pf')) return 'pf';
  if (w.includes('tsch')) return 'tsch';
  if (w.includes('qu')) return 'qu';
  if (w.includes('ä') || w.includes('ae')) return 'umlaut-ä';
  if (w.includes('ö') || w.includes('oe')) return 'umlaut-ö';
  if (w.includes('ü') || w.includes('ue')) return 'umlaut-ü';
  if (w.includes('ß') || w.includes('ss')) return 's/ß';
  if (w.startsWith('w')) return 'w';
  if (w.startsWith('v')) return 'v';
  if (w.includes('r')) return 'r';
  return null;
}

/**
 * Aggregate stats summary for Home page
 */
export function getSummary(
  cards: SrsCard[],
  stats: DailyStat[],
  attempts: SpeakAttempt[],
  words: Word[]
) {
  const wordMap = new Map(words.map(w => [w.id, w]));
  return {
    streak: calculateStreak(stats),
    today: dailyGoalProgress(stats, 10),
    accuracy: rollingAccuracy(stats, 30),
    weakWords: getWeakWords(cards, wordMap, 10),
    levelProgress: levelProgress(cards, words),
    speakingScore: speakingAccuracy(attempts),
    missedSounds: mostMissedSounds(attempts),
    totalCards: cards.length,
  };
}

export { DAY_MS };
