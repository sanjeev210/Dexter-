/** Pronunciation scoring using word-level Levenshtein comparison */

import type { WordResult, PronunciationScorer, PronunciationResult, RecognitionResult } from '@/types';
import { normalizeGerman, levenshteinDistance, similarityRatio } from './normalize';

/**
 * Align expected and recognized words using word-level Levenshtein
 * Returns array of WordResult with status: match/wrong/missing/extra
 */
function alignWords(expectedWords: string[], recognizedWords: string[]): WordResult[] {
  const m = expectedWords.length;
  const n = recognizedWords.length;

  // DP matrix for word-level Levenshtein
  const dp: number[][] = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));
  const path: ('match' | 'sub' | 'ins' | 'del')[][] = Array(m + 1).fill(null).map(() => Array(n + 1).fill('match'));

  // Initialize
  for (let i = 0; i <= m; i++) {
    dp[i][0] = i;
    path[i][0] = 'del';
  }
  for (let j = 0; j <= n; j++) {
    dp[0][j] = j;
    path[0][j] = 'ins';
  }
  path[0][0] = 'match';

  // Fill matrix
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = expectedWords[i - 1] === recognizedWords[j - 1] ? 0 : 1;
      const del = dp[i - 1][j] + 1;
      const ins = dp[i][j - 1] + 1;
      const sub = dp[i - 1][j - 1] + cost;

      if (sub <= del && sub <= ins) {
        dp[i][j] = sub;
        path[i][j] = cost === 0 ? 'match' : 'sub';
      } else if (del <= ins) {
        dp[i][j] = del;
        path[i][j] = 'del';
      } else {
        dp[i][j] = ins;
        path[i][j] = 'ins';
      }
    }
  }

  // Backtrack to build alignment
  const results: WordResult[] = [];
  let i = m, j = n;

  while (i > 0 || j > 0) {
    const move = path[i][j];
    if (move === 'match') {
      results.unshift({
        expected: expectedWords[i - 1],
        recognized: recognizedWords[j - 1],
        similarity: 1,
        status: 'match',
      });
      i--; j--;
    } else if (move === 'sub') {
      const sim = similarityRatio(
        normalizeGerman(expectedWords[i - 1]),
        normalizeGerman(recognizedWords[j - 1])
      );
      results.unshift({
        expected: expectedWords[i - 1],
        recognized: recognizedWords[j - 1],
        similarity: sim,
        status: 'wrong',
      });
      i--; j--;
    } else if (move === 'del') {
      results.unshift({
        expected: expectedWords[i - 1],
        recognized: '',
        similarity: 0,
        status: 'missing',
      });
      i--;
    } else if (move === 'ins') {
      results.unshift({
        expected: '',
        recognized: recognizedWords[j - 1],
        similarity: 0,
        status: 'extra',
      });
      j--;
    }
  }

  return results;
}

/**
 * Score a single recognition alternative against expected text
 */
function scoreAlternative(expected: string, recognized: string): { score: number; wordResults: WordResult[] } {
  const expectedNorm = normalizeGerman(expected);
  const recognizedNorm = normalizeGerman(recognized);

  const expectedWords = expectedNorm.split(/\s+/).filter(w => w.length > 0);
  const recognizedWords = recognizedNorm.split(/\s+/).filter(w => w.length > 0);

  const wordResults = alignWords(expectedWords, recognizedWords);

  // Calculate word-level similarity average
  const matchedWords = wordResults.filter(w => w.status !== 'extra');
  const totalSimilarity = matchedWords.reduce((sum, w) => sum + w.similarity, 0);
  const avgSimilarity = matchedWords.length > 0 ? totalSimilarity / matchedWords.length : 0;

  // Penalty for missing/extra words
  const missingCount = wordResults.filter(w => w.status === 'missing').length;
  const extraCount = wordResults.filter(w => w.status === 'extra').length;
  const penalty = (missingCount + extraCount) * 0.1;

  const score = Math.max(0, Math.min(100, Math.round((avgSimilarity - penalty) * 100)));

  return { score, wordResults };
}

/**
 * Main scoring function: picks best alternative from SpeechRecognition results
 */
export function scorePronunciation(
  expected: string,
  alternatives: { transcript: string; confidence: number }[]
): { score: number; wordResults: WordResult[]; verdict: 'perfect' | 'close' | 'retry' } {
  if (alternatives.length === 0) {
    return {
      score: 0,
      wordResults: [{
        expected: normalizeGerman(expected),
        recognized: '',
        similarity: 0,
        status: 'missing',
      }],
      verdict: 'retry',
    };
  }

  // Score each alternative, pick best
  let bestScore = -1;
  let bestWordResults: WordResult[] = [];

  for (const alt of alternatives) {
    const { score, wordResults } = scoreAlternative(expected, alt.transcript);
    if (score > bestScore) {
      bestScore = score;
      bestWordResults = wordResults;
    }
  }

  // Determine verdict
  let verdict: 'perfect' | 'close' | 'retry';
  if (bestScore >= 90 && bestWordResults.every(w => w.status === 'match')) {
    verdict = 'perfect';
  } else if (bestScore >= 70) {
    verdict = 'close';
  } else {
    verdict = 'retry';
  }

  return {
    score: bestScore,
    wordResults: bestWordResults,
    verdict,
  };
}

/**
 * WebSpeechRecognizer implements basic PronunciationScorer using text comparison
 */
export class WebSpeechRecognizer implements PronunciationScorer {
  async score(expected: string, _audio: Blob | AudioBuffer): Promise<PronunciationResult> {
    // This is a placeholder - actual scoring happens via scorePronunciation
    // using RecognitionResult from SpeechRecognition
    // The audio parameter is for future cloud phoneme-level service
    return {
      score: 0,
      wordResults: [],
      verdict: 'retry',
    };
  }
}

/**
 * Factory for PronunciationScorer (allows plugging in cloud service later)
 */
export function createPronunciationScorer(): PronunciationScorer {
  return new WebSpeechRecognizer();
}

/**
 * Check if two words form a minimal pair (differ by one phoneme)
 */
export function isMinimalPair(word1: string, word2: string): boolean {
  const n1 = normalizeGerman(word1);
  const n2 = normalizeGerman(word2);
  return levenshteinDistance(n1, n2) <= 2 && n1 !== n2;
}

/**
 * Common German minimal pairs for Hindi speakers
 */
export const MINIMAL_PAIRS: [string, string][] = [
  ['schön', 'schon'],
  ['für', 'fur'],
  ['über', 'uber'],
  ['mädchen', 'madchen'],
  ['bäckerei', 'backerei'],
  ['hören', 'horen'],
  ['wäre', 'ware'],
  ['können', 'konnen'],
  ['müssen', 'mussen'],
  ['wässer', 'wasser'],
  ['vater', 'water'],
  ['wasser', 'vasser'],
  ['ich', 'isch'],
  ['buch', 'buck'],
  ['dich', 'dick'],
  ['mich', 'mick'],
  ['richtig', 'richtik'],
  ['nicht', 'nicht'],
];

export function findMinimalPairHint(expected: string, recognized: string): string | null {
  const normExpected = normalizeGerman(expected);
  const normRecognized = normalizeGerman(recognized);

  for (const [a, b] of MINIMAL_PAIRS) {
    if (
      (normExpected === a && normRecognized === b) ||
      (normExpected === b && normRecognized === a)
    ) {
      return `Minimal pair: "${a}" vs "${b}"`;
    }
  }
  return null;
}