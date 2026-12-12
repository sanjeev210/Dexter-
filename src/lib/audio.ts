/** Pre-generated German audio for alphabet letters and example words. */

import { ALPHABET } from '@/data/alphabet';

/**
 * Must match slug() in scripts/gen-audio.py, which names the mp3 files.
 */
export function audioSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const letterSlugs = new Set(ALPHABET.map(entry => audioSlug(entry.letter)));
const exampleSlugs = new Set<string>();
for (const entry of ALPHABET) {
  for (const example of entry.examples) {
    exampleSlugs.add(audioSlug(example));
  }
}

function assetUrl(folder: 'letters' | 'examples', slug: string): string {
  return `${import.meta.env.BASE_URL}audio/${folder}/${slug}.mp3`;
}

export function hasLetterAudio(letter: string): boolean {
  return letterSlugs.has(audioSlug(letter));
}

export function hasExampleAudio(text: string): boolean {
  return exampleSlugs.has(audioSlug(text));
}

export function letterAudioUrl(letter: string): string {
  return assetUrl('letters', audioSlug(letter));
}

export function exampleAudioUrl(text: string): string {
  return assetUrl('examples', audioSlug(text));
}

const audioElements = new Map<string, HTMLAudioElement>();
let preloadStarted = false;

function createAudioElement(url: string): HTMLAudioElement {
  const audio = new Audio();
  audio.preload = 'auto';
  audio.src = url;
  audioElements.set(url, audio);
  return audio;
}

/** Create Audio objects for every generated file; call from a user gesture. */
export function preloadAlphabetAudio(): void {
  if (preloadStarted || typeof Audio === 'undefined') return;
  preloadStarted = true;

  for (const slug of letterSlugs) {
    createAudioElement(assetUrl('letters', slug));
  }
  for (const slug of exampleSlugs) {
    createAudioElement(assetUrl('examples', slug));
  }
}

/** Warm the audio cache on the first touch so taps play instantly. */
export function installAudioPreload(): void {
  if (typeof window === 'undefined') return;

  const events = ['pointerdown', 'touchstart', 'keydown'] as const;
  const onFirstTouch = () => {
    events.forEach(event => window.removeEventListener(event, onFirstTouch));
    preloadAlphabetAudio();
  };
  events.forEach(event => window.addEventListener(event, onFirstTouch, { passive: true }));
}

export function stopAudio(): void {
  for (const audio of audioElements.values()) {
    if (!audio.paused) {
      audio.pause();
      audio.currentTime = 0;
    }
  }
}

/**
 * Play a pre-generated file. Resolves true when it played to the end, false
 * when the file is missing/unplayable so the caller can fall back to TTS.
 */
export function playAudioFile(url: string, onEnd?: () => void): Promise<boolean> {
  if (typeof Audio === 'undefined') return Promise.resolve(false);

  const audio = audioElements.get(url) ?? createAudioElement(url);

  for (const [otherUrl, other] of audioElements) {
    if (otherUrl !== url && !other.paused) {
      other.pause();
      other.currentTime = 0;
    }
  }

  return new Promise(resolve => {
    let settled = false;

    const cleanup = () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
    const finish = (played: boolean) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(played);
    };
    const handleEnded = () => {
      onEnd?.();
      finish(true);
    };
    const handleError = () => finish(false);

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    try {
      audio.currentTime = 0;
    } catch {
      // Element has no metadata yet; play() will still start from the beginning.
    }

    const playback = audio.play();
    if (playback && typeof playback.catch === 'function') {
      playback.catch(() => finish(false));
    }
  });
}
