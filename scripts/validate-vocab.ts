#!/usr/bin/env node
// Validate vocabulary JSON files against the shared schema.

import { readFileSync, readdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { validateLevelFiles, type LevelFile } from '../src/lib/vocabSchema';
import type { Level } from '../src/types';

const __dirname = dirname(fileURLToPath(import.meta.url));
const levelsDir = resolve(__dirname, '../src/data/levels');
const TARGETS: Record<Level, number> = {
  A0: 300,
  A1: 800,
  A2: 1200,
  B1: 1800,
  B2: 1700,
  C1: 1200,
};

function main(): void {
  const files = readdirSync(levelsDir)
    .filter(file => file.endsWith('.json'))
    .sort();

  const levelFiles: LevelFile[] = [];
  for (const file of files) {
    const level = file.replace('.json', '').toUpperCase() as Level;
    const content = readFileSync(resolve(levelsDir, file), 'utf-8');
    let words: unknown;
    try {
      words = JSON.parse(content);
    } catch (error) {
      console.error(`❌ ${file}: invalid JSON (${(error as Error).message})`);
      process.exitCode = 1;
      continue;
    }
    console.log(`Validating ${file}...`);
    levelFiles.push({ level, words });
  }

  const { errors, warnings, counts } = validateLevelFiles(levelFiles);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  console.log('\n=== Summary ===');
  console.log(`Total words: ${total}`);
  console.log('Level counts:');
  for (const level of Object.keys(TARGETS) as Level[]) {
    const count = counts[level] ?? 0;
    const target = TARGETS[level];
    const mark = count >= target ? '✅' : '⚠️';
    console.log(`  ${level}: ${count} / ${target} ${mark}`);
  }

  if (warnings.length > 0) {
    console.log(`\n⚠️  ${warnings.length} warning(s):`);
    for (const warning of warnings) console.log(`  - ${warning}`);
  }

  if (errors.length > 0) {
    console.log(`\n❌ ${errors.length} error(s):`);
    for (const error of errors) console.log(`  - ${error}`);
    process.exitCode = 1;
  } else {
    console.log('\n✅ Vocabulary is valid.');
  }
}

main();
