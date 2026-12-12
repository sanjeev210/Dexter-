#!/usr/bin/env node
// Build vocabulary from open sources
// This is a template - data-engineer agent will implement

import { writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface RawWord {
  lemma: string;
  pos: string;
  gender?: string;
  ipa?: string;
  plural?: string;
  perfekt?: string;
  frequency?: number;
}

export type { RawWord };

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

async function main() {
  console.log('Building vocabulary...');

  // TODO: Download Kaikki Wiktionary dump
  // TODO: Download Leipzig frequency lists
  // TODO: Parse and filter
  // TODO: Assign CEFR levels
  // TODO: Enrich with IPA, plurals, perfekt
  // TODO: Generate example sentences
  // TODO: Write JSON files per level

  const levels = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'] as const;
  const targetCounts = { A0: 300, A1: 800, A2: 1200, B1: 1800, B2: 1700, C1: 1200 } as const;

  for (const level of levels) {
    // Placeholder - replace with actual data
    const words = generatePlaceholderWords(level, targetCounts[level]);
    writeFileSync(resolve(__dirname, `../src/data/levels/${level.toLowerCase()}.json`), JSON.stringify(words, null, 2));
    console.log(`Generated ${level}: ${words.length} words`);
  }

  console.log('Vocabulary build complete!');
}

function generatePlaceholderWords(level: string, count: number): Word[] {
  const words: Word[] = [];
  for (let i = 0; i < count; i++) {
    words.push({
      id: `${level.toLowerCase()}_word_${i}`,
      lemma: `Word${i}`,
      article: 'das',
      pos: 'noun',
      plural: `Word${i}s`,
      ipa: 'vɔʁt',
      level: level as 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1',
      topic: 'general',
      meaning_en: `word ${i}`,
      meaning_hi: `शब्द ${i}`,
      example_de: `Das ist Word${i}.`,
      example_en: `This is word ${i}.`,
      example_hi: `यह शब्द ${i} है।`,
      tags: [],
      needs_review: true,
    });
  }
  return words;
}

main().catch(console.error);