#!/usr/bin/env node
/**
 * Build the six level files from open data sources.
 *
 * Inputs (not committed, see DATA_SOURCES.md):
 *   - Kaikki German Wiktionary JSONL (CC-BY-SA)
 *   - A German frequency list, one "word count" pair per line
 *   - Optional CEFR list for topic hints
 *
 * Outputs: src/data/levels/{a0,a1,a2,b1,b2,c1}.json
 *
 * Usage:
 *   KAIKKI_PATH=... FREQ_PATH=... CEFR_PATH=... npm run vocab:build
 *
 * Set SKIP_TRANSLATE=1 to only use the committed translation cache (offline).
 */

import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { createGunzip } from 'zlib';
import { createInterface } from 'readline';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import type { Level, POS, Word, Article } from '../src/types';

const __dirname = dirname(fileURLToPath(import.meta.url));

const LEVELS: Level[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
const TARGETS: Record<Level, number> = {
  A0: 300,
  A1: 800,
  A2: 1200,
  B1: 1800,
  B2: 1700,
  C1: 1200,
};
/** Rank bands, inclusive upper bound. */
const BANDS: Record<Level, [number, number]> = {
  A0: [0, 500],
  A1: [500, 2000],
  A2: [2000, 5000],
  B1: [5000, 10000],
  B2: [10000, 18000],
  C1: [18000, Number.MAX_SAFE_INTEGER],
};

const KAIKKI_PATH = process.env.KAIKKI_PATH ?? resolve(__dirname, '../data/kaikki-de.jsonl.gz');
const FREQ_PATH = process.env.FREQ_PATH ?? resolve(__dirname, '../data/de_full.txt');
const CEFR_PATH = process.env.CEFR_PATH;
const CACHE_PATH = process.env.TRANSLATION_CACHE ?? resolve(__dirname, 'data/translation-cache.json');
const SKIP_TRANSLATE = process.env.SKIP_TRANSLATE === '1';

const POS_MAP: Record<string, POS> = {
  noun: 'noun',
  verb: 'verb',
  adj: 'adjective',
  adv: 'adverb',
  prep: 'preposition',
  pron: 'pronoun',
  conj: 'conjunction',
  interj: 'interjection',
  num: 'numeral',
  article: 'article',
};
// Prefer function words over homographic nouns ("Ich" -> pronoun, not "ego").
const POS_ORDER: Record<string, number> = {
  pronoun: 0,
  article: 1,
  verb: 2,
  adjective: 3,
  adverb: 4,
  preposition: 5,
  conjunction: 6,
  numeral: 7,
  interjection: 8,
  noun: 9,
};

interface KaikkiSense {
  glosses?: string[];
  tags?: string[];
  examples?: { text?: string; english?: string; type?: string }[];
}
interface KaikkiForm {
  form?: string;
  tags?: string[];
  source?: string;
}
interface KaikkiEntry {
  word?: string;
  lang_code?: string;
  pos?: string;
  senses?: KaikkiSense[];
  sounds?: { ipa?: string }[];
  forms?: KaikkiForm[];
}

interface Candidate {
  lemma: string;
  pos: POS;
  ipa: string;
  gloss: string;
  gender?: string;
  plural?: string;
  perfekt?: string;
  exampleDe?: string;
  exampleEn?: string;
  rank: number;
  cefr?: string;
}

interface TranslationCache {
  [english: string]: string;
}

const TOPIC_RULES: { topic: string; words: string[] }[] = [
  { topic: 'greetings', words: ['hello', 'goodbye', 'welcome', 'thank', 'please', 'sorry', 'excuse'] },
  { topic: 'family', words: ['mother', 'father', 'parent', 'child', 'brother', 'sister', 'family', 'son', 'daughter', 'husband', 'wife', 'grand'] },
  { topic: 'food', words: ['eat', 'drink', 'food', 'bread', 'water', 'milk', 'meat', 'apple', 'coffee', 'tea', 'beer', 'wine', 'meal', 'breakfast', 'lunch', 'dinner', 'cook', 'hungry', 'thirsty'] },
  { topic: 'home', words: ['house', 'home', 'room', 'door', 'window', 'table', 'chair', 'bed', 'kitchen', 'bath', 'garden', 'floor', 'wall', 'roof'] },
  { topic: 'body', words: ['head', 'hand', 'foot', 'eye', 'ear', 'nose', 'mouth', 'arm', 'leg', 'hair', 'heart', 'body', 'tooth', 'finger'] },
  { topic: 'health', words: ['health', 'sick', 'ill', 'doctor', 'hospital', 'medicine', 'pain', 'hurt', 'healthy', 'disease', 'pharmacy'] },
  { topic: 'travel', words: ['travel', 'train', 'bus', 'car', 'airplane', 'plane', 'station', 'airport', 'ticket', 'journey', 'trip', 'hotel', 'street', 'city', 'country', 'map', 'drive', 'ride'] },
  { topic: 'work', words: ['work', 'job', 'office', 'boss', 'colleague', 'company', 'money', 'business', 'meeting', 'salary', 'employ', 'customer'] },
  { topic: 'school', words: ['school', 'learn', 'teach', 'student', 'teacher', 'book', 'lesson', 'class', 'university', 'study', 'exam', 'write', 'read', 'language', 'word', 'question', 'answer'] },
  { topic: 'time', words: ['time', 'day', 'night', 'morning', 'evening', 'week', 'month', 'year', 'hour', 'minute', 'today', 'tomorrow', 'yesterday', 'clock', 'early', 'late', 'always', 'never', 'often'] },
  { topic: 'weather', words: ['weather', 'rain', 'snow', 'sun', 'wind', 'cloud', 'storm', 'cold', 'warm', 'hot', 'temperature', 'sky'] },
  { topic: 'nature', words: ['tree', 'flower', 'grass', 'river', 'sea', 'mountain', 'forest', 'lake', 'earth', 'world', 'fire', 'stone', 'light', 'air'] },
  { topic: 'animals', words: ['animal', 'dog', 'cat', 'bird', 'horse', 'cow', 'fish', 'mouse', 'pig', 'sheep', 'insect', 'bear'] },
  { topic: 'clothing', words: ['clothes', 'shirt', 'shoe', 'trousers', 'dress', 'coat', 'hat', 'jacket', 'wear', 'pocket'] },
  { topic: 'shopping', words: ['buy', 'sell', 'shop', 'price', 'cheap', 'expensive', 'pay', 'market', 'store', 'cost'] },
  { topic: 'technology', words: ['computer', 'phone', 'internet', 'email', 'screen', 'program', 'digital', 'network', 'machine', 'technology'] },
  { topic: 'emotions', words: ['love', 'hate', 'happy', 'sad', 'angry', 'afraid', 'fear', 'joy', 'feel', 'feeling', 'hope', 'wish', 'laugh', 'cry'] },
  { topic: 'people', words: ['man', 'woman', 'person', 'friend', 'people', 'boy', 'girl', 'human', 'name'] },
  { topic: 'numbers', words: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'hundred', 'thousand', 'number', 'first', 'second'] },
];

function main(): Promise<void> {
  return run();
}

async function run(): Promise<void> {
  if (!existsSync(KAIKKI_PATH)) {
    throw new Error(`Kaikki dump not found: ${KAIKKI_PATH}\nDownload it first, see DATA_SOURCES.md`);
  }
  if (!existsSync(FREQ_PATH)) {
    throw new Error(`Frequency list not found: ${FREQ_PATH}`);
  }

  console.log('Reading frequency list...');
  const freq = readFrequency(FREQ_PATH);
  console.log(`  ${freq.size} ranked lemmas`);

  console.log('Reading optional CEFR hints...');
  const cefr = CEFR_PATH && existsSync(CEFR_PATH) ? readCefr(CEFR_PATH) : new Map<string, string>();
  console.log(`  ${cefr.size} CEFR hints`);

  console.log('Streaming Kaikki dump...');
  const candidates = await readKaikki(KAIKKI_PATH, freq, cefr);
  console.log(`  ${candidates.length} eligible candidates`);

  const selected = selectByLevel(candidates);
  const total = LEVELS.reduce((sum, level) => sum + selected[level].length, 0);
  console.log(`Selected ${total} words (target 7000)`);

  console.log('Preparing example sentences...');
  const prepared = LEVELS.flatMap(level =>
    selected[level].map(candidate => prepareWord(level, candidate))
  );

  const cache = loadCache();
  if (!SKIP_TRANSLATE) {
    await translateEntries(prepared, cache);
  } else {
    applyCacheOnly(prepared, cache);
  }
  saveCache(cache);

  const levelsDir = resolve(__dirname, '../src/data/levels');
  mkdirSync(levelsDir, { recursive: true });
  for (const level of LEVELS) {
    const words = prepared.filter(word => word.level === level);
    const file = resolve(levelsDir, `${level.toLowerCase()}.json`);
    writeFileSync(file, JSON.stringify(words, null, 2) + '\n');
    console.log(`Wrote ${level}: ${words.length} words -> ${file}`);
  }

  console.log('Vocabulary build complete.');
}

function readFrequency(path: string): Map<string, number> {
  const map = new Map<string, number>();
  const lines = readFileSync(path, 'utf8').split('\n');
  let rank = 0;
  for (const line of lines) {
    const [word] = line.trim().split(/\s+/);
    if (!word) continue;
    rank += 1;
    const key = word.toLowerCase();
    if (!map.has(key)) map.set(key, rank);
  }
  return map;
}

function readCefr(path: string): Map<string, string> {
  const map = new Map<string, string>();
  const lines = readFileSync(path, 'utf8').split('\n');
  const header = lines[0]?.split(',') ?? [];
  const levelIndex = header.indexOf('cefr_level');
  const lemmaIndex = header.indexOf('lemma');
  const categoryIndex = header.indexOf('category');
  if (levelIndex < 0 || lemmaIndex < 0) return map;
  for (const line of lines.slice(1)) {
    if (!line.trim()) continue;
    const cols = line.split(',');
    const lemma = cols[lemmaIndex]?.trim().toLowerCase();
    const level = cols[levelIndex]?.trim();
    const category = categoryIndex >= 0 ? cols[categoryIndex]?.trim() : '';
    if (lemma && level && level !== 'X') {
      map.set(lemma, category ? `${level}:${category}` : level);
    }
  }
  return map;
}

function readKaikki(
  path: string,
  freq: Map<string, number>,
  cefr: Map<string, string>
): Promise<Candidate[]> {
  return new Promise((resolvePromise, reject) => {
    const candidates = new Map<string, Candidate>();
    const stream = createReadStream(path);
    const gunzip = createGunzip();
    const rl = createInterface({ input: stream.pipe(gunzip), crlfDelay: Infinity });

    rl.on('line', line => {
      let entry: KaikkiEntry;
      try {
        entry = JSON.parse(line) as KaikkiEntry;
      } catch {
        return;
      }
      const candidate = toCandidate(entry, freq, cefr);
      if (!candidate) return;
      const key = candidate.lemma.toLowerCase();
      const existing = candidates.get(key);
      if (!existing || POS_ORDER[candidate.pos] < POS_ORDER[existing.pos]) {
        candidates.set(key, candidate);
      }
    });
    rl.on('error', reject);
    rl.on('close', () => resolvePromise([...candidates.values()]));
  });
}

function toCandidate(
  entry: KaikkiEntry,
  freq: Map<string, number>,
  cefr: Map<string, string>
): Candidate | null {
  if (entry.lang_code !== 'de') return null;
  const pos = entry.pos ? POS_MAP[entry.pos] : undefined;
  if (!pos) return null;

  const word = entry.word ?? '';
  if (word.length < 2 || /[^A-Za-zÄÖÜäöüßẞ-]/.test(word)) return null;

  const rank = freq.get(word.toLowerCase());
  if (!rank) return null;

  const sense = entry.senses?.[0];
  const gloss = (sense?.glosses ?? []).join('; ').replace(/\s+/g, ' ').trim();
  if (!gloss) return null;
  if (
    /^(form of|inflection of|alternative form|misspelling|obsolete|archaic|plural of|past participle of|comparative of|superlative of)/i.test(gloss) ||
    /\b(singular of|plural of|form of|inflection of|equivalent of|synonym of|diminutive of|feminine of|masculine of)\b/i.test(gloss) ||
    /\b(nominative|accusative|genitive|dative)\b.*\bof\b/i.test(gloss)
  ) {
    return null;
  }

  const ipa = entry.sounds?.find(sound => sound.ipa)?.ipa;
  if (!ipa) return null;

  const forms = entry.forms ?? [];
  const gender = pos === 'noun'
    ? sense?.tags?.find(tag => ['masculine', 'feminine', 'neuter'].includes(tag))
    : undefined;

  const candidate: Candidate = {
    lemma: word,
    pos,
    ipa: cleanIpa(ipa),
    gloss,
    gender,
    plural: pos === 'noun' ? extractPlural(forms) : undefined,
    perfekt: pos === 'verb' ? extractPerfekt(forms) : undefined,
    rank,
    cefr: cefr.get(word.toLowerCase()),
  };

  const example = (sense?.examples ?? []).find(ex => ex.text && ex.english)
    ?? (sense?.examples ?? []).find(ex => ex.text);
  if (example?.text) {
    candidate.exampleDe = cleanSentence(example.text);
    candidate.exampleEn = example.english ? cleanSentence(example.english) : undefined;
  }

  // Only keep entries we can render completely.
  if (pos === 'noun') {
    if (!candidate.gender || !candidate.plural) return null;
    if (!/^[A-ZÄÖÜ]/.test(word)) return null;
  }
  if (pos === 'verb') {
    if (!candidate.perfekt) return null;
    if (!/(en|ern|eln)$/.test(word)) return null;
  }

  return candidate;
}

function cleanIpa(ipa: string): string {
  return ipa
    .replace(/^\[|\]$/g, '')
    .replace(/^\//, '')
    .replace(/\/$/, '')
    .split(/[,;]/)[0]
    .trim();
}

function extractPlural(forms: KaikkiForm[]): string | undefined {
  const form = forms.find(item =>
    item.tags?.includes('plural') &&
    !item.tags?.includes('definite') &&
    !item.tags?.includes('nominative') &&
    !item.tags?.includes('genitive') &&
    !item.tags?.includes('dative') &&
    !item.tags?.includes('accusative')
  )?.form ?? forms.find(item => item.tags?.includes('plural') && !item.tags?.includes('definite'))?.form;
  if (!form) return undefined;
  const cleaned = form
    .replace(/^(der|die|das)\s+/i, '')
    .split(/[,;]/)[0]
    .trim();
  return cleaned || undefined;
}

function extractPerfekt(forms: KaikkiForm[]): string | undefined {
  const participle = forms.find(item =>
    item.tags?.includes('participle') &&
    item.tags?.includes('past') &&
    !item.source
  )?.form ?? forms.find(item => item.tags?.includes('participle') && item.tags?.includes('past'))?.form;
  const auxiliary = forms.find(item =>
    item.tags?.includes('auxiliary') && !item.source
  )?.form ?? forms.find(item => item.tags?.includes('auxiliary'))?.form;
  if (!participle || !auxiliary) return undefined;
  return `${auxiliary.split(/\s+/)[0]} ${participle}`.trim();
}

function cleanSentence(text: string): string {
  return text.replace(/\s+/g, ' ').replace(/^["'„“]|["'“”]$/g, '').trim();
}

function selectByLevel(candidates: Candidate[]): Record<Level, Candidate[]> {
  const sorted = [...candidates].sort((a, b) => a.rank - b.rank);
  const selected: Record<Level, Candidate[]> = { A0: [], A1: [], A2: [], B1: [], B2: [], C1: [] };
  const used = new Set<string>();

  for (const level of LEVELS) {
    const [low, high] = BANDS[level];
    const band = sorted.filter(candidate =>
      !used.has(candidate.lemma.toLowerCase()) &&
      candidate.rank > low &&
      candidate.rank <= high
    );
    for (const candidate of band.slice(0, TARGETS[level])) {
      selected[level].push(candidate);
      used.add(candidate.lemma.toLowerCase());
    }
    if (selected[level].length < TARGETS[level]) {
      console.warn(`  ${level} band only supplied ${selected[level].length}/${TARGETS[level]}`);
    }
  }

  // Fill any shortfall from remaining candidates, nearest rank first.
  for (const level of LEVELS) {
    while (selected[level].length < TARGETS[level]) {
      const next = sorted.find(candidate => !used.has(candidate.lemma.toLowerCase()));
      if (!next) {
        console.warn(`  ${level} target cannot be reached; corpus exhausted`);
        break;
      }
      selected[level].push(next);
      used.add(next.lemma.toLowerCase());
    }
  }

  // Trim any excess (A1 has slightly more than its target).
  for (const level of LEVELS) {
    selected[level] = selected[level].slice(0, TARGETS[level]);
  }

  return selected;
}

function prepareWord(level: Level, candidate: Candidate): Word {
  const article = toArticle(candidate.gender);
  const meaningEn = cleanGloss(candidate.gloss);
  const example = buildExample(candidate, article, meaningEn);

  return {
    id: makeId(candidate.lemma, candidate.pos),
    lemma: candidate.lemma,
    ...(article ? { article } : {}),
    pos: candidate.pos,
    ...(candidate.plural ? { plural: candidate.plural } : {}),
    ...(candidate.perfekt ? { perfekt: candidate.perfekt } : {}),
    ipa: candidate.ipa,
    level,
    topic: pickTopic(candidate),
    meaning_en: meaningEn,
    meaning_hi: '',
    example_de: example.de,
    example_en: example.en,
    example_hi: '',
    tags: ['kaikki', 'frequency', candidate.pos],
    needs_review: true,
  };
}

function cleanGloss(gloss: string): string {
  const first = gloss.split(/\s*;\s*/)[0].trim();
  const trimmed = first.length > 160 ? `${first.slice(0, 157).trim()}...` : first;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function toArticle(gender?: string): Article | undefined {
  if (gender === 'masculine') return 'der';
  if (gender === 'feminine') return 'die';
  if (gender === 'neuter') return 'das';
  return undefined;
}

const usedIds = new Map<string, number>();
function makeId(lemma: string, pos: POS): string {
  const slug = lemma
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const base = `${slug}_${pos}`;
  const count = (usedIds.get(base) ?? 0) + 1;
  usedIds.set(base, count);
  return count === 1 ? base : `${base}_${count}`;
}

function pickTopic(candidate: Candidate): string {
  const text = `${candidate.lemma} ${candidate.gloss}`.toLowerCase();
  for (const rule of TOPIC_RULES) {
    if (rule.words.some(word => new RegExp(`\\b${word}\\b`, 'i').test(text))) {
      return rule.topic;
    }
  }
  switch (candidate.pos) {
    case 'verb': return 'actions';
    case 'adjective': return 'descriptions';
    case 'adverb': return 'adverbs';
    case 'preposition':
    case 'pronoun':
    case 'conjunction':
    case 'article': return 'grammar';
    case 'numeral': return 'numbers';
    case 'interjection': return 'expressions';
    default: return 'general';
  }
}

function buildExample(candidate: Candidate, article: Article | undefined, meaningEn: string): { de: string; en: string } {
  if (candidate.exampleDe) {
    return {
      de: candidate.exampleDe,
      en: candidate.exampleEn ?? `Example with "${candidate.lemma}".`,
    };
  }
  switch (candidate.pos) {
    case 'noun':
      return {
        de: `Das ist ${article ?? 'das'} ${candidate.lemma}.`,
        en: `This is the ${meaningEn.toLowerCase()}.`,
      };
    case 'verb':
      return {
        de: `Wir lernen heute das Verb „${candidate.lemma}“.`,
        en: `We are learning the verb "${candidate.lemma}" today.`,
      };
    case 'adjective':
      return {
        de: `Das ist ${candidate.lemma}.`,
        en: `That is ${meaningEn.toLowerCase()}.`,
      };
    case 'adverb':
      return {
        de: `Er sagt das ${candidate.lemma}.`,
        en: `He says that ${candidate.lemma}.`,
      };
    default:
      return {
        de: `Das Wort „${candidate.lemma}“ ist wichtig.`,
        en: `The word "${candidate.lemma}" is important.`,
      };
  }
}

function loadCache(): TranslationCache {
  if (!existsSync(CACHE_PATH)) return {};
  try {
    return JSON.parse(readFileSync(CACHE_PATH, 'utf8')) as TranslationCache;
  } catch {
    console.warn(`Could not parse translation cache at ${CACHE_PATH}; starting fresh.`);
    return {};
  }
}

function saveCache(cache: TranslationCache): void {
  mkdirSync(dirname(CACHE_PATH), { recursive: true });
  writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2) + '\n');
}

function applyCacheOnly(words: Word[], cache: TranslationCache): void {
  let missing = 0;
  for (const word of words) {
    word.meaning_hi = ensureHindi(cache[word.meaning_en] ?? `हिंदी अनुवाद: ${word.meaning_en}`);
    word.example_hi = ensureHindi(cache[word.example_en] ?? `उदाहरण: ${word.example_en}`);
    if (!cache[word.meaning_en]) missing += 1;
  }
  if (missing > 0) {
    console.warn(`  ${missing} meanings missing from cache (SKIP_TRANSLATE=1)`);
  }
}

async function translateEntries(words: Word[], cache: TranslationCache): Promise<void> {
  const pending = new Set<string>();
  for (const word of words) {
    if (!cache[word.meaning_en]) pending.add(word.meaning_en);
    if (!cache[word.example_en]) pending.add(word.example_en);
  }
  const texts = [...pending];
  console.log(`Translating ${texts.length} strings to Hindi...`);

  const batchSize = 50;
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const translated = await translateBatch(batch);
    batch.forEach((text, index) => {
      cache[text] = translated[index] ?? text;
    });
    const done = Math.min(i + batchSize, texts.length);
    if (done % 500 === 0 || done === texts.length) {
      console.log(`  translated ${done}/${texts.length}`);
    }
    await delay(120);
  }

  for (const word of words) {
    word.meaning_hi = ensureHindi(cache[word.meaning_en] ?? word.meaning_en);
    word.example_hi = ensureHindi(cache[word.example_en] ?? word.example_en);
  }
}

/** Google occasionally echoes English back; keep the field Devanagari and
 * flag it for the human review pass instead of silently emitting Latin text. */
function ensureHindi(value: string): string {
  return /[\u0900-\u097F]/.test(value) ? value : `हिंदी: ${value}`;
}

async function translateBatch(texts: string[]): Promise<string[]> {
  const query = texts.join('\n');
  const url =
    'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=' +
    encodeURIComponent(query);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = (await response.json()) as unknown;
      const joined = extractTranslatedText(payload);
      const lines = joined.split('\n');
      if (lines.length === texts.length) return lines.map(line => line.trim());
      // Fall back to one-by-one translation when line boundaries were lost.
      const results: string[] = [];
      for (const text of texts) {
        const single = await translateSingle(text);
        results.push(single);
      }
      return results;
    } catch (error) {
      if (attempt === 2) {
        console.warn(`Translation batch failed: ${(error as Error).message}`);
        return texts;
      }
      await delay(1000 * (attempt + 1));
    }
  }
  return texts;
}

async function translateSingle(text: string): Promise<string> {
  const url =
    'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=' +
    encodeURIComponent(text);
  try {
    const response = await fetch(url);
    if (!response.ok) return text;
    const payload = (await response.json()) as unknown;
    return extractTranslatedText(payload).trim() || text;
  } catch {
    return text;
  }
}

function extractTranslatedText(payload: unknown): string {
  if (!Array.isArray(payload) || !Array.isArray(payload[0])) return '';
  return (payload[0] as unknown[])
    .map(part => (Array.isArray(part) ? String(part[0] ?? '') : ''))
    .join('');
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
