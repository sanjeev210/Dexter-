import { createContext, useContext } from 'react';
import type { Settings } from '@/types';

export interface SettingsContextType {
  settings: Settings;
  /** False until the persisted settings have been read from IndexedDB. */
  loaded: boolean;
  updateSettings: (partial: Partial<Settings>) => Promise<void>;
  toggleTheme: () => void;
  toggleLanguage: () => void;
}

export const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within SettingsProvider');
  return context;
}
