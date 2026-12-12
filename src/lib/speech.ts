/** Speech Synthesis wrapper for German TTS */

import type { AudioProvider } from '@/types';

const GERMAN_LANG = 'de-DE';

/** Preferred German voices, best first. */
const PREFERRED_VOICES = [
  'Google Deutsch',
  'Microsoft Hedda',
  'Google German',
  'Microsoft Stefan',
];

function findGermanVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  for (const name of PREFERRED_VOICES) {
    const voice = voices.find(v => v.name.includes(name) && v.lang.startsWith('de'));
    if (voice) return voice;
  }
  // Fallback: any German voice
  return voices.find(v => v.lang.startsWith('de')) ?? null;
}

/**
 * Web Speech API implementation of AudioProvider
 */
export class WebSpeechProvider implements AudioProvider {
  private synthesis: SpeechSynthesis;
  private voices: SpeechSynthesisVoice[] = [];
  private germanVoice: SpeechSynthesisVoice | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private warmedUp = false;

  constructor() {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      throw new Error('SpeechSynthesis not supported');
    }
    this.synthesis = window.speechSynthesis;

    // Chrome populates voices asynchronously; cache the German voice once it
    // arrives instead of searching on every tap.
    this.synthesis.onvoiceschanged = this.handleVoicesChanged;
    this.handleVoicesChanged();
  }

  private handleVoicesChanged = (): void => {
    this.voices = this.synthesis.getVoices();
    if (!this.germanVoice) {
      this.germanVoice = findGermanVoice(this.voices);
    }
  };

  /**
   * Return the cached German voice, resolving it on first use if the async
   * voiceschanged event has not fired yet.
   */
  private resolveVoice(): SpeechSynthesisVoice | null {
    if (!this.germanVoice) {
      this.handleVoicesChanged();
    }
    return this.germanVoice;
  }

  /**
   * Unlock/initialise the synthesis engine on the first user gesture by
   * speaking a silent utterance. Must be called from a user event handler.
   */
  warmUp(): void {
    if (this.warmedUp) return;
    this.warmedUp = true;

    const utterance = new SpeechSynthesisUtterance(' ');
    utterance.lang = GERMAN_LANG;
    utterance.voice = this.resolveVoice();
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 0;
    this.synthesis.speak(utterance);
  }

  async speak(text: string, options?: { slow?: boolean; rate?: number; onEnd?: () => void }): Promise<void> {
    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = GERMAN_LANG;
      utterance.rate = options?.rate ?? (options?.slow ? 0.6 : 1.0);
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      const voice = this.resolveVoice();
      if (voice) utterance.voice = voice;

      this.currentUtterance = utterance;

      utterance.onend = () => {
        this.currentUtterance = null;
        options?.onEnd?.();
        resolve();
      };

      utterance.onerror = (event) => {
        this.currentUtterance = null;
        // Ignore interruption errors
        if (event.error === 'interrupted') {
          resolve();
        } else {
          reject(new Error(`Speech synthesis error: ${event.error}`));
        }
      };

      // Only flush the queue when something is actually playing. Calling
      // cancel() unconditionally made Chrome drop the new utterance and wait
      // for the engine to settle (the 3-4s delay).
      if (this.synthesis.speaking) {
        this.synthesis.cancel();
        // Chrome drops an utterance queued in the same tick as cancel(), so
        // give the engine one tick to reset before speaking.
        setTimeout(() => this.synthesis.speak(utterance), 0);
      } else {
        this.synthesis.speak(utterance);
      }
    });
  }

  cancel(): void {
    this.synthesis.cancel();
    this.currentUtterance = null;
  }

  getVoices(): SpeechSynthesisVoice[] {
    return [...this.voices];
  }

  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }
}

/**
 * Future: Recorded audio provider (for higher quality)
 */
export interface RecordedAudioManifest {
  [wordId: string]: {
    normal: string; // URL
    slow: string;   // URL
  };
}

export class RecordedAudioProvider implements AudioProvider {
  private manifest: RecordedAudioManifest;
  private baseUrl: string;
  private currentAudio: HTMLAudioElement | null = null;

  constructor(manifest: RecordedAudioManifest, baseUrl = '') {
    this.manifest = manifest;
    this.baseUrl = baseUrl;
  }

  async speak(_text: string, _options?: { slow?: boolean; rate?: number; onEnd?: () => void }): Promise<void> {
    return new Promise(resolve => {
      this.cancel();

      // In a real implementation, we'd look up the word ID from text
      // For now, this is a placeholder for future use
      console.warn('RecordedAudioProvider not fully implemented - falling back to WebSpeech');
      resolve();
    });
  }

  cancel(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
  }

  getVoices(): SpeechSynthesisVoice[] {
    return [];
  }

  isSupported(): boolean {
    return true;
  }
}

let sharedProvider: WebSpeechProvider | null = null;

/**
 * Single shared provider so the German voice is selected and cached once per
 * session instead of once per component.
 */
export function getSpeechProvider(): WebSpeechProvider {
  if (!sharedProvider) {
    sharedProvider = new WebSpeechProvider();
  }
  return sharedProvider;
}

/**
 * Factory to get the best available provider
 */
export function createAudioProvider(): AudioProvider {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    return getSpeechProvider();
  }
  throw new Error('No audio provider available');
}

/**
 * Warm the engine up on the first user touch so the first tap speaks without
 * the browser's initialisation pause. Called from main.tsx.
 */
export function installSpeechWarmup(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const events = ['pointerdown', 'touchstart', 'keydown'] as const;
  const onFirstTouch = () => {
    events.forEach(event => window.removeEventListener(event, onFirstTouch));
    try {
      getSpeechProvider().warmUp();
    } catch {
      // TTS unavailable; speaking will be a no-op.
    }
  };
  events.forEach(event => window.addEventListener(event, onFirstTouch, { passive: true }));
}

/**
 * Hook for React components to use TTS
 */
export function useSpeech() {
  const getProvider = (): AudioProvider => getSpeechProvider();

  const speak = (text: string, slow?: boolean) => {
    return getProvider().speak(text, { slow });
  };

  const cancel = () => {
    getProvider().cancel();
  };

  const isSupported = () => {
    return getProvider().isSupported();
  };

  return { speak, cancel, isSupported, getVoices: () => getProvider().getVoices() };
}
