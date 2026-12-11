import { describe, it, expect } from 'vitest';
import { normalizeGerman, answersMatch, extractArticle, normalizeArticle, levenshteinDistance, similarityRatio, isCloseMatch } from '@/lib/normalize';

describe('Normalize', () => {
  describe('normalizeGerman', () => {
    it('converts umlauts to ASCII', () => {
      expect(normalizeGerman('Mädchen')).toBe('maedchen');
      expect(normalizeGerman('für')).toBe('fuer');
      expect(normalizeGerman('schön')).toBe('schoen');
      expect(normalizeGerman('Straße')).toBe('strasse');
    });

    it('handles uppercase umlauts', () => {
      expect(normalizeGerman('Ärger')).toBe('aerger');
      expect(normalizeGerman('Öl')).toBe('oel');
      expect(normalizeGerman('Über')).toBe('ueber');
    });

    it('lowercases and trims', () => {
      expect(normalizeGerman('  HAUS  ')).toBe('haus');
    });

    it('removes punctuation', () => {
      expect(normalizeGerman('Haus!')).toBe('haus');
      expect(normalizeGerman('Haus,')).toBe('haus');
    });
  });

  describe('answersMatch', () => {
    it('matches exact after normalization', () => {
      expect(answersMatch('Haus', 'haus')).toBe(true);
      expect(answersMatch('Mädchen', 'maedchen')).toBe(true);
    });

    it('matches with article stripped', () => {
      expect(answersMatch('das Haus', 'Haus')).toBe(true);
      expect(answersMatch('die Frau', 'Frau')).toBe(true);
      expect(answersMatch('der Mann', 'Mann')).toBe(true);
    });

    it('handles umlaut equivalence', () => {
      expect(answersMatch('für', 'fuer')).toBe(true);
      expect(answersMatch('schön', 'schoen')).toBe(true);
      expect(answersMatch('Straße', 'strasse')).toBe(true);
    });

    it('returns false for different words', () => {
      expect(answersMatch('Haus', 'Maus')).toBe(false);
    });
  });

  describe('extractArticle', () => {
    it('extracts der/die/das', () => {
      expect(extractArticle('das Haus')).toEqual({ article: 'das', remainder: 'Haus' });
      expect(extractArticle('die Frau')).toEqual({ article: 'die', remainder: 'Frau' });
      expect(extractArticle('der Mann')).toEqual({ article: 'der', remainder: 'Mann' });
    });

    it('returns null for no article', () => {
      expect(extractArticle('Haus')).toEqual({ article: null, remainder: 'Haus' });
    });
  });

  describe('normalizeArticle', () => {
    it('returns article', () => {
      expect(normalizeArticle('das Haus')).toBe('das');
      expect(normalizeArticle('die Frau')).toBe('die');
      expect(normalizeArticle('der Mann')).toBe('der');
    });

    it('returns null for no article', () => {
      expect(normalizeArticle('Haus')).toBe('null');
    });
  });

  describe('levenshteinDistance', () => {
    it('calculates correct distance', () => {
      expect(levenshteinDistance('kitten', 'sitting')).toBe(3);
      expect(levenshteinDistance('haus', 'maus')).toBe(1);
      expect(levenshteinDistance('same', 'same')).toBe(0);
      expect(levenshteinDistance('', 'abc')).toBe(3);
    });
  });

  describe('similarityRatio', () => {
    it('returns 1 for identical strings', () => {
      expect(similarityRatio('haus', 'haus')).toBe(1);
    });

    it('returns 0 for completely different', () => {
      expect(similarityRatio('abc', 'def')).toBe(0);
    });

    it('returns ratio for partial match', () => {
      expect(similarityRatio('haus', 'maus')).toBe(0.75);
    });
  });

  describe('isCloseMatch', () => {
    it('returns true for small distance', () => {
      expect(isCloseMatch('haus', 'hau', 2)).toBe(true);
      expect(isCloseMatch('schön', 'schon', 2)).toBe(true);
    });

    it('returns false for large distance', () => {
      expect(isCloseMatch('haus', 'maus', 1)).toBe(false);
    });
  });
});