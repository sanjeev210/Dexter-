import React, { useState, useEffect } from 'react';
import { useLang } from '@/contexts/lang';
import { useSettings } from '@/contexts/settings';
import type { Word } from '@/types';
import { SpeakButton } from './SpeakButton';
import { AiExplain } from './AiExplain';
import { getSpeechProvider } from '@/lib/speech';

interface FlashcardProps {
  word: Word;
  onGrade: (grade: 0 | 1 | 3 | 5) => void;
  isLast?: boolean;
  autoPlayAudio?: boolean;
}

export function Flashcard({ word, onGrade, isLast, autoPlayAudio = false }: FlashcardProps) {
  const { t, language } = useLang();
  const { settings } = useSettings();
  const [flipped, setFlipped] = useState(false);

  // Auto-play audio when card appears
  useEffect(() => {
    if (autoPlayAudio && !flipped) {
      const timer = setTimeout(() => {
        // Speak the word
        try {
          getSpeechProvider()
            .speak(word.lemma, { slow: settings.ttsSpeed === 'slow' })
            .catch(() => {});
        } catch {
          // Speech synthesis unavailable; autoplay is best-effort.
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [word, autoPlayAudio, flipped, settings.ttsSpeed]);

  const handleFlip = () => {
    setTimeout(() => {
      setFlipped(true);
    }, 200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!flipped) handleFlip();
    } else if (flipped) {
      const grades: Record<string, 0 | 1 | 3 | 5> = {
        '1': 0, // Again
        '2': 1, // Hard
        '3': 3, // Good
        '4': 5, // Easy
      };
      if (grades[e.key]) {
        onGrade(grades[e.key]);
      }
    }
  };

  return (
    <div
      className="w-full max-w-md mx-auto perspective-1000"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={t('flashcard.flip')}
    >
      <div
        className={`relative w-full aspect-[4/3] cursor-pointer transition-transform duration-500 preserve-3d ${
          flipped ? 'rotate-y-180' : ''
        }`}
        onClick={handleFlip}
      >
        {/* Front */}
        <div className="absolute w-full h-full backface-hidden card flex flex-col items-center justify-center p-8">
          <div className="text-center">
            {word.article && (
              <span className="inline-block px-3 py-1 rounded-full text-sm font-semibold mb-6 bg-navy-100 text-navy-800 dark:bg-navy-900 dark:text-navy-200">
                {word.article}
              </span>
            )}
            <p className="text-5xl font-bold mb-3 text-navy-900 dark:text-navy-100 font-display">{word.lemma}</p>
            <p className="text-xl text-navy-500 dark:text-navy-400 font-mono mb-6">/{word.ipa}/</p>
            <SpeakButton text={word.lemma} />
            <p className="mt-6 text-sm text-navy-500 dark:text-navy-400">
              {t('flashcard.flip')} <kbd className="px-2 py-0.5 bg-navy-100 dark:bg-navy-800 rounded">Space</kbd>
            </p>
          </div>
        </div>

        {/* Back */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180 card flex flex-col items-center justify-center p-8">
          <div className="text-center space-y-3">
            <div>
              <p className="text-sm font-medium text-navy-500 dark:text-navy-400 uppercase tracking-wider mb-1">
                {t('flashcard.meaning')}
              </p>
              <p className="text-2xl font-semibold text-navy-900 dark:text-navy-100">
                {language === 'hi' ? word.meaning_hi : word.meaning_en}
              </p>
            </div>

            <div className="w-full">
              <AiExplain word={word} />
            </div>

            {word.example_de && (
              <div className="text-left">
                <p className="text-sm font-medium text-navy-500 dark:text-navy-400 uppercase tracking-wider mb-1">
                  {t('flashcard.example')}
                </p>
                <p className="italic text-navy-600 dark:text-navy-300">
                  {language === 'hi' ? word.example_hi : word.example_en}
                </p>
                {language === 'hi' && settings.showHindiPronunciation && word.example_hi && (
                  <p className="text-sm text-amber-600 dark:text-amber-400 font-devanagari mt-1">
                    {word.example_hi}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-2 mt-4 pt-4 border-t border-navy-200 dark:border-navy-700">
              <button
                onClick={() => onGrade(0)}
                className="btn btn-danger flex-1 min-w-[70px] transition-transform duration-100 active:scale-95"
                disabled={isLast}
              >
                {t('flashcard.again')}
              </button>
              <button
                onClick={() => onGrade(1)}
                className="btn btn-warning flex-1 min-w-[70px] transition-transform duration-100 active:scale-95"
                disabled={isLast}
              >
                {t('flashcard.hard')}
              </button>
              <button
                onClick={() => onGrade(3)}
                className="btn btn-primary flex-1 min-w-[70px] transition-transform duration-100 active:scale-95"
                disabled={isLast}
              >
                {t('flashcard.good')}
              </button>
              <button
                onClick={() => onGrade(5)}
                className="btn btn-success flex-1 min-w-[70px] transition-transform duration-100 active:scale-95"
                disabled={isLast}
              >
                {t('flashcard.easy')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}