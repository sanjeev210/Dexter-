import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Barbell, BookOpen, ChartBar, GearSix, House, TextAa } from '@phosphor-icons/react';
import { useLang } from '@/contexts/lang';

const navItems = [
  { path: '/', icon: House, labelKey: 'nav.home' },
  { path: '/alphabet', icon: TextAa, labelKey: 'nav.alphabet' },
  { path: '/learn', icon: BookOpen, labelKey: 'nav.learn' },
  { path: '/practice', icon: Barbell, labelKey: 'nav.practice' },
  { path: '/stats', icon: ChartBar, labelKey: 'nav.stats' },
  { path: '/settings', icon: GearSix, labelKey: 'nav.settings' },
] as const;

export function BottomNav() {
  const { t } = useLang();
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 safe-bottom z-40">
      <div className="grid grid-cols-6">
        {navItems.map(({ path, icon: Icon, labelKey }) => {
          const isActive = location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
          return (
            <NavLink
              key={path}
              to={path}
              className={`flex flex-col items-center justify-center py-2 px-1 transition-colors ${
                isActive ? 'text-primary-600 dark:text-primary-400' : 'text-gray-500 dark:text-gray-400'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon weight="bold" size={24} aria-hidden="true" />
              <span className="text-[10px] font-medium mt-0.5">{t(labelKey)}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
