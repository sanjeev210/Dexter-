import { describe, it, expect } from 'vitest';
import { getBestHint, getHintsForWord } from '@/lib/pronounceHints';

describe('Pronunciation Hints for Hindi Speakers', () => {
  it('detects w/v confusion', () => {
    const hint = getBestHint('Wasser', 'Vasser');
    expect(hint).toBeTruthy();
    expect(hint?.pattern).toBe('^w');
    expect(hint?.detected).toBe('v');
  });

  it('detects v/f confusion', () => {
    const hint = getBestHint('Vater', 'Water');
    expect(hint).toBeTruthy();
    expect(hint?.pattern).toBe('^v');
    expect(hint?.detected).toBe('w');
  });

  it('detects ü → u', () => {
    const hint = getBestHint('für', 'fur');
    expect(hint).toBeTruthy();
    expect(hint?.pattern).toBe('ü');
    expect(hint?.detected).toBe('u');
  });

  it('detects ö → o', () => {
    const hint = getBestHint('schön', 'schon');
    expect(hint).toBeTruthy();
    expect(hint?.pattern).toBe('ö');
    expect(hint?.detected).toBe('o');
  });

  it('detects ä → a', () => {
    const hint = getBestHint('Mädchen', 'Madchen');
    expect(hint).toBeTruthy();
    expect(hint?.pattern).toBe('ä');
    expect(hint?.detected).toBe('a');
  });

  it('detects ich-Laut confusion', () => {
    const hint = getBestHint('ich', 'isch');
    expect(hint).toBeTruthy();
    expect(hint?.pattern).toBe('ch(?=[eii])');
    expect(hint?.detected).toBe('sch');
  });

  it('detects ach-Laut confusion', () => {
    const hint = getBestHint('Bach', 'Bak');
    expect(hint).toBeTruthy();
    expect(hint?.pattern).toBe('ch(?=[aou])');
    expect(hint?.detected).toBe('k');
  });

  it('detects sch → s', () => {
    const hint = getBestHint('schon', 'son');
    expect(hint).toBeTruthy();
    expect(hint?.pattern).toBe('sch');
    expect(hint?.detected).toBe('s');
  });

  it('detects z → ts', () => {
    const hint = getBestHint('Zeit', 'Zait');
    expect(hint).toBeTruthy();
    expect(hint?.pattern).toBe('^z');
    expect(hint?.detected).toBe('z');
  });

  it('detects s before vowel → z', () => {
    const hint = getBestHint('sehen', 'sehen'); // would need recognized with sharp s
    // This tests the pattern matching
    expect(getHintsForWord('sehen', 'sehen')).toContainEqual(
      expect.objectContaining({ pattern: '^s(?=[aeiouäöü])' })
    );
  });

  it('detects ie/ei confusion', () => {
    const hint1 = getBestHint('sie', 'sei');
    expect(hint1).toBeTruthy();
    expect(hint1?.pattern).toBe('ie');

    const hint2 = getBestHint('sei', 'sie');
    expect(hint2).toBeTruthy();
    expect(hint2?.pattern).toBe('ei');
  });

  it('returns null for perfect match', () => {
    const hint = getBestHint('Haus', 'Haus');
    expect(hint).toBeNull();
  });

  it('returns hint in both languages', () => {
    const hint = getBestHint('Wasser', 'Vasser');
    expect(hint?.hint_en).toBeTruthy();
    expect(hint?.hint_hi).toBeTruthy();
    expect(hint?.hint_hi).toContain('हिन्दी');
  });
});