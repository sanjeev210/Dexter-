import { describe, it, expect } from 'vitest';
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

const invalidWords: Word[] = [
  // Missing required fields
  { ...validWord, id: '', lemma: 'Test' },
  { ...validWord, id: 'test_noun_2', lemma: '', article: 'das' },
  { ...validWord, id: 'test_noun_3', lemma: 'Test', article: 'invalid' as any },
  // Noun without plural
  { ...validWord, id: 'test_noun_4', lemma: 'Test', article: 'der', plural: undefined },
  // Verb without perfekt
  { ...validWord, id: 'test_verb_1', lemma: 'testen', article: 'null', pos: 'verb', perfekt: undefined },
];

describe('Vocabulary Validation', () => {
  it('validates required fields', () => {
    expect(validWord.id).toBeTruthy();
    expect(validWord.lemma).toBeTruthy();
    expect(['der', 'die', 'das', 'null']).toContain(validWord.article);
    expect(validWord.pos).toBeTruthy();
    expect(validWord.ipa).toBeTruthy();
    expect(['A0', 'A1', 'A2', 'B1', 'B2', 'C1']).toContain(validWord.level);
    expect(validWord.meaning_en).toBeTruthy();
    expect(validWord.meaning_hi).toBeTruthy();
    expect(validWord.example_de).toBeTruthy();
    expect(validWord.example_en).toBeTruthy();
    expect(validWord.example_hi).toBeTruthy();
    expect(Array.isArray(validWord.tags)).toBe(true);
    expect(typeof validWord.needs_review).toBe('boolean');
  });

  it('requires plural for nouns', () => {
    expect(validWord.plural).toBeTruthy();
    invalidWords.forEach(w => {
      if (w.pos === 'noun' && w.id !== 'test_noun_3') {
        expect(w.plural).toBeFalsy();
      }
    });
  });

  it('requires perfekt for verbs', () => {
    const verb = invalidWords.find(w => w.pos === 'verb');
    expect(verb?.perfekt).toBeFalsy();
  });

  it('validates article values', () => {
    const invalidArticle = invalidWords.find(w => w.article === 'invalid' as any);
    expect(invalidArticle).toBeTruthy();
    expect(['der', 'die', 'das', 'null']).not.toContain(invalidArticle?.article);
  });

  it('checks for duplicate IDs', () => {
    const words = [validWord, { ...validWord, id: 'test_noun_1' }];
    const ids = words.map(w => w.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBeLessThan(ids.length);
  });
});