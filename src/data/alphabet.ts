/** Alphabet and pronunciation drills data */

export interface AlphabetLetter {
  letter: string;
  name: string;
  ipa: string;
  hindiApprox?: string;
  examples: string[];
}

export interface PronunciationDrill {
  de: string;
  hiPronunciation: string;
  level: 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  topic: string;
  hint?: string;
}

export const ALPHABET: AlphabetLetter[] = [
  // Basic A-Z
  { letter: 'A', name: 'A', ipa: 'aː', examples: ['Apfel', 'Auto'] },
  { letter: 'B', name: 'B', ipa: 'beː', examples: ['Baum', 'Ball'] },
  { letter: 'C', name: 'C', ipa: 'tseː', examples: ['Café', 'Cello'] },
  { letter: 'D', name: 'D', ipa: 'deː', examples: ['Tag', 'Dose'] },
  { letter: 'E', name: 'E', ipa: 'eː', examples: ['Essen', 'Ente'] },
  { letter: 'F', name: 'F', ipa: 'ɛf', examples: ['Fisch', 'Fenster'] },
  { letter: 'G', name: 'G', ipa: 'ɡeː', examples: ['Garten', 'Glas'] },
  { letter: 'H', name: 'H', ipa: 'haː', examples: ['Haus', 'Hand'] },
  { letter: 'I', name: 'I', ipa: 'iː', examples: ['Igel', 'Ist'] },
  { letter: 'J', name: 'J', ipa: 'jɔt', examples: ['Joghurt', 'Job'] },
  { letter: 'K', name: 'K', ipa: 'kaː', examples: ['Katze', 'Kiste'] },
  { letter: 'L', name: 'L', ipa: 'ɛl', examples: ['Lamm', 'Licht'] },
  { letter: 'M', name: 'M', ipa: 'ɛm', examples: ['Mann', 'Maschine'] },
  { letter: 'N', name: 'N', ipa: 'ɛn', examples: ['Nase', 'Nacht'] },
  { letter: 'O', name: 'O', ipa: 'oː', examples: ['Ofen', 'Ort'] },
  { letter: 'P', name: 'P', ipa: 'peː', examples: ['Pfannkuchen', 'Post'] },
  { letter: 'Q', name: 'Q', ipa: 'kuː', examples: ['Quer', 'Qualität'] },
  { letter: 'R', name: 'R', ipa: 'ɛʁ', examples: ['Rose', 'Reise'] },
  { letter: 'S', name: 'S', ipa: 'ɛs', examples: ['Sonne', 'Schule'] },
  { letter: 'T', name: 'T', ipa: 'teː', examples: ['Tier', 'Tag'] },
  { letter: 'U', name: 'U', ipa: 'uː', examples: ['Uhr', 'Under'] },
  { letter: 'V', name: 'V', ipa: 'faː', examples: ['Vater', 'Vogel'] },
  { letter: 'W', name: 'W', ipa: 'veː', examples: ['Wasser', 'Welt'] },
  { letter: 'X', name: 'X', ipa: 'iks', examples: ['Xylophon', 'Extra'] },
  { letter: 'Y', name: 'Y', ipa: 'ʏpsɪlon', examples: ['Yoghurt', 'Yoga'] },
  { letter: 'Z', name: 'Z', ipa: 'tseːt͡s', examples: ['Zeit', 'Zahn'] },

  // Germanic letters
  { letter: 'Ä', name: 'Ä', ipa: 'ɛː', hindiApprox: 'ए़', examples: ['Mädchen', 'Bäckerei'] },
  { letter: 'Ö', name: 'Ö', ipa: 'øː', hindiApprox: 'ओ़', examples: ['Töchter', 'Löwe'] },
  { letter: 'Ü', name: 'Ü', ipa: 'yː', hindiApprox: 'उ़', examples: ['Lüfte', 'Für'] },
  { letter: 'ß', name: 'Eszett', ipa: 'ɛs', hindiApprox: 'एस', examples: ['Groß', 'Straße'] },
];

export const PRONUNCIATION_DRILLS: PronunciationDrill[] = [
  // Umlauts
  { de: 'Mädchen', hiPronunciation: 'Madchen', level: 'A0', topic: 'Umlauts', hint: 'CH as in cat, not J' },
  { de: 'Löwe', hiPronunciation: 'Lowe', level: 'A1', topic: 'Umlauts', hint: 'Ö with round lips' },
  { de: 'Fenster', hiPronunciation: 'Fenster', level: 'A1', topic: 'Umlauts', hint: 'ä as in bed' },
  { de: 'Hütte', hiPronunciation: 'Hutte', level: 'A1', topic: 'Umlauts', hint: 'ü as whistling O' },

  // Diphthongs
  { de: 'Süden', hiPronunciation: 'Sueden', level: 'A1', topic: 'Diphthongs', hint: 'EU/EI = ay' },
  { de: 'Maus', hiPronunciation: 'Maus', level: 'A1', topic: 'Diphthongs', hint: 'AU = ou' },
  { de: 'heute', hiPronunciation: 'heute', level: 'A1', topic: 'Diphthongs', hint: 'EU/EI = ay' },

  // Consonant clusters
  { de: 'Schloss', hiPronunciation: 'Schloss', level: 'A1', topic: 'Clusters', hint: 'SCH = SH' },
  { de: 'Zug', hiPronunciation: 'Zug', level: 'A1', topic: 'Clusters', hint: 'Z = TS' },
  { de: 'Pferd', hiPronunciation: 'Pferd', level: 'A1', topic: 'Clusters', hint: 'PF = P + F' },
  { de: 'Kind', hiPronunciation: 'Kind', level: 'A1', topic: 'Clusters', hint: 'ND = ND (soft D)' },

  // Long vs short vowels
  { de: 'Staat', hiPronunciation: 'Staat', level: 'A1', topic: 'Vowel Length', hint: 'ai = long A' },
  { de: 'Statte', hiPronunciation: 'Statte', level: 'A1', topic: 'Vowel Length', hint: 'a = short A' },
  { de: 'Sonne', hiPronunciation: 'Sonne', level: 'A1', topic: 'Vowel Length', hint: 'oo = long O' },
  { de: 'Sonne', hiPronunciation: 'Sonne', level: 'A1', topic: 'Vowel Length', hint: 'on = not long' },

  // CH sounds
  { de: 'ich', hiPronunciation: 'isch', level: 'A1', topic: 'CH sounds', hint: 'Soft CH (cat hiss)' },
  { de: 'Bach', hiPronunciation: 'Bak', level: 'A1', topic: 'CH sounds', hint: 'Hard CH (throat scratch)' },
  { de: 'nicht', hiPronunciation: 'nicht', level: 'A1', topic: 'CH sounds', hint: 'CH = K' },

  // W/V, Z sounds
  { de: 'Wasser', hiPronunciation: 'Vasser', level: 'A0', topic: 'W/V', hint: 'W = V' },
  { de: 'Vater', hiPronunciation: 'Water', level: 'A0', topic: 'W/V', hint: 'V = F' },
  { de: 'Zeit', hiPronunciation: 'Zait', level: 'A0', topic: 'Z', hint: 'Z = TS' },

  // Minimal pairs
  { de: 'für', hiPronunciation: 'fur', level: 'A0', topic: 'Minimal Pairs', hint: 'ü as whistling O' },
  { de: 'schön', hiPronunciation: 'Schon', level: 'A0', topic: 'Minimal Pairs', hint: 'ö as round lips' },
  { de: 'Mädchen', hiPronunciation: 'Madchen', level: 'A0', topic: 'Minimal Pairs', hint: 'CH as in cat' },

  // R and pronunciation
  { de: 'rot', hiPronunciation: 'rot', level: 'A0', topic: 'R', hint: 'R = throat gargle' },
  { de: 'Rennen', hiPronunciation: 'Rennen', level: 'A1', topic: 'R', hint: 'R = uvular trill' },
];

export const ALPHABET_WITH_HINTS = ALPHABET.map(letter => ({
  ...letter,
  hint: letter.hindiApprox
    ? `हिन्दी निर्देश: ${letter.hindiApprox}`
    : `IPA: ${letter.ipa}`,
}));