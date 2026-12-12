import React from 'react';
import { CheckCircle, Tag } from '@phosphor-icons/react';
import { useLang } from '@/contexts/lang';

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
  const { t } = useLang();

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
                <Tag weight="duotone" size={20} className="text-primary-600 dark:text-primary-400" aria-hidden="true" />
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
                <CheckCircle weight="duotone" size={20} className="text-primary-500" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}