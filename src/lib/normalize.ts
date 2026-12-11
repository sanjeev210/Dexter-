/** Answer normalization for German vocabulary checking */

// Umlaut and sharp S mappings
const UMLAUT_MAP: Record<string, string> = {
  'ä': 'ae',
  'ö': 'oe',
  'ü': 'ue',
  'ß': 'ss',
  'Ä': 'Ae',
  'Ö': 'Oe',
  'Ü': 'Ue',
};

const REVERSE_UMLAUT_MAP: Record<string, string> = {
  'ae': 'ä',
  'oe': 'ö',
  'ue': 'ü',
  'ss': 'ß',
  'Ae': 'Ä',
  'Oe': 'Ö',
  'Ue': 'Ü',
};

/**
 * Normalize a string for comparison:
 * - Lowercase
 * - Trim whitespace
 * - Normalize umlauts (both directions)
 * - Remove punctuation
 * - Collapse multiple spaces
 */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[.,!?;:()\[\]{}""''–—]/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Normalize German text with umlaut handling:
 * Converts ä/ö/ü/ß to ae/oe/ue/ss for comparison
 */
export function normalizeGerman(text: string): string {
  let normalized = normalize(text);
  // Replace umlauts with ASCII equivalents
  for (const [umlaut, ascii] of Object.entries(UMLAUT_MAP)) {
    normalized = normalized.replace(new RegExp(umlaut, 'g'), ascii);
  }
  return normalized;
}

/**
 * Check if two German strings match with tolerance for:
 * - Case differences
 * - Whitespace differences
 * - ä/ö/ü/ß vs ae/oe/ue/ss
 * - Article prefixes (der/die/das + space)
 */
export function answersMatch(expected: string, given: string): boolean {
  const normExpected = normalizeGerman(expected);
  const normGiven = normalizeGerman(given);

  // Direct match after normalization
  if (normExpected === normGiven) return true;

  // Try stripping articles from both
  const strippedExpected = stripArticle(normExpected);
  const strippedGiven = stripArticle(normGiven);
  if (strippedExpected === strippedGiven) return true;

  return false;
}

/**
 * Remove German article prefix (der/die/das + space)
 */
function stripArticle(text: string): string {
  return text.replace(/^(der|die|das)\s+/, '');
}

/**
 * Extract article from a German noun phrase
 */
export function extractArticle(text: string): { article: 'der' | 'die' | 'das' | null; remainder: string } {
  const match = text.trim().match(/^(der|die|das)\s+(.+)$/i);
  if (match) {
    return { article: match[1].toLowerCase() as 'der' | 'die' | 'das', remainder: match[2] };
  }
  return { article: null, remainder: text.trim() };
}

/**
 * Normalize for article quiz: just the article
 */
export function normalizeArticle(text: string): 'der' | 'die' | 'das' | 'null' {
  const { article } = extractArticle(text);
  return article ?? 'null';
}

/**
 * Get all acceptable variants of a German word
 * (for generating distractors or checking)
 */
export function getVariants(word: string): string[] {
  const variants = new Set<string>();
  const normalized = normalizeGerman(word);
  variants.add(normalized);
  variants.add(normalize(word));

  // Add with/without articles
  const { article, remainder } = extractArticle(normalized);
  if (article) {
    variants.add(remainder);
    variants.add(normalizeGerman(remainder));
  }

  // Add with umlauts expanded
  for (const [umlaut, ascii] of Object.entries(UMLAUT_MAP)) {
    if (normalized.includes(umlaut)) {
      variants.add(normalized.replace(new RegExp(umlaut, 'g'), ascii));
    }
  }

  return Array.from(variants);
}

/**
 * Check if answer is "close" (small typo)
 * Uses Levenshtein distance on normalized strings
 */
export function isCloseMatch(expected: string, given: string, maxDistance = 2): boolean {
  const normExpected = normalizeGerman(expected);
  const normGiven = normalizeGerman(given);
  return levenshteinDistance(normExpected, normGiven) <= maxDistance;
}

/**
 * Levenshtein distance implementation
 */
export function levenshteinDistance(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

/**
 * Similarity ratio (0-1) based on Levenshtein
 */
export function similarityRatio(a: string, b: string): number {
  const distance = levenshteinDistance(a, b);
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - distance / maxLen;
}