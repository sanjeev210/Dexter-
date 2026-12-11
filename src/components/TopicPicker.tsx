import React from 'react';
import { useLang } from '@/contexts/LangContext';

interface TopicPickerProps {
  topics: string[];
  onSelect: (topic: string) => void;
  progress?: Record<string, { learned: number; total: number }>;
  currentTopic?: string;
  columns?: number;
}

export function TopicPicker({
  topics,
  onSelect,
  progress = {},
  currentTopic,
  columns = 2,
}: TopicPickerProps) {
  const { t, language } = useLang();

  if (topics.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        {t('common.loading')}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">{t('learn.selectTopic')}</h2>
      <div className={`grid gap-3 grid-cols-${columns}`}>
        {topics.map(topic => {
          const isSelected = currentTopic === topic;
          const p = progress[topic] ?? { learned: 0, total: 0 };
          const percent = p.total > 0 ? Math.round((p.learned / p.total) * 100) : 0;

          return (
            <button
              key={topic}
              onClick={() => onSelect(topic)}
              className={`card p-4 flex items-center gap-3 transition-all ${
                isSelected
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 ring-2 ring-primary-500/50'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
              aria-pressed={isSelected}
            >
              <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="font-medium truncate">{topic}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {p.learned}/{p.total}
                  </span>
                </div>
              </div>
              {isSelected && (
                <svg className="w-5 h-5 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}