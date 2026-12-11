import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Settings } from '@/types';
import { getSettings, updateSettings as updateSettingsDB } from '@/db/db';

interface SettingsContextType {
  settings: Settings;
  updateSettings: (partial: Partial<Settings>) => Promise<void>;
  toggleTheme: () => void;
  toggleLanguage: () => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>({
    id: 'user-settings',
    dailyGoal: 10,
    ttsSpeed: 'normal',
    theme: 'system',
    language: 'en',
    streakFreezeCount: 1,
    autoPlayAudio: false,
    showHindiPronunciation: true,
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getSettings().then(s => {
      setSettings(s);
      applyTheme(s.theme);
      setLoaded(true);
    });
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

  const updateSettings = useCallback(async (partial: Partial<Settings>) => {
    const updated = await updateSettingsDB(partial);
    setSettings(updated);
    if (partial.theme) applyTheme(updated.theme);
    if (partial.language) document.documentElement.lang = updated.language === 'hi' ? 'hi' : 'en';
  }, []);

  const toggleTheme = useCallback(() => {
    const themes: Settings['theme'][] = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(settings.theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    updateSettings({ theme: nextTheme });
  }, [settings.theme, updateSettings]);

  const toggleLanguage = useCallback(() => {
    updateSettings({ language: settings.language === 'en' ? 'hi' : 'en' });
  }, [settings.language, updateSettings]);

  if (!loaded) {
    return <div className="min-h-screen flex items-center justify-center">{children}</div>;
  }

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, toggleTheme, toggleLanguage }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within SettingsProvider');
  return context;
}