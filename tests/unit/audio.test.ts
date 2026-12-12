import { describe, expect, it, vi } from 'vitest';
import {
  audioSlug,
  exampleAudioUrl,
  hasExampleAudio,
  hasLetterAudio,
  letterAudioUrl,
  playAudioFile,
} from '@/lib/audio';

describe('audio file helpers', () => {
  it('slugifies the same way as scripts/gen-audio.py', () => {
    expect(audioSlug('Ä')).toBe('ae');
    expect(audioSlug('Ö')).toBe('oe');
    expect(audioSlug('Ü')).toBe('ue');
    expect(audioSlug('ß')).toBe('ss');
    expect(audioSlug('Café')).toBe('cafe');
    expect(audioSlug('Qualität')).toBe('qualitaet');
    expect(audioSlug('Mädchen')).toBe('maedchen');
    expect(audioSlug('Straße')).toBe('strasse');
  });

  it('knows which generated files exist', () => {
    for (const letter of ['A', 'Q', 'X', 'Z', 'Ä', 'Ö', 'Ü', 'ß']) {
      expect(hasLetterAudio(letter)).toBe(true);
    }
    expect(hasLetterAudio('🍎')).toBe(false);

    for (const word of ['Apfel', 'Café', 'Mädchen', 'Straße', 'Für']) {
      expect(hasExampleAudio(word)).toBe(true);
    }
    expect(hasExampleAudio('Hallo')).toBe(false);
  });

  it('builds urls under the app base path', () => {
    const base = import.meta.env.BASE_URL;
    expect(letterAudioUrl('Ä')).toBe(`${base}audio/letters/ae.mp3`);
    expect(exampleAudioUrl('Straße')).toBe(`${base}audio/examples/strasse.mp3`);
  });

  it('resolves true when playback ends', async () => {
    const play = vi
      .spyOn(window.HTMLMediaElement.prototype, 'play')
      .mockImplementation(function (this: HTMLMediaElement) {
        queueMicrotask(() => this.dispatchEvent(new Event('ended')));
        return Promise.resolve();
      });
    const onEnd = vi.fn();

    await expect(playAudioFile('/audio/examples/apfel.mp3', onEnd)).resolves.toBe(true);
    expect(onEnd).toHaveBeenCalledTimes(1);

    play.mockRestore();
  });

  it('resolves false when the file cannot be played', async () => {
    await expect(playAudioFile('/audio/examples/does-not-exist.mp3')).resolves.toBe(false);
  });
});
