/** Shared vocabulary schema validation used by scripts and tests. */

import type { Level, POS, Word } from '@/types';

export const LEVELS: Level[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
export const POS_VALUES: POS[] = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'preposition',
  'pronoun',
  'conjunction',
  'interjection',
  'article',
  'numeral',
];

const ARTICLES = ['der', 'die', 'das'] as const;

/** Fields that must be present and non-empty on every entry. */
export const REQUIRED_STRING_FIELDS = [
  'id',
  'lemma',
  'pos',
  'ipa',
  'level',
  'topic',
  'meaning_en',
  'meaning_hi',
  'example_de',
  'example_en',
  'example_hi',
] as const;

export interface VocabValidationResult {
  errors: string[];
  warnings: string[];
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function hasDevanagari(value: string): boolean {
  return /[\u0900-\u097F]/.test(value);
}

/**
 * Validate one level file. `seenIds` is shared across files so duplicate ids
 * between levels are caught as well.
 */
export function validateWords(
  words: unknown,
  fileLevel: Level,
  seenIds: Set<string> = new Set()
): VocabValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!Array.isArray(words)) {
    return { errors: [`${fileLevel}: file must contain a JSON array`], warnings };
  }

  words.forEach((raw, index) => {
    const word = raw as Partial<Word> & Record<string, unknown>;
    const label = `${fileLevel}[${index}]${isNonEmptyString(word.id) ? ` (${word.id})` : ''}`;

    for (const field of REQUIRED_STRING_FIELDS) {
      if (!isNonEmptyString(word[field])) {
        errors.push(`${label}: missing or empty required field "${field}"`);
      }
    }

    if (!POS_VALUES.includes(word.pos as POS)) {
      errors.push(`${label}: invalid pos "${String(word.pos)}"`);
    }

    if (!LEVELS.includes(word.level as Level)) {
      errors.push(`${label}: invalid level "${String(word.level)}"`);
    } else if (word.level !== fileLevel) {
      errors.push(`${label}: level mismatch (file: ${fileLevel}, word: ${String(word.level)})`);
    }

    const article = (raw as Record<string, unknown>).article;

    // The old data used the literal string "null" for non-nouns. Reject it.
    if (article === 'null') {
      errors.push(`${label}: article must be omitted for non-nouns, not the string "null"`);
    } else if (article !== undefined && article !== null) {
      if (!ARTICLES.includes(article as (typeof ARTICLES)[number])) {
        errors.push(`${label}: invalid article "${String(article)}"`);
      }
    }

    if (word.pos === 'noun') {
      if (article === undefined || article === null || article === '') {
        errors.push(`${label}: noun is missing article (der/die/das)`);
      }
      if (!isNonEmptyString(word.plural)) {
        errors.push(`${label}: noun is missing plural`);
      }
    } else if (article !== undefined && article !== null) {
      errors.push(`${label}: non-noun must not have an article`);
    }

    if (word.pos === 'verb' && !isNonEmptyString(word.perfekt)) {
      errors.push(`${label}: verb is missing Perfekt (auxiliary + Partizip II)`);
    }

    if (isNonEmptyString(word.id) && POS_VALUES.includes(word.pos as POS)) {
      const expectedSuffix = new RegExp(`_${word.pos}(_\\d+)?$`);
      if (!expectedSuffix.test(word.id)) {
        errors.push(`${label}: id/pos mismatch (id must end with "_${word.pos}")`);
      }
      if (seenIds.has(word.id)) {
        errors.push(`${label}: duplicate id "${word.id}" (also used in another entry/level)`);
      }
      seenIds.add(word.id);
    }

    if (!Array.isArray(word.tags) || word.tags.some(tag => typeof tag !== 'string')) {
      errors.push(`${label}: tags must be an array of strings`);
    }

    if (typeof word.needs_review !== 'boolean') {
      errors.push(`${label}: needs_review must be boolean`);
    }

    if (isNonEmptyString(word.meaning_hi) && !hasDevanagari(word.meaning_hi)) {
      warnings.push(`${label}: meaning_hi has no Devanagari characters`);
    }
    if (isNonEmptyString(word.example_hi) && !hasDevanagari(word.example_hi)) {
      warnings.push(`${label}: example_hi has no Devanagari characters`);
    }
  });

  return { errors, warnings };
}

export interface LevelFile {
  level: Level;
  words: unknown;
}

/** Validate all level files together and return aggregate counts. */
export function validateLevelFiles(files: LevelFile[]): {
  errors: string[];
  warnings: string[];
  counts: Record<string, number>;
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  const counts: Record<string, number> = {};
  const seenIds = new Set<string>();

  for (const file of files) {
    const result = validateWords(file.words, file.level, seenIds);
    errors.push(...result.errors);
    warnings.push(...result.warnings);
    counts[file.level] = Array.isArray(file.words) ? file.words.length : 0;
  }

  return { errors, warnings, counts };
}
