import { describe, it, expect } from 'vitest';
import { validateWords } from '@/lib/vocabSchema';
import type { Word } from '@/types';

const validWord: Word = {
  id: 'test_noun_1',
  lemma: 'Test',
  article: 'das',
  pos: 'noun',
  plural: 'Tests',
  ipa: 'tɛst',
  level: 'A1',
  topic: 'test',
  meaning_en: 'test',
  meaning_hi: 'टेस्ट',
  example_de: 'Das ist ein Test.',
  example_en: 'This is a test.',
  example_hi: 'यह एक टेस्ट है।',
  tags: [],
  needs_review: false,
};

function validate(words: unknown[]) {
  return validateWords(words, 'A1');
}

describe('Vocabulary Validation', () => {
  it('accepts a complete noun entry', () => {
    expect(validate([validWord]).errors).toEqual([]);
  });

  it('rejects missing required fields', () => {
    const { errors } = validate([{ ...validWord, id: '', lemma: '', meaning_hi: '  ' }]);
    expect(errors.some(error => error.includes('"id"'))).toBe(true);
    expect(errors.some(error => error.includes('"lemma"'))).toBe(true);
    expect(errors.some(error => error.includes('"meaning_hi"'))).toBe(true);
  });

  it('rejects the string "null" as an article', () => {
    const { errors } = validate([{ ...validWord, pos: 'verb', article: 'null', plural: undefined, perfekt: 'hat getestet' }]);
    expect(errors.some(error => error.includes('article must be omitted'))).toBe(true);
  });

  it('requires an article on nouns', () => {
    const { errors } = validate([{ ...validWord, article: undefined }]);
    expect(errors.some(error => error.includes('noun is missing article'))).toBe(true);
  });

  it('requires plural for nouns', () => {
    const { errors } = validate([{ ...validWord, plural: undefined }]);
    expect(errors.some(error => error.includes('noun is missing plural'))).toBe(true);
  });

  it('requires Perfekt for verbs', () => {
    const verb: Word = {
      ...validWord,
      id: 'testen_verb_1',
      lemma: 'testen',
      article: undefined,
      pos: 'verb',
      plural: undefined,
      perfekt: undefined,
    };
    const { errors } = validate([verb]);
    expect(errors.some(error => error.includes('verb is missing Perfekt'))).toBe(true);
  });

  it('rejects invalid articles and levels', () => {
    const invalidArticle = { ...validWord, article: 'invalid' as Word['article'] };
    const invalidLevel = { ...validWord, level: 'Z9' as Word['level'] };
    const { errors } = validate([invalidArticle, invalidLevel]);
    expect(errors.some(error => error.includes('invalid article'))).toBe(true);
    expect(errors.some(error => error.includes('invalid level'))).toBe(true);
  });

  it('rejects duplicate ids across the same and other level files', () => {
    const seenIds = new Set<string>();
    validateWords([validWord], 'A1', seenIds);
    const second = validateWords([{ ...validWord, level: 'A2' }], 'A2', seenIds);
    expect(second.errors.some(error => error.includes('duplicate id'))).toBe(true);
  });

  it('rejects id/pos mismatches', () => {
    const { errors } = validate([{ ...validWord, id: 'test_noun_1', pos: 'interjection', article: undefined, plural: undefined }]);
    expect(errors.some(error => error.includes('id/pos mismatch'))).toBe(true);
  });
});
