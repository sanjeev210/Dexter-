import React, { useState, useEffect } from 'react';
import { useLang } from '@/contexts/LangContext';
import { useSettings } from '@/contexts/SettingsContext';
import type { Word } from '@/types';
import { SpeakButton } from './SpeakButton';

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
  const [frontVisible, setFrontVisible] = useState(true);

  // Auto-play audio when card appears
  useEffect(() => {
    if (autoPlayAudio && !flipped) {
      const timer = setTimeout(() => {
        // Speak the word
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(word.lemma);
          utterance.lang = 'de-DE';
          utterance.rate = settings.ttsSpeed === 'slow' ? 0.6 : 1.0;
          window.speechSynthesis.speak(utterance);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [word, autoPlayAudio, flipped, settings.ttsSpeed]);

  const handleFlip = () => {
    setFrontVisible(false);
    setTimeout(() => {
      setFlipped(true);
      setFrontVisible(true);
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
        className={`relative w-full aspect-[4/3] cursor-pointer transition-transform duration-400 preserve-3d ${
          flipped ? 'rotate-y-180' : ''
        }`}
        onClick={handleFlip}
      >
        {/* Front */}
        <div className="absolute w-full h-full backface-hidden card flex flex-col items-center justify-center p-6">
          <div className="text-center">
            {word.article !== 'null' && (
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-4 ${{
                der: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
                die: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
                das: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
              }[word.article]}`}>
              {word.article}
            </span>
            )}
            <p className="text-3xl font-bold mb-2">{word.lemma}</p>
            <p className="text-lg text-gray-500 dark:text-gray-400 font-mono mb-4">/{word.ipa}/</p>
            <SpeakButton text={word.lemma} />
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              {t('flashcard.flip')} <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded">Space</kbd>
            </p>
          </div>
        </div>

        {/* Back */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180 card flex flex-col items-center justify-center p-6">
          <div className="text-center space-y-3">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                {t('flashcard.meaning')}
              </p>
              <p className="text-xl font-semibold">
                {language === 'hi' ? word.meaning_hi : word.meaning_en}
              </p>
            </div>

            {word.example_de && (
              <div className="text-left">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                  {t('flashcard.example')}
                </p>
                <p className="italic text-gray-600 dark:text-gray-300">
                  {language === 'hi' ? word.example_hi : word.example_en}
                </p>
                {language === 'hi' && settings.showHindiPronunciation && word.example_hi && (
                  <p className="text-sm text-hindi-600 dark:text-hindi-400 font-devanagari mt-1">
                    {word.example_hi}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => onGrade(0)}
                className="btn btn-danger flex-1 min-w-[70px]"
                disabled={isLast}
              >
                {t('flashcard.again')}
              </button>
              <button
                onClick={() => onGrade(1)}
                className="btn btn-warning flex-1 min-w-[70px]"
                disabled={isLast}
              >
                {t('flashcard.hard')}
              </button>
              <button
                onClick={() => onGrade(3)}
                className="btn btn-primary flex-1 min-w-[70px]"
                disabled={isLast}
              >
                {t('flashcard.good')}
              </button>
              <button
                onClick={() => onGrade(5)}
                className="btn btn-success flex-1 min-w-[70px]"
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