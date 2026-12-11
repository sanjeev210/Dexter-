import React, { useState, useEffect } from 'react';
import { useLang } from '@/contexts/LangContext';
import { ALPHABET, ALPHABET_WITH_HINTS } from '@/data/alphabet';
import { SpeakButton } from '@/components/SpeakButton';
import { LangToggle } from '@/components/LangToggle';

export function Alphabet() {
  const { t, language } = useLang();
  const [showDetails, setShowDetails] = useState<string | null>(null);

  return (
    <div className="min-h-screen pb-24 safe-top pt-4 px-4 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('alphabet.title')}</h1>
        <LangToggle />
      </header>

      <p className="text-sm text-gray-500 dark:text-gray-400 text-center px-4">
        {t('alphabet.tapToHear')}
      </p>

      <div className="grid grid-cols-7 gap-2">
        {ALPHABET_WITH_HINTS.map(letter => (
          <button
            key={letter.letter}
            onClick={() => setShowDetails(showDetails === letter.letter ? null : letter.letter)}
            className={`card p-3 flex flex-col items-center gap-2 transition-all ${
              showDetails === letter.letter
                ? 'ring-2 ring-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'hover:shadow-md'
            }`}
            aria-expanded={showDetails === letter.letter}
          >
            <SpeakButton text={letter.letter} size="md" slow />
            <span className="text-xl font-bold">{letter.letter}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">
              /{letter.ipa}/
            </span>
          </button>
        ))}
      </div>

      {/* Detail Modal/Expansion */}
      {showDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="card w-full max-w-md p-6 relative animate-flip-in">
            <button
              onClick={() => setShowDetails(null)}
              className="absolute top-2 right-2 p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              aria-label="Close"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <line x1="18" y1="6" x2="6" y2="18" strokeWidth="2" />
                <line x1="6" y1="6" x2="18" y2="18" strokeWidth="2" />
              </svg>
            </button>

            <div className="text-center space-y-4">
              <SpeakButton text={showDetails} size="lg" slow />
              <span className="text-5xl font-bold">{showDetails}</span>
              <div className="space-y-2">
                <p className="text-lg font-mono text-gray-600 dark:text-gray-300">
                  /{ALPHABET.find(l => l.letter === showDetails)?.ipa}/
                </p>
                {ALPHABET.find(l => l.letter === showDetails)?.hindiApprox && (
                  <p className="text-lg font-devanagari text-hindi-600 dark:text-hindi-400">
                    {ALPHABET.find(l => l.letter === showDetails)!.hindiApprox}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {t('alphabet.examples')}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {ALPHABET.find(l => l.letter === showDetails)?.examples.map((ex, i) => (
                    <button
                      key={i}
                      onClick={() => setShowDetails(null)}
                      className="btn btn-secondary text-sm"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}