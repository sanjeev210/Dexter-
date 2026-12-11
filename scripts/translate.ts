#!/usr/bin/env node
// Batch translate vocabulary to Hindi
// Uses LibreTranslate (self-hosted) or Google Translate API

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface Word {
  id: string;
  lemma: string;
  article: string;
  pos: string;
  plural?: string;
  perfekt?: string;
  separable?: boolean;
  irregular?: boolean;
  ipa: string;
  level: string;
  topic: string;
  meaning_en: string;
  meaning_hi: string;
  example_de: string;
  example_en: string;
  example_hi: string;
  tags: string[];
  needs_review: boolean;
}

const TRANSLATE_API = process.env.TRANSLATE_API || 'https://libretranslate.de/translate';
const BATCH_SIZE = 50;
const DELAY_MS = 100; // Rate limiting

async function translateText(text: string, targetLang = 'hi'): Promise<string> {
  try {
    const response = await fetch(TRANSLATE_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        q: text,
        source: 'en',
        target: targetLang,
        format: 'text',
      }),
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    return data.translatedText || text;
  } catch (error) {
    console.error(`Translation failed for "${text}":`, error);
    return text; // Return original on failure
  }
}

async function translateBatch(texts: string[]): Promise<string[]> {
  const results: string[] = [];
  for (let i = 0; i < texts.length; i++) {
    const translated = await translateText(texts[i]);
    results.push(translated);
    // Rate limiting
    if (i < texts.length - 1) await new Promise(r => setTimeout(r, DELAY_MS));
  }
  return results;
}

async function main() {
  const levelsDir = resolve(__dirname, '../src/data/levels');
  const levels = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];

  for (const level of levels) {
    const filePath = resolve(levelsDir, `${level.toLowerCase()}.json`);
    const words: Word[] = JSON.parse(readFileSync(filePath, 'utf-8'));

    console.log(`\nTranslating ${level} (${words.length} words)...`);

    // Collect texts to translate
    const toTranslate: { word: Word; field: 'meaning_hi' | 'example_en' | 'example_hi'; text: string }[] = [];

    for (const word of words) {
      // Only translate if empty or needs_review
      if (!word.meaning_hi || word.needs_review) {
        toTranslate.push({ word, field: 'meaning_hi', text: word.meaning_en });
      }
      if (!word.example_en || word.needs_review) {
        toTranslate.push({ word, field: 'example_en', text: word.example_de });
      }
      if (!word.example_hi || word.needs_review) {
        toTranslate.push({ word, field: 'example_hi', text: word.example_en || word.example_de });
      }
    }

    if (toTranslate.length === 0) {
      console.log(`  Nothing to translate`);
      continue;
    }

    console.log(`  Translating ${toTranslate.length} texts in batches...`);

    // Process in batches
    for (let i = 0; i < toTranslate.length; i += BATCH_SIZE) {
      const batch = toTranslate.slice(i, i + BATCH_SIZE);
      const texts = batch.map(t => t.text);
      const translated = await translateBatch(texts);

      for (let j = 0; j < batch.length; j++) {
        batch[j].word[batch[j].field] = translated[j];
        batch[j].word.needs_review = true; // Flag for linguist review
      }

      console.log(`    Batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(toTranslate.length / BATCH_SIZE)} done`);
    }

    // Write back
    writeFileSync(filePath, JSON.stringify(words, null, 2));
    console.log(`  ✅ Saved ${level}`);
  }

  console.log('\n✅ Translation complete!');
  console.log('⚠️  All translated entries marked needs_review=true for linguist verification');
}

main().catch(console.error);