import React from 'react';
import { useLang } from '@/contexts/LangContext';

interface GradeButtonsProps {
  onGrade: (grade: 0 | 1 | 3 | 5) => void;
  disabled?: boolean;
  showLabels?: boolean;
}

const grades = [
  { value: 0 as const, label: 'flashcard.again', color: 'danger', shortcut: '1' },
  { value: 1 as const, label: 'flashcard.hard', color: 'warning', shortcut: '2' },
  { value: 3 as const, label: 'flashcard.good', color: 'primary', shortcut: '3' },
  { value: 5 as const, label: 'flashcard.easy', color: 'success', shortcut: '4' },
] as const;

const colorClasses = {
  danger: 'bg-error-500 hover:bg-error-600 focus:ring-error-500',
  warning: 'bg-warning-500 hover:bg-warning-600 focus:ring-warning-500',
  primary: 'bg-primary-600 hover:bg-primary-700 focus:ring-primary-500',
  success: 'bg-success-500 hover:bg-success-600 focus:ring-success-500',
};

export function GradeButtons({ onGrade, disabled = false, showLabels = true }: GradeButtonsProps) {
  const { t } = useLang();

  return (
    <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={t('flashcard.flip')}>
      {grades.map(({ value, label, color, shortcut }) => (
        <button
          key={value}
          onClick={() => !disabled && onGrade(value)}
          disabled={disabled}
          className={`btn text-white flex-1 min-w-[70px] ${colorClasses[color]} disabled:opacity-50`}
          aria-label={`${t(label)} (${shortcut})`}
        >
          {showLabels ? (
            <>
              <span className="font-semibold">{t(label)}</span>
              <span className="ml-2 px-1.5 py-0.5 text-xs bg-white/20 rounded">{shortcut}</span>
            </>
          ) : (
            <span className="font-semibold text-lg">{shortcut}</span>
          )}
        </button>
      ))}
    </div>
  );
}