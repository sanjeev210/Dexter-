import React from 'react';
import { Monitor, Moon, Sun } from '@phosphor-icons/react';
import { useTheme } from '@/contexts/theme';

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  const themes = [
    { value: 'light' as const, label: 'Light', icon: Sun },
    { value: 'dark' as const, label: 'Dark', icon: Moon },
    { value: 'system' as const, label: 'System', icon: Monitor },
  ] as const;

  const ActiveIcon = themes.find(t => t.value === resolvedTheme)?.icon ?? Sun;

  return (
    <div className="relative inline-block">
      <button
        onClick={() => {
          const values = themes.map(t => t.value);
          const current = values.indexOf(theme);
          setTheme(values[(current + 1) % values.length]);
        }}
        className="btn btn-secondary p-2 min-w-[44px]"
        aria-label="Toggle theme"
        aria-haspopup="true"
      >
        <ActiveIcon weight="duotone" size={20} aria-hidden="true" />
      </button>

      {/* Dropdown would go here - simplified for now */}
    </div>
  );
}
