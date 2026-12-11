#!/usr/bin/env node
// Validate vocabulary JSON files

import { readFileSync, readdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface Word {
  id: string;
  lemma: string;
  article: 'der' | 'die' | 'das' | 'null';
  pos: string;
  plural?: string;
  perfekt?: string;
  separable?: boolean;
  irregular?: boolean;
  ipa: string;
  level: 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  topic: string;
  meaning_en: string;
  meaning_hi: string;
  example_de: string;
  example_en: string;
  example_hi: string;
  tags: string[];
  needs_review: boolean;
}

const REQUIRED_FIELDS = ['id', 'lemma', 'article', 'pos', 'ipa', 'level', 'topic', 'meaning_en', 'meaning_hi', 'example_de', 'example_en', 'example_hi', 'tags', 'needs_review'];
const VALID_ARTICLES = ['der', 'die', 'das', 'null'];
const VALID_LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
const NOUN_POS = ['noun'];
const VERB_POS = ['verb'];

function validate() {
  const levelsDir = resolve(__dirname, '../src/data/levels');
  const files = readdirSync(levelsDir).filter((f: string) => f.endsWith('.json'));

  let totalErrors = 0;
  let totalWords = 0;
  const levelCounts: Record<string, number> = {};

  for (const file of files) {
    const level = file.replace('.json', '').toUpperCase();
    const content = readFileSync(resolve(levelsDir, file), 'utf-8');
    const words: Word[] = JSON.parse(content);

    console.log(`\nValidating ${file} (${words.length} words)...`);
    levelCounts[level] = words.length;
    totalWords += words.length;

    const errors = validateWords(words, level);
    if (errors.length > 0) {
      console.log(`  ❌ ${errors.length} errors:`);
      for (const err of errors) {
        console.log(`    - ${err}`);
        totalErrors++;
      }
    } else {
      console.log(`  ✅ Valid`);
    }
  }

  console.log('\n=== Summary ===');
  console.log(`Total words: ${totalWords}`);
  console.log(`Total errors: ${totalErrors}`);
  console.log('\nLevel counts:');
  for (const [level, count] of Object.entries(levelCounts)) {
    console.log(`  ${level}: ${count}`);
  }

  if (totalErrors > 0) {
    process.exit(1);
  }
}

function validateWords(words: Word[], level: string): string[] {
  const errors: string[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const prefix = `${level}[${i}] (${word.id})`;

    // Required fields
    for (const field of REQUIRED_FIELDS) {
      if (!(field in word) || word[field as keyof Word] === undefined) {
        errors.push(`${prefix}: Missing required field "${field}"`);
      }
    }

    // Duplicate IDs
    if (seenIds.has(word.id)) {
      errors.push(`${prefix}: Duplicate ID`);
    }
    seenIds.add(word.id);

    // Article validation
    if (!VALID_ARTICLES.includes(word.article)) {
      errors.push(`${prefix}: Invalid article "${word.article}"`);
    }

    // Level validation
    if (!VALID_LEVELS.includes(word.level)) {
      errors.push(`${prefix}: Invalid level "${word.level}"`);
    } else if (word.level !== level) {
      errors.push(`${prefix}: Level mismatch (file: ${level}, word: ${word.level})`);
    }

    // Nouns must have plural
    if (NOUN_POS.includes(word.pos) && !word.plural) {
      errors.push(`${prefix}: Noun missing plural`);
    }

    // Verbs must have perfekt
    if (VERB_POS.includes(word.pos) && !word.perfekt) {
      errors.push(`${prefix}: Verb missing perfekt`);
    }

    // IPA format (basic check)
    if (word.ipa && !/^\/.*\/$/.test(word.ipa) && !/^[a-zɐɛɪʏøːˈˌʃçxŋpfʦ]+$/.test(word.ipa.replace(/[\/\s]/g, ''))) {
      // Just warn, don't error
    }

    // Meaning fields not empty
    if (!word.meaning_en?.trim()) errors.push(`${prefix}: Empty meaning_en`);
    if (!word.meaning_hi?.trim()) errors.push(`${prefix}: Empty meaning_hi`);
    if (!word.example_de?.trim()) errors.push(`${prefix}: Empty example_de`);
    if (!word.example_en?.trim()) errors.push(`${prefix}: Empty example_en`);
    if (!word.example_hi?.trim()) errors.push(`${prefix}: Empty example_hi`);

    // Tags array
    if (!Array.isArray(word.tags)) {
      errors.push(`${prefix}: tags must be array`);
    }

    // needs_review boolean
    if (typeof word.needs_review !== 'boolean') {
      errors.push(`${prefix}: needs_review must be boolean`);
    }
  }

  return errors;
}

validate();