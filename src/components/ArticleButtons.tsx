import React from 'react';
import { GenderFemale, GenderMale, GenderNeuter } from '@phosphor-icons/react';
import { useLang } from '@/contexts/lang';

interface ArticleButtonsProps {
  onSelect: (article: 'der' | 'die' | 'das') => void;
  disabled?: boolean;
  showResult?: boolean;
  correctArticle?: 'der' | 'die' | 'das';
  userAnswer?: 'der' | 'die' | 'das' | null;
}

const articles = [
  { value: 'der' as const, color: 'blue', icon: GenderMale },
  { value: 'die' as const, color: 'pink', icon: GenderFemale },
  { value: 'das' as const, color: 'green', icon: GenderNeuter },
] as const;

const colorClasses = {
  blue: 'bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-200 dark:hover:bg-blue-800 border-blue-300 dark:border-blue-700',
  pink: 'bg-pink-100 text-pink-800 hover:bg-pink-200 dark:bg-pink-900 dark:text-pink-200 dark:hover:bg-pink-800 border-pink-300 dark:border-pink-700',
  green: 'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900 dark:text-green-200 dark:hover:bg-green-800 border-green-300 dark:border-green-700',
};

const correctColorClasses = {
  blue: 'bg-blue-500 text-white border-blue-500',
  pink: 'bg-pink-500 text-white border-pink-500',
  green: 'bg-green-500 text-white border-green-500',
};

const incorrectColorClasses = {
  blue: 'bg-error-100 text-error-800 border-error-500 dark:bg-error-900/30 dark:text-error-300 dark:border-error-500',
  pink: 'bg-error-100 text-error-800 border-error-500 dark:bg-error-900/30 dark:text-error-300 dark:border-error-500',
  green: 'bg-error-100 text-error-800 border-error-500 dark:bg-error-900/30 dark:text-error-300 dark:border-error-500',
};

export function ArticleButtons({
  onSelect,
  disabled = false,
  showResult = false,
  correctArticle,
  userAnswer,
}: ArticleButtonsProps) {
  const { t } = useLang();

  return (
    <div className="flex gap-3 justify-center" role="group" aria-label={t('practice.article')}>
      {articles.map(({ value, color, icon: Icon }) => {
          const isCorrect = showResult && value === correctArticle;
          const isIncorrect = showResult && userAnswer === value && value !== correctArticle;
          const isSelected = userAnswer === value && !isCorrect && !isIncorrect;

          const btnClass = `btn flex-1 min-w-[80px] min-h-[60px] text-xl font-bold transition-all border-2 ${
            isCorrect ? correctColorClasses[color]
            : isIncorrect ? incorrectColorClasses[color]
            : isSelected ? 'ring-2 ring-primary-500 border-primary-500'
            : colorClasses[color]
          }`;

          return (
            <button
              key={value}
              onClick={() => !disabled && !showResult && onSelect(value)}
              disabled={disabled || showResult}
              className={btnClass}
              aria-pressed={isSelected || isCorrect}
              aria-label={value}
            >
              <span className="flex flex-col items-center gap-1">
                <span>{value}</span>
                <Icon weight="duotone" size={16} className="opacity-75" aria-hidden="true" />
              </span>
            </button>
          );
        })}
    </div>
  );
}