import React from 'react';
import { Flame, Snowflake } from '@phosphor-icons/react';
import { useLang } from '@/contexts/lang';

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
  const { t } = useLang();

  if (count === 0) {
    return (
      <div className={`flex items-center justify-center gap-2 ${sizeClasses[size]}`}>
        <Flame weight="duotone" size={24} className="text-navy-300 dark:text-navy-600" aria-hidden="true" />
        {showLabel && (
          <div className="text-navy-500 dark:text-navy-400">
            <p className="font-bold text-navy-900 dark:text-navy-100">0</p>
            <p className="text-xs">{t('home.streak')}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${sizeClasses[size]}`}>
      <div className="flex-shrink-0 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full blur opacity-20 animate-pulse" />
        <div className="w-full h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
          <Flame weight="duotone" size={32} className="text-white" aria-hidden="true" />
        </div>
        {frozen && (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
            <Snowflake weight="bold" size={12} className="text-white" aria-hidden="true" />
          </div>
        )}
      </div>

      {showLabel && (
        <div className="text-left">
          <p className="font-bold text-navy-900 dark:text-navy-100">{count}</p>
          <p className="text-xs text-navy-500 dark:text-navy-400">
            {t('home.streak')}
            {frozen && <Snowflake weight="bold" size={12} className="inline ml-1 text-blue-500" aria-hidden="true" />}
          </p>
        </div>
      )}
    </div>
  );
}
