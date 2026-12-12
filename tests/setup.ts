import { vi } from 'vitest';

// happy-dom does not implement SpeechSynthesisUtterance. Provide a minimal
// class so the Web Speech provider can be exercised in unit tests.
class MockSpeechSynthesisUtterance {
  text: string;
  lang = '';
  rate = 1;
  pitch = 1;
  volume = 1;
  voice: SpeechSynthesisVoice | null = null;
  onend: (() => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
  value: MockSpeechSynthesisUtterance,
  writable: true,
});

// Mock SpeechSynthesis. speak() resolves the utterance asynchronously, like a
// real engine does, so awaited speak() calls complete in tests.
const mockSpeechSynthesis = {
  speak: vi.fn((utterance: MockSpeechSynthesisUtterance) => {
    queueMicrotask(() => utterance.onend?.());
  }),
  cancel: vi.fn(),
  getVoices: vi.fn(() => [
    { name: 'Google Deutsch', lang: 'de-DE', voiceURI: 'Google Deutsch' },
    { name: 'Microsoft Hedda', lang: 'de-DE', voiceURI: 'Microsoft Hedda' },
  ]),
  speaking: false,
  pending: false,
  onvoiceschanged: null,
};

Object.defineProperty(window, 'speechSynthesis', {
  value: mockSpeechSynthesis,
  writable: true,
});

// Mock SpeechRecognition
const mockRecognition = {
  continuous: false,
  interimResults: true,
  lang: 'de-DE',
  maxAlternatives: 5,
  start: vi.fn(),
  stop: vi.fn(),
  abort: vi.fn(),
  onresult: null,
  onerror: null,
  onend: null,
  onstart: null,
};

Object.defineProperty(window, 'SpeechRecognition', {
  value: vi.fn(() => mockRecognition),
  writable: true,
});

Object.defineProperty(window, 'webkitSpeechRecognition', {
  value: vi.fn(() => mockRecognition),
  writable: true,
});

// happy-dom cannot load media. Default to a failed load so components take
// their speechSynthesis fallback; individual tests can override play().
Object.defineProperty(window.HTMLMediaElement.prototype, 'play', {
  configurable: true,
  writable: true,
  value: vi.fn(function (this: HTMLMediaElement) {
    this.dispatchEvent(new Event('error'));
    return Promise.reject(new DOMException('Media playback not supported', 'NotSupportedError'));
  }),
});

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
  writable: true,
});

// Mock IntersectionObserver
class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

Object.defineProperty(window, 'IntersectionObserver', {
  value: MockIntersectionObserver,
  writable: true,
});

// Suppress console errors in tests
const originalError = console.error;
console.error = (...args) => {
  if (args[0]?.includes?.('Warning: ReactDOM.render is no longer supported')) return;
  originalError.apply(console, args);
};