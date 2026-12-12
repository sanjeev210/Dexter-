import React, { useEffect, useState, useCallback } from 'react';
import type { Settings } from '@/types';
import { defaultSettings, getSettings, updateSettings as updateSettingsDB } from '@/db/db';
import { SettingsContext } from './settings';

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  // These defaults are only a placeholder for the context value. Consumers
  // must check `loaded` before treating them as the user's saved settings.
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getSettings().then(saved => {
      if (cancelled) return;
      setSettings(saved);
      applyTheme(saved.theme);
      setLoaded(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const applyTheme = (theme: Settings['theme']) => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(prefersDark ? 'dark' : 'light');
    } else {
      root.classList.add(theme);
    }
  };

  const updateSettings = useCallback(
    async (partial: Partial<Settings>) => {
      // Never persist anything until the saved settings have been loaded,
      // otherwise partial/default values could overwrite real user data.
      if (!loaded) return;

      const updated = await updateSettingsDB(partial);
      setSettings(updated);
      if (partial.theme) applyTheme(updated.theme);
      if (partial.language) document.documentElement.lang = updated.language === 'hi' ? 'hi' : 'en';
    },
    [loaded]
  );

  const toggleTheme = useCallback(() => {
    if (!loaded) return;
    const themes: Settings['theme'][] = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(settings.theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    updateSettings({ theme: nextTheme });
  }, [loaded, settings.theme, updateSettings]);

  const toggleLanguage = useCallback(() => {
    if (!loaded) return;
    updateSettings({ language: settings.language === 'en' ? 'hi' : 'en' });
  }, [loaded, settings.language, updateSettings]);

  return (
    <SettingsContext.Provider value={{ settings, loaded, updateSettings, toggleTheme, toggleLanguage }}>
      {children}
    </SettingsContext.Provider>
  );
}
