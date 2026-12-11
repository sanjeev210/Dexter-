/** FlexSearch index for vocabulary search */

import FlexSearch from 'flexsearch';
import type { Word, SearchResult, Level, POS } from '@/types';

interface SearchIndex {
  index: FlexSearch.Index;
  words: Map<string, Word>;
}

let searchIndex: SearchIndex | null = null;

/**
 * Create and populate FlexSearch index
 */
export function createSearchIndex(words: Word[]): SearchIndex {
  const index = new FlexSearch.Index({
    tokenize: 'forward',
    resolution: 9,
  });

  // Add all words
  for (const word of words) {
    index.add(word.id, `${word.lemma} ${word.meaning_en} ${word.meaning_hi} ${word.example_de}`);
  }

  const wordMap = new Map(words.map(w => [w.id, w]));

  return { index, words: wordMap };
}

/**
 * Initialize search index (call once at app start)
 */
export async function initSearch(words: Word[]): Promise<void> {
  searchIndex = createSearchIndex(words);
}

/**
 * Search words with filters
 */
export function search(
  query: string,
  options?: {
    level?: Level;
    pos?: POS;
    limit?: number;
  }
): SearchResult[] {
  if (!searchIndex || !query.trim()) return [];

  const { level, pos, limit = 20 } = options ?? {};

  // Search
  const results = searchIndex.index.search(query, limit);

  // Filter and enrich
  const filtered = results
    .map(id => searchIndex!.words.get(id as string))
    .filter((w): w is Word => w !== undefined)
    .filter(w => {
      if (level && w.level !== level) return false;
      if (pos && w.pos !== pos) return false;
      return true;
    })
    .slice(0, limit);

  return filtered.map(w => ({
    word: w,
    score: 1, // Simplified - would need proper scoring
    matchedFields: ['lemma'],
  }));
}

/**
 * Search by lemma prefix (for autocomplete)
 */
export function searchPrefix(prefix: string, limit = 10): Word[] {
  if (!searchIndex || !prefix.trim()) return [];

  const results = searchIndex.index.search(prefix, limit);

  return results
    .map(id => searchIndex!.words.get(id as string))
    .filter((w): w is Word => w !== undefined);
}

/**
 * Get words by level
 */
export function getWordsByLevel(level: Level): Word[] {
  if (!searchIndex) return [];
  return Array.from(searchIndex.words.values()).filter(w => w.level === level);
}

/**
 * Get words by topic
 */
export function getWordsByTopic(topic: string): Word[] {
  if (!searchIndex) return [];
  return Array.from(searchIndex.words.values()).filter(w => w.topic === topic);
}

/**
 * Get all topics
 */
export function getTopics(): string[] {
  if (!searchIndex) return [];
  const topics = new Set<string>();
  for (const word of searchIndex.words.values()) {
    topics.add(word.topic);
  }
  return Array.from(topics).sort();
}

/**
 * Check if index is ready
 */
export function isSearchReady(): boolean {
  return searchIndex !== null;
}

/**
 * Web Worker version for off-main-thread search
 */
export const searchWorkerCode = `
import { FlexSearch } from 'flexsearch';

let index = null;
let words = new Map();

self.onmessage = function(e) {
  const { type, payload } = e.data;
  
  switch (type) {
    case 'init':
      index = new FlexSearch.Index({
        tokenize: 'forward',
        resolution: 9,
      });
      for (const word of payload) {
        index.add(word.id, \`\${word.lemma} \${word.meaning_en} \${word.meaning_hi} \${word.example_de}\`);
        words.set(word.id, word);
      }
      self.postMessage({ type: 'ready' });
      break;
      
    case 'search':
      if (!index) return;
      const results = index.search(payload.query, payload.limit || 20);
      const filtered = results
        .map(id => words.get(id))
        .filter(w => w && (!payload.filter || payload.filter(w)));
      self.postMessage({ type: 'results', payload: filtered });
      break;
      
    case 'prefix':
      if (!index) return;
      const prefixResults = index.search(payload.prefix, payload.limit || 10);
      self.postMessage({ type: 'prefixResults', payload: prefixResults.map(id => words.get(id)) });
      break;
  }
};
`;