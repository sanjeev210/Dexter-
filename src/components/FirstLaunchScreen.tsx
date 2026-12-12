import React from 'react';
import { BookOpen, Globe, Translate } from '@phosphor-icons/react';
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
        <BookOpen weight="duotone" size={64} className="mx-auto mb-6 text-amber-500" />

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
            <Globe weight="duotone" size={40} className="mx-auto mb-3 text-navy-500 dark:text-navy-400" />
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
            <Translate weight="duotone" size={40} className="mx-auto mb-3 text-amber-500" />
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
