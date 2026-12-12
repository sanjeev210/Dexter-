import React from 'react';
import { SpeakerHigh } from '@phosphor-icons/react';
import { useLang } from '@/contexts/lang';
import { ALPHABET } from '@/data/alphabet';
import { LangToggle } from '@/components/LangToggle';
import { getSpeechProvider } from '@/lib/speech';
import { hasLetterAudio, letterAudioUrl, playAudioFile } from '@/lib/audio';

export function Alphabet() {
  const { t } = useLang();

  const playLetter = async (letter: string) => {
    if (hasLetterAudio(letter)) {
      const played = await playAudioFile(letterAudioUrl(letter));
      if (played) return;
    }
    getSpeechProvider()
      .speak(letter, { rate: 0.7 })
      .catch(() => {
        // TTS unavailable; ignore.
      });
  };

  return (
    <div className="min-h-screen pb-24 safe-top pt-4 px-4 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('alphabet.title')}</h1>
        <LangToggle />
      </header>

      <p className="text-sm text-gray-500 dark:text-gray-400 text-center px-4">
        {t('alphabet.tapToHear')}
      </p>

      <div
        data-testid="alphabet-grid"
        className="grid grid-cols-3 min-[360px]:grid-cols-4 gap-2"
      >
        {ALPHABET.map(letter => (
          <button
            key={letter.letter}
            type="button"
            onClick={() => playLetter(letter.letter)}
            className="relative aspect-square min-w-0 overflow-hidden card p-1.5 flex flex-col items-center justify-center text-center transition-transform active:scale-95 hover:shadow-card"
            aria-label={`${letter.letter} (${letter.ipa})`}
            data-testid={`alphabet-card-${letter.letter}`}
          >
            <SpeakerHigh
              weight="duotone"
              size={12}
              className="absolute right-1.5 top-1.5 text-navy-400 dark:text-navy-500"
              aria-hidden="true"
            />
            <span className="text-3xl font-bold leading-none text-navy-900 dark:text-navy-50">
              {letter.letter}
            </span>
            <span
              className="mt-1 block max-w-full overflow-hidden text-ellipsis whitespace-nowrap font-mono text-[11px] leading-tight text-navy-500 dark:text-navy-400"
              data-testid={`alphabet-ipa-${letter.letter}`}
            >
              /{letter.ipa}/
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
