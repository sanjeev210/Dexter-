import { describe, it, expect } from 'vitest';
import { generateMultipleChoice, generateTyping, generateArticle, checkAnswer, generateSession } from '@/lib/quiz';
import type { Word, QuizMode } from '@/types';

const sampleWord: Word = {
  id: 'haus_noun_1',
  lemma: 'Haus',
  article: 'das',
  pos: 'noun',
  plural: 'Häuser',
  ipa: 'haʊ̯s',
  level: 'A1',
  topic: 'house',
  meaning_en: 'house',
  meaning_hi: 'घर',
  example_de: 'Das Haus ist groß.',
  example_en: 'The house is big.',
  example_hi: 'घर बड़ा है।',
  tags: [],
  needs_review: false,
};

const otherWords: Word[] = [
  {
    id: 'buch_noun_1',
    lemma: 'Buch',
    article: 'das',
    pos: 'noun',
    plural: 'Bücher',
    ipa: 'buːx',
    level: 'A1',
    topic: 'objects',
    meaning_en: 'book',
    meaning_hi: 'किताब',
    example_de: 'Ich lese ein Buch.',
    example_en: 'I read a book.',
    example_hi: 'मैं एक किताब पढ़ता हूँ।',
    tags: [],
    needs_review: false,
  },
  {
    id: 'auto_noun_1',
    lemma: 'Auto',
    article: 'das',
    pos: 'noun',
    plural: 'Autos',
    ipa: 'aʊ̯toː',
    level: 'A1',
    topic: 'transport',
    meaning_en: 'car',
    meaning_hi: 'कार',
    example_de: 'Das Auto ist rot.',
    example_en: 'The car is red.',
    example_hi: 'कार लाल है।',
    tags: [],
    needs_review: false,
  },
  {
    id: 'baum_noun_1',
    lemma: 'Baum',
    article: 'der',
    pos: 'noun',
    plural: 'Bäume',
    ipa: 'baʊ̯m',
    level: 'A1',
    topic: 'nature',
    meaning_en: 'tree',
    meaning_hi: 'पेड़',
    example_de: 'Der Baum ist grün.',
    example_en: 'The tree is green.',
    example_hi: 'पेड़ हरा है।',
    tags: [],
    needs_review: false,
  },
];

describe('Quiz Generators', () => {
  const sessionId = 'test-session';

  describe('generateMultipleChoice', () => {
    it('creates question with 4 options', () => {
      const q = generateMultipleChoice(sampleWord, otherWords, sessionId);
      expect(q.options).toHaveLength(4);
      expect(q.options).toContain(sampleWord.meaning_en);
    });

    it('includes correct answer', () => {
      const q = generateMultipleChoice(sampleWord, otherWords, sessionId);
      expect(q.correctAnswer).toBe(sampleWord.meaning_en);
    });

    it('uses distractors from same POS and level', () => {
      const q = generateMultipleChoice(sampleWord, otherWords, sessionId);
      const distractors = q.options!.filter(o => o !== sampleWord.meaning_en);
      expect(distractors.length).toBe(3);
    });

    it('is deterministic with same seed', () => {
      const q1 = generateMultipleChoice(sampleWord, otherWords, sessionId);
      const q2 = generateMultipleChoice(sampleWord, otherWords, sessionId);
      expect(q1.options).toEqual(q2.options);
    });
  });

  describe('generateTyping', () => {
    it('creates typing question', () => {
      const q = generateTyping(sampleWord, otherWords, sessionId);
      expect(q.mode).toBe('typing');
      expect(q.correctAnswer).toBe(sampleWord.lemma);
      expect(q.prompt).toBe(sampleWord.meaning_en);
    });
  });

  describe('generateArticle', () => {
    it('creates article question for nouns', () => {
      const q = generateArticle(sampleWord, otherWords, sessionId);
      expect(q.mode).toBe('article');
      expect(q.correctAnswer).toBe('das');
      expect(q.options).toHaveLength(3);
      expect(q.options).toEqual(expect.arrayContaining(['der', 'die', 'das']));
    });

    it('falls back to MC for non-nouns', () => {
      const verbWord: Word = { ...sampleWord, pos: 'verb', article: undefined };
      const q = generateArticle(verbWord, otherWords, sessionId);
      expect(q.mode).toBe('multipleChoice');
    });
  });

  describe('checkAnswer', () => {
    it('correctly checks multiple choice', () => {
      const q = generateMultipleChoice(sampleWord, otherWords, sessionId);
      expect(checkAnswer(q, q.correctAnswer)).toBe(true);
      expect(checkAnswer(q, 'wrong')).toBe(false);
    });

    it('correctly checks typing with normalization', () => {
      const q = generateTyping(sampleWord, otherWords, sessionId);
      expect(checkAnswer(q, 'Haus')).toBe(true);
      expect(checkAnswer(q, 'haus')).toBe(true);
    });

    it('correctly checks article', () => {
      const q = generateArticle(sampleWord, otherWords, sessionId);
      expect(checkAnswer(q, 'das')).toBe(true);
      expect(checkAnswer(q, 'der')).toBe(false);
    });
  });

  describe('generateSession', () => {
    it('creates mixed-mode session', () => {
      const words = [sampleWord, ...otherWords.slice(0, 3)];
      const session = generateSession(words, words, sessionId);
      expect(session.length).toBe(words.length);
      session.forEach(q => {
        expect(q.mode).toBeDefined();
        expect(q.wordId).toBeDefined();
      });
    });

    it('uses specified modes', () => {
      const words = [sampleWord];
      const modes: QuizMode[] = ['typing', 'article'];
      const session = generateSession(words, words, sessionId, modes);
      expect(session[0].mode).toBe('typing');
    });
  });
});