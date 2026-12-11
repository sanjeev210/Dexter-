import { describe, it, expect } from 'vitest';
import { scorePronunciation, isMinimalPair } from '@/lib/pronounceScore';

describe('Pronunciation Scoring', () => {
  const perfect = [{ transcript: 'guten tag', confidence: 0.9 }];
  const close = [{ transcript: 'guten tak', confidence: 0.8 }];
  const missing = [{ transcript: 'guten', confidence: 0.8 }];
  const extra = [{ transcript: 'guten tag heute', confidence: 0.8 }];

  it('perfect match gives 100 score', () => {
    const result = scorePronunciation('guten tag', perfect);
    expect(result.score).toBe(100);
    expect(result.verdict).toBe('perfect');
  });

  it('close match gives high score', () => {
    const result = scorePronunciation('guten tag', close);
    expect(result.score).toBeGreaterThanOrEqual(70);
    expect(result.verdict).toBe('close');
  });

  it('missing word penalizes', () => {
    const result = scorePronunciation('guten tag', missing);
    expect(result.score).toBeLessThan(90);
  });

  it('extra word penalizes', () => {
    const result = scorePronunciation('guten tag', extra);
    expect(result.score).toBeLessThan(90);
  });

  it('picks best alternative', () => {
    const alts = [
      { transcript: 'guten tak', confidence: 0.7 },
      { transcript: 'guten tag', confidence: 0.9 },
    ];
    const result = scorePronunciation('guten tag', alts);
    expect(result.score).toBe(100);
  });

  it('handles case insensitivity', () => {
    const result = scorePronunciation('GUTEN TAG', [{ transcript: 'guten tag', confidence: 0.9 }]);
    expect(result.score).toBe(100);
  });

  it('handles minimal pairs', () => {
    expect(isMinimalPair('schön', 'schon')).toBe(true);
    expect(isMinimalPair('für', 'fur')).toBe(true);
    expect(isMinimalPair('wasser', 'vasser')).toBe(true);
    expect(isMinimalPair('buch', 'buck')).toBe(true);
  });
});