import { describe, it, expect, beforeEach, vi } from 'vitest';

interface MockUtterance {
  text: string;
  lang: string;
  rate: number;
  volume: number;
  voice?: SpeechSynthesisVoice | null;
  onend?: (() => void) | null;
}

// Mock SpeechSynthesis
const mockSpeechSynthesis = {
  speak: vi.fn((utterance: MockUtterance) => {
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

describe('Speech Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSpeechSynthesis.speaking = false;
    mockSpeechSynthesis.pending = false;
  });

  it('imports speech and recognition modules', async () => {
    const { WebSpeechProvider } = await import('@/lib/speech');
    const { WebSpeechRecognitionProvider } = await import('@/lib/recognize');
    const { getSpeechSupportInfo, isSpeechRecognitionSupported } = await import('@/lib/recognize');

    const speechProvider = new WebSpeechProvider();
    const recognitionProvider = new WebSpeechRecognitionProvider();

    expect(speechProvider.isSupported()).toBe(true);
    expect(recognitionProvider.isSupported()).toBe(true);
    expect(isSpeechRecognitionSupported()).toBe(true);
    expect(getSpeechSupportInfo()).toBeDefined();
  });

  it('speaks with correct parameters', async () => {
    const { WebSpeechProvider } = await import('@/lib/speech');
    const provider = new WebSpeechProvider();

    await provider.speak('Hallo', { slow: true });

    expect(mockSpeechSynthesis.speak).toHaveBeenCalled();
    const utterance = mockSpeechSynthesis.speak.mock.calls[0][0];
    expect(utterance.text).toBe('Hallo');
    expect(utterance.lang).toBe('de-DE');
    expect(utterance.rate).toBe(0.6);
  });

  it('speaks at normal speed', async () => {
    const { WebSpeechProvider } = await import('@/lib/speech');
    const provider = new WebSpeechProvider();

    await provider.speak('Hallo', { slow: false });

    const utterance = mockSpeechSynthesis.speak.mock.calls[0][0];
    expect(utterance.rate).toBe(1.0);
  });

  it('does not cancel when the engine is idle', async () => {
    const { WebSpeechProvider } = await import('@/lib/speech');
    const provider = new WebSpeechProvider();

    await provider.speak('Hallo');
    await provider.speak('Welt');

    expect(mockSpeechSynthesis.cancel).not.toHaveBeenCalled();
    expect(mockSpeechSynthesis.speak).toHaveBeenCalledTimes(2);
  });

  it('cancels only when something is already speaking', async () => {
    const { WebSpeechProvider } = await import('@/lib/speech');
    const provider = new WebSpeechProvider();

    await provider.speak('Hallo');
    expect(mockSpeechSynthesis.cancel).not.toHaveBeenCalled();

    mockSpeechSynthesis.speaking = true;
    await provider.speak('Welt');

    expect(mockSpeechSynthesis.cancel).toHaveBeenCalledTimes(1);
    expect(mockSpeechSynthesis.speak).toHaveBeenCalledTimes(2);
  });

  it('selects German voice', async () => {
    const { WebSpeechProvider } = await import('@/lib/speech');
    const provider = new WebSpeechProvider();

    await provider.speak('Test');

    const utterance = mockSpeechSynthesis.speak.mock.calls[0][0];
    expect(utterance.voice).toBeDefined();
    expect(utterance.voice?.lang).toBe('de-DE');
    expect(utterance.voice?.name).toBe('Google Deutsch');
  });

  it('resolves the German voice once and caches it', async () => {
    const { WebSpeechProvider } = await import('@/lib/speech');
    const provider = new WebSpeechProvider();
    const voiceLookups = mockSpeechSynthesis.getVoices.mock.calls.length;

    await provider.speak('eins');
    await provider.speak('zwei');
    await provider.speak('drei');

    expect(mockSpeechSynthesis.getVoices).toHaveBeenCalledTimes(voiceLookups);
  });

  it('warms up the engine once with a silent utterance', async () => {
    const { WebSpeechProvider } = await import('@/lib/speech');
    const provider = new WebSpeechProvider();

    provider.warmUp();
    provider.warmUp();

    expect(mockSpeechSynthesis.speak).toHaveBeenCalledTimes(1);
    const utterance = mockSpeechSynthesis.speak.mock.calls[0][0];
    expect(utterance.volume).toBe(0);
    expect(utterance.lang).toBe('de-DE');
  });

  it('honours an explicit rate override', async () => {
    const { WebSpeechProvider } = await import('@/lib/speech');
    const provider = new WebSpeechProvider();

    await provider.speak('Y', { rate: 0.7 });

    const utterance = mockSpeechSynthesis.speak.mock.calls[0][0];
    expect(utterance.rate).toBe(0.7);
  });

  it('detects support', async () => {
    const { isSpeechRecognitionSupported } = await import('@/lib/recognize');
    expect(isSpeechRecognitionSupported()).toBe(true);
  });

  it('creates WebSpeechRecognitionProvider', async () => {
    const { WebSpeechRecognitionProvider } = await import('@/lib/recognize');
    const provider = new WebSpeechRecognitionProvider();
    expect(provider.isSupported()).toBe(true);
  });

  it('starts recognition with correct config', async () => {
    const { WebSpeechRecognitionProvider } = await import('@/lib/recognize');
    const provider = new WebSpeechRecognitionProvider();

    await provider.start({ lang: 'de-DE' });

    expect(mockRecognition.lang).toBe('de-DE');
    expect(mockRecognition.continuous).toBe(false);
    expect(mockRecognition.interimResults).toBe(true);
    expect(mockRecognition.maxAlternatives).toBe(5);
    expect(mockRecognition.start).toHaveBeenCalled();
  });

  it('returns supported for Chrome', async () => {
    const { getSpeechSupportInfo } = await import('@/lib/recognize');
    vi.stubGlobal('navigator', { userAgent: 'Chrome/120.0' });
    const info = getSpeechSupportInfo();
    expect(info.supported).toBe(true);
    expect(info.browser).toBe('Chrome');
  });

  it('returns unsupported for iOS Safari', async () => {
    const { getSpeechSupportInfo } = await import('@/lib/recognize');
    vi.stubGlobal('navigator', { userAgent: 'iPhone Safari/16.0' });
    const info = getSpeechSupportInfo();
    expect(info.supported).toBe(false);
    expect(info.message).toContain('iOS Safari');
  });

  it('returns unsupported for Firefox without flag', async () => {
    const { getSpeechSupportInfo } = await import('@/lib/recognize');
    vi.stubGlobal('navigator', { userAgent: 'Firefox/120.0' });
    const info = getSpeechSupportInfo();
    expect(info.supported).toBe(false);
    expect(info.message).toContain('Firefox');
  });
});