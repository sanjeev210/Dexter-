import React from 'react';
import { useLang } from '@/contexts/LangContext';

interface StreakBadgeProps {
  count: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  frozen?: boolean;
}

const sizeClasses = {
  sm: 'w-10 h-10 text-sm',
  md: 'w-14 h-14 text-base',
  lg: 'w-20 h-20 text-lg',
};

export function StreakBadge({ count, size = 'md', showLabel = true, frozen = false }: StreakBadgeProps) {
  const { t, language } = useLang();

  if (count === 0) {
    return (
      <div className={`flex items-center gap-2 ${sizeClasses[size]}`}>
        <div className="flex-shrink-0 relative">
          <svg className="w-full h-full text-gray-300 dark:text-gray-600" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
          </svg>
        </div>
        {showLabel && (
          <div className="text-gray-500 dark:text-gray-400">
            <p className="font-bold">0</p>
            <p className="text-xs">{t('home.streak')}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${sizeClasses[size]}`}>
      <div className="flex-shrink-0 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full blur opacity-20 animate-pulse" />
        <svg className="w-full h-full text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
        </svg>
        {frozen && (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>

      {showLabel && (
        <div className="text-left">
          <p className="font-bold text-gray-900 dark:text-gray-100">{count}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {t('home.streak')}
            {frozen && <span className="text-blue-500"> ❄️</span>}
          </p>
        </div>
      )}
    </div>
  );
}