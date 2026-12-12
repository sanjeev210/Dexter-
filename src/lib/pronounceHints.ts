/** Pronunciation hints for Hindi speakers learning German */

import type { PronunciationHint } from '@/types';

// Rule-based hints for common Hindi-speaker mistakes
export const PRONUNCIATION_HINTS: PronunciationHint[] = [
  // W/V confusion
  {
    pattern: '^w',
    detected: 'v',
    hint_en: 'German W is pronounced like English V. Touch your lower lip to upper teeth.',
    hint_hi: 'जर्मन W का उच्चारण अंग्रेज़ी V जैसा होता है। निचला होंठ ऊपरी दाँतों से लगाएँ।',
    sound: 'consonant',
  },
  {
    pattern: '^v',
    detected: 'w',
    hint_en: 'German V is always pronounced like F. No vocal cord vibration.',
    hint_hi: 'जर्मन V हमेशा F जैसा लगता है। स्वर रज्जु नहीं कंपते।',
    sound: 'consonant',
  },

  // Umlauts
  {
    pattern: 'ü',
    detected: 'u',
    hint_en: 'Round your lips tightly for Ü (like French "u" or whistling). Not "u".',
    hint_hi: 'Ü के लिए होंठ गोल करके सीटी जैसा बोलें। "उ" नहीं।',
    sound: 'vowel',
  },
  {
    pattern: 'ö',
    detected: 'o',
    hint_en: 'Round lips for Ö (like "bird" without the R). Not plain "o".',
    hint_hi: 'Ö के लिए होंठ गोल करें (जैसे "बर्ड" बिना R के)। साधारण "ओ" नहीं।',
    sound: 'vowel',
  },
  {
    pattern: 'ä',
    detected: 'a',
    hint_en: 'Ä is an open E sound (like "bed"), not A.',
    hint_hi: 'Ä खुला E है (जैसे "बेड")। A नहीं।',
    sound: 'vowel',
  },

  // CH sounds. The front vowel comes *before* CH in words like ich / echt.
  {
    pattern: '[ei]ch',
    detected: 'sch',
    hint_en: 'Ich-Laut (ç): Soft CH. Hiss like a cat, tongue forward near palate.',
    hint_hi: 'नरम CH (ç): बिल्ली जैसी हिस्स करें, जीभ तालु के पास आगे।',
    sound: 'consonant',
  },
  {
    pattern: '[aou]ch',
    detected: 'k',
    hint_en: 'Ach-Laut (x): Hard CH. Scratch the back of throat (like Scottish "loch").',
    hint_hi: 'कड़ा CH (x): गले के पीछे खराश करें (जैसे स्कॉटिश "लॉख")।',
    sound: 'consonant',
  },

  // SCH vs S
  {
    pattern: 'sch',
    detected: 's',
    hint_en: 'SCH = SH in "shoe". Not plain S.',
    hint_hi: 'SCH = "शू" का SH। साधारण S नहीं।',
    sound: 'cluster',
  },

  // Z as TS
  {
    pattern: '^z',
    detected: 'z',
    hint_en: 'German Z = TS in "cats". Two sounds: T + S.',
    hint_hi: 'जर्मन Z = "कैट्स" का TS। दो ध्वनियाँ: T + S।',
    sound: 'cluster',
  },

  // IE vs EI (checked before the generic initial-S rule, because sie/sei
  // would otherwise match the S-before-vowel hint first).
  {
    pattern: 'ie',
    detected: 'ei',
    hint_en: 'IE = long EE (see). EI = EYE (my). Different sounds!',
    hint_hi: 'IE = लंबी ई (सी)। EI = आई (माई)। अलग ध्वनियाँ!',
    sound: 'vowel',
  },
  {
    pattern: 'ei',
    detected: 'ie',
    hint_en: 'EI = EYE (my). IE = long EE (see). Don\'t confuse them.',
    hint_hi: 'EI = आई (माई)। IE = लंबी ई (सी)। इन्हें न मिलाएँ।',
    sound: 'vowel',
  },

  // S before vowel = Z
  {
    pattern: '^s(?=[aeiouäöü])',
    detected: 's',
    hint_en: 'S before vowel = voiced Z (like "zebra").',
    hint_hi: 'स्वर से पहले S = ज़ (जैसे "ज़ेबरा")।',
    sound: 'consonant',
  },

  // R - uvular
  {
    pattern: 'r',
    detected: 'r',
    hint_en: 'German R: uvular trill (gargle) or vocalized (like "ah" with throat). Not rolled tongue-tip.',
    hint_hi: 'जर्मन R: गले से कंपन (गरारा) या स्वरयुक्त। जीभ की नोक से नहीं।',
    sound: 'consonant',
  },

  // Long vs short vowels
  {
    pattern: '[aeiouäöü]{2}',
    detected: '[aeiouäöü]',
    hint_en: 'Double vowel = long (hold longer). Single = short (crisp).',
    hint_hi: 'दोगुना स्वर = लंबा (देर तक बोलें)। अकेला = छोटा (तेज़)।',
    sound: 'prosody',
  },

  // PF cluster
  {
    pattern: 'pf',
    detected: 'p|f',
    hint_en: 'PF = both P and F together. Start with lips closed (P), release to F.',
    hint_hi: 'PF = P और F दोनों। होंठ बंद करके P से शुरू, फिर F।',
    sound: 'cluster',
  },

  // TSCH cluster
  {
    pattern: 'tsch',
    detected: 'ch|sh',
    hint_en: 'TSCH = T + SH (like "catch" without the CA).',
    hint_hi: 'TSCH = T + SH (जैसे "कैच" बिना CA के)।',
    sound: 'cluster',
  },

  // SP/ST at word start = SHP/SHT
  {
    pattern: '^sp',
    detected: 'sp',
    hint_en: 'SP at start = SHP (like "shp-"). Not SP.',
    hint_hi: 'शुरुआत में SP = श्प (जैसे "श्प-")। SP नहीं।',
    sound: 'cluster',
  },
  {
    pattern: '^st',
    detected: 'st',
    hint_en: 'ST at start = SHT (like "sht-"). Not ST.',
    hint_hi: 'शुरुआत में ST = श्ट (जैसे "श्ट-")। ST नहीं।',
    sound: 'cluster',
  },
];

/**
 * Find matching hints for a word pair (expected vs recognized)
 */
export function getHintsForWord(expected: string, recognized: string): PronunciationHint[] {
  const normExpected = expected.toLowerCase();
  const normRecognized = recognized.toLowerCase();

  return PRONUNCIATION_HINTS.filter(hint => {
    const regex = new RegExp(hint.pattern, 'i');
    return regex.test(normExpected) && normRecognized.includes(hint.detected.toLowerCase());
  });
}

/**
 * Get the best hint (highest priority) for a word
 */
export function getBestHint(expected: string, recognized: string): PronunciationHint | null {
  const hints = getHintsForWord(expected, recognized);
  return hints.length > 0 ? hints[0] : null;
}

/**
 * Get hints for all wrong words in a pronunciation result
 */
export function getAllHints(wordResults: { expected: string; recognized: string; status: string }[]): PronunciationHint[] {
  const hints: PronunciationHint[] = [];

  for (const wr of wordResults) {
    if (wr.status === 'wrong' || wr.status === 'missing') {
      const hint = getBestHint(wr.expected, wr.recognized);
      if (hint) hints.push(hint);
    }
  }

  // Deduplicate by pattern
  const seen = new Set<string>();
  return hints.filter(h => {
    if (seen.has(h.pattern)) return false;
    seen.add(h.pattern);
    return true;
  });
}

/**
 * Generic fallback hints
 */
export const FALLBACK_HINTS: PronunciationHint[] = [
  {
    pattern: '',
    detected: '',
    hint_en: 'Listen to the slow audio and try again. Focus on each sound.',
    hint_hi: 'धीमे ऑडियो सुनें और फिर कोशिश करें। हर ध्वनि पर ध्यान दें।',
    sound: 'prosody',
  },
];

/**
 * Get feedback text for verdict in both languages
 */
export function getFeedbackText(verdict: 'perfect' | 'close' | 'retry', hint?: PronunciationHint): { en: string; hi: string } {
  const base = {
    perfect: { en: 'Excellent! 🎉 Perfect pronunciation.', hi: 'बहुत बढ़िया! 🎉 बिल्कुल सही उच्चारण।' },
    close: { en: 'Good try! ', hi: 'अच्छी कोशिश! ' },
    retry: { en: 'Let\'s practice more. ', hi: 'और अभ्यास करते हैं। ' },
  };

  const texts = base[verdict];
  const hintText = hint ? ` ${hint.hint_en}` : '';
  const hintTextHi = hint ? ` ${hint.hint_hi}` : '';

  return {
    en: texts.en + hintText,
    hi: texts.hi + hintTextHi,
  };
}