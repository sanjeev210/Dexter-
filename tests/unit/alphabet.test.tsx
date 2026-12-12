import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Alphabet } from '@/pages/Alphabet';
import { LangProvider } from '@/contexts/LangContext';
import { ALPHABET } from '@/data/alphabet';

function renderAlphabet() {
  return render(
    <LangProvider>
      <Alphabet />
    </LangProvider>
  );
}

describe('Alphabet screen', () => {
  beforeEach(() => {
    window.innerWidth = 360;
    window.innerHeight = 640;
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('uses a compact square grid with 4 columns at 360px and 3 below that', () => {
    renderAlphabet();

    const grid = screen.getByTestId('alphabet-grid');
    expect(grid.className).toContain('grid-cols-3');
    expect(grid.className).toContain('min-[360px]:grid-cols-4');

    const cards = screen.getAllByTestId(/^alphabet-card-/);
    expect(cards).toHaveLength(ALPHABET.length);

    for (const card of cards) {
      expect(card.className).toContain('aspect-square');
      expect(card.className).toContain('min-w-0');
      expect(card.className).toContain('overflow-hidden');
      expect(card.querySelectorAll('svg')).toHaveLength(1);
    }
  });

  it('keeps long IPA strings on one line without overflow', () => {
    renderAlphabet();

    const ipa = screen.getByTestId('alphabet-ipa-Y');
    expect(ipa.textContent).toBe('/ʏpsɪlon/');
    expect(ipa.className).toContain('whitespace-nowrap');
    expect(ipa.className).toContain('overflow-hidden');
    expect(ipa.className).toContain('text-ellipsis');
  });

  it('falls back to speech synthesis when the letter file is missing', async () => {
    renderAlphabet();

    fireEvent.click(screen.getByTestId('alphabet-card-Y'));

    const speak = vi.mocked(window.speechSynthesis.speak);
    await waitFor(() => expect(speak).toHaveBeenCalledTimes(1));
    expect(speak.mock.calls[0][0].text).toBe('Y');
    expect(speak.mock.calls[0][0].lang).toBe('de-DE');
  });

  it('plays the pre-generated letter file when it loads', async () => {
    const play = vi
      .spyOn(window.HTMLMediaElement.prototype, 'play')
      .mockImplementation(function (this: HTMLMediaElement) {
        queueMicrotask(() => this.dispatchEvent(new Event('ended')));
        return Promise.resolve();
      });

    renderAlphabet();
    fireEvent.click(screen.getByTestId('alphabet-card-Y'));
    await waitFor(() => expect(play).toHaveBeenCalledTimes(1));
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(vi.mocked(window.speechSynthesis.speak)).not.toHaveBeenCalled();
    play.mockRestore();
  });
});
