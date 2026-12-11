import React from 'react';
import { useLang } from '@/contexts/LangContext';
import { useSettings } from '@/contexts/SettingsContext';
import type { Word } from '@/types';
import { SpeakButton } from './SpeakButton';

interface WordCardProps {
  word: Word;
  showArticle?: boolean;
  showMeaning?: boolean;
  showExample?: boolean;
  showIPA?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

const articleColors = {
  der: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  die: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
  das: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  null: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
};

const sizeClasses = {
  sm: 'text-sm p-2 gap-1',
  md: 'text-base p-3 gap-2',
  lg: 'text-lg p-4 gap-3',
};

export function WordCard({
  word,
  showArticle = true,
  showMeaning = true,
  showExample = true,
  showIPA = true,
  size = 'md',
  onClick,
}: WordCardProps) {
  const { t, language } = useLang();
  const { settings } = useSettings();

  return (
    <button
      onClick={onClick}
      className={`card w-full text-left transition-shadow hover:shadow-md ${sizeClasses[size]} ${onClick ? 'cursor-pointer' : ''}`}
      disabled={!onClick}
    >
      <div className="flex items-start gap-2">
        {showArticle && word.article !== 'null' && (
          <span className={`px-2 py-0.5 rounded text-xs font-semibold shrink-0 ${articleColors[word.article]}`}>
            {word.article}
          </span>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-semibold truncate">{word.lemma}</span>
            {showIPA && (
              <span className="text-xs text-gray-500 dark:text-gray-400 font-mono shrink-0">
                /{word.ipa}/
              </span>
            )}
          </div>

          {showMeaning && (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
              {language === 'hi' ? word.meaning_hi : word.meaning_en}
            </p>
          )}

          {showExample && word.example_de && (
            <p className="mt-2 text-sm italic text-gray-500 dark:text-gray-400 line-clamp-2">
              {language === 'hi' ? word.example_hi : word.example_en}
            </p>
          )}

          {showExample && word.example_de && language === 'hi' && settings.showHindiPronunciation && (
            <p className="mt-1 text-xs text-hindi-600 dark:text-hindi-400 font-devanagari">
              {word.example_hi}
            </p>
          )}
        </div>

        <SpeakButton text={word.lemma} size="sm" />
      </div>

      {word.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {word.tags.slice(0, 3).map(tag => (
            <span key={tag} className="px-1.5 py-0.5 text-xs rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
              {tag}
            </span>
          ))}
        </div>
      )}
    </button>
  );
}