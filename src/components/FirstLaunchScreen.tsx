import React from 'react';
import { useLang } from '@/contexts/lang';
import { useSettings } from '@/contexts/settings';
import { LoadingScreen } from '@/components/LoadingScreen';

interface FirstLaunchScreenProps {
  onComplete: () => void;
}

export function FirstLaunchScreen({ onComplete }: FirstLaunchScreenProps) {
  const { t, setLanguage } = useLang();
  const { loaded, updateSettings } = useSettings();

  const handleSelectLanguage = async (lang: 'en' | 'hi') => {
    setLanguage(lang);
    await updateSettings({ language: lang });
    onComplete();
  };

  // The picker must never be interactable before saved settings are loaded.
  if (!loaded) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-navy-50 to-navy-100 dark:from-navy-950 dark:to-navy-900 safe-top safe-bottom">
      <div className="w-full max-w-md card p-8 text-center animate-tap">
        <svg className="w-16 h-16 mx-auto mb-6 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 17a5 5 0 01-5-5V8a5 5 0 0110 0v4a5 5 0 01-5 5z" />
        </svg>
        
        <h1 className="text-2xl font-bold text-navy-900 dark:text-navy-50 mb-2">
          {t('firstLaunch.title')}
        </h1>
        <p className="text-navy-500 dark:text-navy-400 mb-8">
          {t('firstLaunch.subtitle')}
        </p>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => handleSelectLanguage('en')}
            className="card p-6 text-center hover:shadow-card transition-all border-2 border-navy-200 dark:border-navy-700 rounded-card-lg"
            aria-label={t('firstLaunch.english')}
          >
            <svg className="w-10 h-10 mx-auto mb-3 text-navy-500 dark:text-navy-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c1.1 0 2-.9 2-2V7h2v2.89c2.26 1.06 4 3.26 4 5.76 0 2.08-1.05 3.91-2.54 4.96z"/>
            </svg>
            <p className="font-semibold text-navy-900 dark:text-navy-50 text-lg">{t('firstLaunch.english')}</p>
            <p className="text-xs text-navy-500 dark:text-navy-400 mt-1">
              English meanings only
            </p>
          </button>

          <button
            onClick={() => handleSelectLanguage('hi')}
            className="card p-6 text-center hover:shadow-card transition-all border-2 border-navy-200 dark:border-navy-700 rounded-card-lg"
            aria-label={t('firstLaunch.hindi')}
          >
            <svg className="w-10 h-10 mx-auto mb-3 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c1.1 0 2-.9 2-2V7h2v2.89c2.26 1.06 4 3.26 4 5.76 0 2.08-1.05 3.91-2.54 4.96z"/>
            </svg>
            <p className="font-semibold text-navy-900 dark:text-navy-50 text-lg font-devanagari">{t('firstLaunch.hindi')}</p>
            <p className="text-xs text-navy-500 dark:text-navy-400 mt-1">
              Hindi meanings + pronunciation hints
            </p>
          </button>
        </div>

        <p className="mt-6 text-xs text-navy-400 dark:text-navy-500">
          {t('firstLaunch.changeLater')}
        </p>
      </div>
    </div>
  );
}