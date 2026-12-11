/** Pronunciation data: minimal pairs, clusters, vowel length */

export interface MinimalPair {
  word1: string;
  word2: string;
  ipa1: string;
  ipa2: string;
  meaning1_en: string;
  meaning2_en: string;
  meaning1_hi: string;
  meaning2_hi: string;
  hint_en: string;
  hint_hi: string;
}

export interface PronunciationCluster {
  name: string;
  description_en: string;
  description_hi: string;
  examples: { word: string; ipa: string; meaning_en: string; meaning_hi: string }[];
}

export const MINIMAL_PAIRS: MinimalPair[] = [
  // Vowel length
  { word1: 'Staat', word2: 'Stadt', ipa1: 'ʃtaːt', ipa2: 'ʃtat',
    meaning1_en: 'state', meaning2_en: 'city',
    meaning1_hi: 'राज्य', meaning2_hi: 'शहर',
    hint_en: 'Long A vs short A', hint_hi: 'लंबा A बनाम छोटा A' },

  { word1: 'Bett', word2: 'Beet', ipa1: 'bɛt', ipa2: 'beːt',
    meaning1_en: 'bed', meaning2_en: 'bed (garden)',
    meaning1_hi: 'बिस्तर', meaning2_hi: 'क्यारी',
    hint_en: 'Short E vs long E', hint_hi: 'छोटा E बनाम लंबा E' },

  // Umlauts
  { word1: 'für', word2: 'fur', ipa1: 'fyːʁ', ipa2: 'fuːʁ',
    meaning1_en: 'for', meaning2_en: 'fur (not a German word)',
    meaning1_hi: 'के लिए', meaning2_hi: '(जर्मन शब्द नहीं)',
    hint_en: 'Ü with round lips', hint_hi: 'Ü होंठ गोल करके' },

  { word1: 'schön', word2: 'schon', ipa1: 'ʃøːn', ipa2: 'ʃoːn',
    meaning1_en: 'beautiful', meaning2_en: 'already',
    meaning1_hi: 'सुंदर', meaning2_hi: 'पहले से',
    hint_en: 'Ö with round lips', hint_hi: 'Ö होंठ गोल करके' },

  { word1: 'Mädchen', word2: 'Maden', ipa1: 'mɛːtçən', ipa2: 'maːdn̩',
    meaning1_en: 'girl', meaning2_en: 'maggots',
    meaning1_hi: 'लड़की', meaning2_hi: 'कीड़े',
    hint_en: 'Ä + ich-Laut', hint_hi: 'Ä + इच-लौट' },

  // CH sounds
  { word1: 'ich', word2: 'isch', ipa1: 'ɪç', ipa2: 'ɪʃ',
    meaning1_en: 'I', meaning2_en: 'not a word',
    meaning1_hi: 'मैं', meaning2_hi: 'शब्द नहीं',
    hint_en: 'Ich-Laut (soft)', hint_hi: 'इच-लौट (नरम)' },

  { word1: 'Bach', word2: 'Bak', ipa1: 'bax', ipa2: 'bak',
    meaning1_en: 'brook', meaning2_en: 'not a word',
    meaning1_hi: 'नाला', meaning2_hi: 'शब्द नहीं',
    hint_en: 'Ach-Laut (hard)', hint_hi: 'आख-लौट (कड़ा)' },

  // W/V
  { word1: 'Wasser', word2: 'Vasser', ipa1: 'vasɐ', ipa2: 'vasɐ',
    meaning1_en: 'water', meaning2_en: 'not a word',
    meaning1_hi: 'पानी', meaning2_hi: 'शब्द नहीं',
    hint_en: 'W = V', hint_hi: 'W = V' },

  { word1: 'Vater', word2: 'Water', ipa1: 'faːtɐ', ipa2: 'vaːtɐ',
    meaning1_en: 'father', meaning2_en: 'water (English)',
    meaning1_hi: 'पिता', meaning2_hi: 'पानी (अंग्रेज़ी)',
    hint_en: 'V = F', hint_hi: 'V = F' },

  // Z
  { word1: 'Zeit', word2: 'Zait', ipa1: 'tsaɪ̯t', ipa2: 'zaɪ̯t',
    meaning1_en: 'time', meaning2_en: 'not a word',
    meaning1_hi: 'समय', meaning2_hi: 'शब्द नहीं',
    hint_en: 'Z = TS', hint_hi: 'Z = TS' },

  // S before vowel
  { word1: 'sehen', word2: 'se-hen', ipa1: 'zeːən', ipa2: 'seːən',
    meaning1_en: 'to see', meaning2_en: 'separated',
    meaning1_hi: 'देखना', meaning2_hi: 'अलग',
    hint_en: 'S before vowel = Z', hint_hi: 'स्वर से पहले S = Z' },

  // IE/EI
  { word1: 'sie', word2: 'sei', ipa1: 'ziː', ipa2: 'zaɪ̯',
    meaning1_en: 'she/they', meaning2_en: 'be (imperative)',
    meaning1_hi: 'वह/वे', meaning2_hi: 'हो (आदेश)',
    hint_en: 'IE = long EE', hint_hi: 'IE = लंबी EE' },

  // Final consonant hardening
  { word1: 'Buch', word2: 'Buck', ipa1: 'buːx', ipa2: 'bʊk',
    meaning1_en: 'book', meaning2_en: 'not a word',
    meaning1_hi: 'किताब', meaning2_hi: 'शब्द नहीं',
    hint_en: 'Final CH vs K', hint_hi: 'अंत में CH बनाम K' },
];

export const PRONUNCIATION_CLUSTERS: PronunciationCluster[] = [
  {
    name: 'Umlauts',
    description_en: 'Ä, Ö, Ü - Front rounded vowels',
    description_hi: 'ए, ओ, उ - सामने के गोल स्वर',
    examples: [
      { word: 'Mädchen', ipa: 'mɛːtçən', meaning_en: 'girl', meaning_hi: 'लड़की' },
      { word: 'Löwe', ipa: 'løːvə', meaning_en: 'lion', meaning_hi: 'शेर' },
      { word: 'für', ipa: 'fyːʁ', meaning_en: 'for', meaning_hi: 'के लिए' },
    ],
  },
  {
    name: 'Diphthongs',
    description_en: 'ei, ai, eu, äu, au',
    description_hi: 'ई, आय, यू, एउ, आउ',
    examples: [
      { word: 'Mein', ipa: 'maɪ̯n', meaning_en: 'my', meaning_hi: 'मेरा' },
      { word: 'Haus', ipa: 'haʊ̯s', meaning_en: 'house', meaning_hi: 'घर' },
      { word: 'Eule', ipa: 'ɔʏ̯lə', meaning_en: 'owl', meaning_hi: 'उल्लू' },
    ],
  },
  {
    name: 'Consonant Clusters',
    description_en: 'sch, ch, pf, tsch, sp, st, qu, ck',
    description_hi: 'श, च, प्फ, च, श्प, श्ट, क्व, क',
    examples: [
      { word: 'Schule', ipa: 'ʃuːlə', meaning_en: 'school', meaning_hi: 'स्कूल' },
      { word: 'Pferd', ipa: 'pfɛʁt', meaning_en: 'horse', meaning_hi: 'घोड़ा' },
      { word: 'Deutsch', ipa: 'dɔʏ̯tʃ', meaning_en: 'German', meaning_hi: 'जर्मन' },
      { word: 'sprechen', ipa: 'ʃpʁɛçn̩', meaning_en: 'to speak', meaning_hi: 'बोलना' },
      { word: 'Stunde', ipa: 'ʃtʊndə', meaning_en: 'hour', meaning_hi: 'घंटा' },
      { word: 'Qualität', ipa: 'kvaliˈtɛːt', meaning_en: 'quality', meaning_hi: 'गुणवत्ता' },
      { word: 'Backen', ipa: 'bakn̩', meaning_en: 'to bake', meaning_hi: 'सेंकना' },
    ],
  },
  {
    name: 'Long vs Short Vowels',
    description_en: 'Double vowel = long, single = short. Followed by h = long.',
    description_hi: 'दोगुना स्वर = लंबा, अकेला = छोटा। H के बाद = लंबा।',
    examples: [
      { word: 'Staat', ipa: 'ʃtaːt', meaning_en: 'state', meaning_hi: 'राज्य' },
      { word: 'Stadt', ipa: 'ʃtat', meaning_en: 'city', meaning_hi: 'शहर' },
      { word: 'Rohr', ipa: 'ʁoːɐ̯', meaning_en: 'pipe', meaning_hi: 'पाइप' },
      { word: 'Tor', ipa: 'toːʁ', meaning_en: 'gate', meaning_hi: 'दरवाज़ा' },
    ],
  },
  {
    name: 'R Pronunciation',
    description_en: 'Uvular trill [ʁ] or vocalized [ɐ] at end of syllable',
    description_hi: 'गले का कंपन [ʁ] या स्वरयुक्त [ɐ] शब्द के अंत में',
    examples: [
      { word: 'rot', ipa: 'ʁoːt', meaning_en: 'red', meaning_hi: 'लाल' },
      { word: 'Bier', ipa: 'biːɐ̯', meaning_en: 'beer', meaning_hi: 'बियर' },
      { word: 'arbeiten', ipa: 'ʁbaɪ̯tn̩', meaning_en: 'to work', meaning_hi: 'काम करना' },
    ],
  },
];