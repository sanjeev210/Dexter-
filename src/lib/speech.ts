/** Speech Synthesis wrapper for German TTS */

import type { AudioProvider } from '@/types';

/**
 * Web Speech API implementation of AudioProvider
 */
export class WebSpeechProvider implements AudioProvider {
  private synthesis: SpeechSynthesis;
  private voices: SpeechSynthesisVoice[] = [];
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private voiceLoaded = false;

  constructor() {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      throw new Error('SpeechSynthesis not supported');
    }
    this.synthesis = window.speechSynthesis;
    this.loadVoices();
  }

  private loadVoices(): void {
    this.voices = this.synthesis.getVoices();
    this.voiceLoaded = true;

    // Chrome loads voices asynchronously
    if (this.voices.length === 0) {
      this.synthesis.onvoiceschanged = () => {
        this.voices = this.synthesis.getVoices();
        this.voiceLoaded = true;
      };
    }
  }

  /**
   * Get the best German voice
   */
  private getGermanVoice(): SpeechSynthesisVoice | null {
    // Preferred voices in order
    const preferred = [
      'Google Deutsch',
      'Microsoft Hedda',
      'Google German',
      'Microsoft Stefan',
    ];

    for (const name of preferred) {
      const voice = this.voices.find(v => v.name.includes(name) && v.lang.startsWith('de'));
      if (voice) return voice;
    }

    // Fallback: any German voice
    return this.voices.find(v => v.lang.startsWith('de')) ?? null;
  }

  async speak(text: string, options?: { slow?: boolean; onEnd?: () => void }): Promise<void> {
    return new Promise((resolve, reject) => {
      // Cancel any ongoing speech
      this.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'de-DE';
      utterance.rate = options?.slow ? 0.6 : 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      const voice = this.getGermanVoice();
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

      // iOS Safari requires user interaction before speaking
      // If we're not in a user gesture, this will queue
      this.synthesis.speak(utterance);
    });
  }

  cancel(): void {
    // Always clear the queue; this is harmless when nothing is speaking and
    // guarantees a fresh utterance even if the engine state is stale.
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

  async speak(_text: string, _options?: { slow?: boolean; onEnd?: () => void }): Promise<void> {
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

/**
 * Factory to get the best available provider
 */
export function createAudioProvider(): AudioProvider {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    return new WebSpeechProvider();
  }
  throw new Error('No audio provider available');
}

/**
 * Hook for React components to use TTS
 */
export function useSpeech() {
  let provider: AudioProvider | null = null;

  const getProvider = (): AudioProvider => {
    if (!provider) {
      provider = createAudioProvider();
    }
    return provider;
  };

  const speak = (text: string, slow?: boolean) => {
    return getProvider().speak(text, { slow });
  };

  const cancel = () => {
    provider?.cancel();
  };

  const isSupported = () => {
    return getProvider().isSupported();
  };

  return { speak, cancel, isSupported, getVoices: () => getProvider().getVoices() };
}