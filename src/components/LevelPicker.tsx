import React from 'react';
import { useLang } from '@/contexts/LangContext';

interface LevelPickerProps {
  onSelect: (level: string) => void;
  progress: Record<string, { learned: number; total: number; percent: number }>;
  currentLevel?: string;
  disabledLevels?: string[];
}

const levels = [
  { id: 'A0', label: 'A0', name: 'Starter', color: 'gray' },
  { id: 'A1', label: 'A1', name: 'Beginner', color: 'blue' },
  { id: 'A2', label: 'A2', name: 'Elementary', color: 'green' },
  { id: 'B1', label: 'B1', name: 'Intermediate', color: 'yellow' },
  { id: 'B2', label: 'B2', name: 'Upper Int.', color: 'orange' },
  { id: 'C1', label: 'C1', name: 'Advanced', color: 'red' },
] as const;

const colorClasses = {
  gray: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
  blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  green: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  orange: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  red: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
};

const colorRingClasses = {
  gray: 'ring-gray-300 dark:ring-gray-700',
  blue: 'ring-blue-300 dark:ring-blue-700',
  green: 'ring-green-300 dark:ring-green-700',
  yellow: 'ring-yellow-300 dark:ring-yellow-700',
  orange: 'ring-orange-300 dark:ring-orange-700',
  red: 'ring-red-300 dark:ring-red-700',
};

export function LevelPicker({
  onSelect,
  progress,
  currentLevel,
  disabledLevels = [],
}: LevelPickerProps) {
  const { t } = useLang();

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">{t('learn.selectLevel')}</h2>
      <div className="overflow-x-auto pb-4 -mx-4 px-4">
        <div className="flex gap-3 min-w-max">
          {levels.map(({ id, label, name, color }) => {
            const isSelected = currentLevel === id;
            const isDisabled = disabledLevels.includes(id);
            const p = progress[id] ?? { learned: 0, total: 0, percent: 0 };

            return (
              <button
                key={id}
                onClick={() => !isDisabled && onSelect(id)}
                disabled={isDisabled}
                className={`flex-shrink-0 flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  isSelected
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 ring-2 ring-primary-500/50'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                style={{ width: '120px' }}
                aria-pressed={isSelected}
                aria-disabled={isDisabled}
              >
                <div className="relative w-20 h-20">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      className={`${colorRingClasses[color]} opacity-20`}
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeDasharray={`${p.percent * 2.83} 283`}
                      strokeLinecap="round"
                      className={`${colorRingClasses[color]}`}
                      style={{ strokeDashoffset: '0' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className={`text-2xl font-bold ${isSelected ? 'text-primary-600' : 'text-gray-900 dark:text-gray-100'}`}>
                      {p.percent}%
                    </span>
                  </div>
                </div>
                <div className="text-center">
                  <p className={`text-xl font-bold ${colorClasses[color]}`}>{label}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{name}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    {p.learned}/{p.total}
                  </p>
                </div>
                {isDisabled && (
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}