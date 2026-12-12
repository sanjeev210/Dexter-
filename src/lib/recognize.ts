/** Speech Recognition wrapper for German STT */

import type { RecognitionProvider, RecognitionResult, RecognitionError } from '@/types';

type RecognitionEvent = {
  resultIndex: number;
  results: SpeechRecognitionResultList;
};

type SpeechRecognitionConstructor = new () => SpeechRecognition;

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: (event: RecognitionEvent) => void;
  onerror: (event: { error: string; message: string }) => void;
  onend: () => void;
  onstart: () => void;
}

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition: SpeechRecognitionConstructor;
  webkitSpeechRecognition: SpeechRecognitionConstructor;
}

/**
 * Web Speech API implementation of RecognitionProvider
 */
export class WebSpeechRecognitionProvider implements RecognitionProvider {
  private recognition: SpeechRecognition | null = null;
  private _isListening = false;
  private _isSupported = false;

  public onResult: (results: RecognitionResult[]) => void = () => {};
  public onError: (error: RecognitionError) => void = () => {};
  public onEnd: () => void = () => {};

  constructor() {
    this.initRecognition();
  }

  private initRecognition(): void {
    const win = window as WindowWithSpeechRecognition;
    const SpeechRecognition = win.SpeechRecognition ?? win.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      this._isSupported = false;
      return;
    }

    this._isSupported = true;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.lang = 'de-DE';
    this.recognition.maxAlternatives = 5;

    this.recognition.onresult = (event: RecognitionEvent) => {
      const results: RecognitionResult[] = [];
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        for (let j = 0; j < result.length; j++) {
          results.push({
            transcript: result[j].transcript,
            confidence: result[j].confidence,
            isFinal: result.isFinal,
          });
        }
      }
      this.onResult(results);
    };

    this.recognition.onerror = (event: { error: string; message: string }) => {
      this._isListening = false;
      this.onError({
        error: event.error,
        message: this.getErrorMessage(event.error),
      });
    };

    this.recognition.onend = () => {
      this._isListening = false;
      this.onEnd();
    };

    this.recognition.onstart = () => {
      this._isListening = true;
    };
  }

  private getErrorMessage(error: string): string {
    const messages: Record<string, string> = {
      'no-speech': 'No speech detected. Please try again.',
      'aborted': 'Recognition aborted.',
      'audio-capture': 'Microphone not available. Check permissions.',
      'network': 'Network error. Speech recognition requires internet connection.',
      'not-allowed': 'Microphone permission denied. Please enable in browser settings.',
      'service-not-allowed': 'Speech recognition not allowed by browser policy.',
      'bad-grammar': 'Grammar error.',
      'language-not-supported': 'Language not supported.',
    };
    return messages[error] ?? `Recognition error: ${error}`;
  }

  async start(options: {
    lang: string;
    continuous?: boolean;
    interimResults?: boolean;
    maxAlternatives?: number;
  }): Promise<void> {
    if (!this._isSupported || !this.recognition) {
      throw new Error('Speech recognition not supported in this browser');
    }

    if (this._isListening) {
      this.recognition.stop();
    }

    this.recognition.lang = options.lang;
    this.recognition.continuous = options.continuous ?? false;
    this.recognition.interimResults = options.interimResults ?? true;
    this.recognition.maxAlternatives = options.maxAlternatives ?? 5;

    // Check for HTTPS (required for speech recognition)
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
      throw new Error('Speech recognition requires HTTPS');
    }

    try {
      this.recognition.start();
    } catch (e) {
      throw new Error(`Failed to start recognition: ${e}`);
    }
  }

  stop(): void {
    if (this.recognition && this._isListening) {
      this.recognition.stop();
    }
  }

  abort(): void {
    if (this.recognition) {
      this.recognition.abort();
      this._isListening = false;
    }
  }

  isSupported(): boolean {
    return this._isSupported;
  }

  isListening(): boolean {
    return this._isListening;
  }
}

/**
 * Check if speech recognition is supported in current browser
 */
export function isSpeechRecognitionSupported(): boolean {
  const win = window as WindowWithSpeechRecognition;
  return !!(win.SpeechRecognition || win.webkitSpeechRecognition);
}

/**
 * Get browser support info for display
 */
export function getSpeechSupportInfo(): {
  supported: boolean;
  message: string;
  browser: string;
} {
  const ua = navigator.userAgent;
  let browser = 'Unknown';
  if (ua.includes('Chrome')) browser = 'Chrome';
  else if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Safari') && !ua.includes('Chrome')) browser = 'Safari';
  else if (ua.includes('Edge')) browser = 'Edge';
  else if (ua.includes('SamsungBrowser')) browser = 'Samsung Internet';

  const hasApi = isSpeechRecognitionSupported();

  // iOS Safari and Firefox either lack a usable implementation or hide it
  // behind a flag. Report them as unsupported so the mic is hidden gracefully.
  if (browser === 'Safari' || ua.includes('iOS')) {
    return {
      supported: false,
      message: 'Speech recognition not supported on iOS Safari. Use Chrome/Edge on Android or desktop.',
      browser,
    };
  }
  if (browser === 'Firefox') {
    return {
      supported: false,
      message: 'Firefox requires enabling "media.webspeech.recognition.enable" in about:config',
      browser,
    };
  }

  if (!hasApi) {
    return {
      supported: false,
      message: 'Speech recognition not available in this browser.',
      browser,
    };
  }

  if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
    return {
      supported: false,
      message: 'Speech recognition requires HTTPS. Please access via HTTPS or localhost.',
      browser,
    };
  }

  return { supported: true, message: 'Speech recognition available', browser };
}

/**
 * Factory to get recognition provider
 */
export function createRecognitionProvider(): RecognitionProvider | null {
  if (isSpeechRecognitionSupported()) {
    return new WebSpeechRecognitionProvider();
  }
  return null;
}