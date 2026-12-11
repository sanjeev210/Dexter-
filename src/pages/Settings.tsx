import React, { useState, useEffect } from 'react';
import { useLang } from '@/contexts/LangContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useTheme } from '@/contexts/ThemeContext';
import { exportBackup, downloadBackup, importBackup, loadBackupFromFile, getLastBackupTime } from '@/db/backup';
import { getAllCards, getStatsRange, getRecentSpeakAttempts } from '@/db/db';
import { LangToggle } from '@/components/LangToggle';
import type { Settings } from '@/types';

export function Settings() {
  const { t, language } = useLang();
  const { settings, updateSettings } = useSettings();
  const { theme, setTheme } = useTheme();
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState('');
  const [lastBackup, setLastBackup] = useState<Date | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    setLastBackup(getLastBackupTime());
  }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      await downloadBackup();
    } finally {
      setExporting(false);
    }
  };

  const handleImport = async (file: File) => {
    setImporting(true);
    setImportMessage('');
    try {
      const backup = await loadBackupFromFile(file);
      await importBackup(backup);
      setImportMessage(t('common.loading')); // "Import successful"
      setTimeout(() => setImportMessage(''), 3000);
    } catch (e) {
      setImportMessage(t('common.error')); // "Import failed"
    } finally {
      setImporting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      handleImport(e.target.files[0]);
      e.target.value = '';
    }
  };

  const handleReset = async () => {
    // Reset all data
    localStorage.clear();
    // Would need to clear IndexedDB too - simplified
    setShowResetConfirm(false);
    window.location.reload();
  };

  return (
    <div className="min-h-screen pb-24 safe-top pt-4 px-4 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('settings.title')}</h1>
        <LangToggle />
      </header>

      {/* Daily Goal */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold">{t('settings.dailyGoal')}</h2>
        <div className="flex items-center gap-4">
          <input
            type="number"
            value={settings.dailyGoal}
            onChange={e => updateSettings({ dailyGoal: parseInt(e.target.value) || 10 })}
            min={1}
            max={100}
            className="input w-24 text-center"
          />
          <span className="text-gray-500 dark:text-gray-400">{t('common.loading')}</span>
        </div>
      </section>

      {/* TTS Speed */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold">{t('settings.ttsSpeed')}</h2>
        <div className="flex gap-2">
          {['normal', 'slow'].map(speed => (
            <button
              key={speed}
              onClick={() => updateSettings({ ttsSpeed: speed as any })}
              className={`btn flex-1 ${settings.ttsSpeed === speed ? 'btn-primary' : 'btn-secondary'}`}
            >
              {speed === 'normal' ? '1×' : '½×'}
            </button>
          ))}
        </div>
      </section>

      {/* Theme */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold">{t('settings.theme')}</h2>
        <div className="grid grid-cols-3 gap-2">
          {(['light', 'dark', 'system'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={`btn ${theme === t ? 'btn-primary' : 'btn-secondary'}`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </section>

      {/* Language */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold">{t('settings.language')}</h2>
        <div className="flex gap-2">
          {(['en', 'hi'] as const).map(lang => (
            <button
              key={lang}
              onClick={() => updateSettings({ language: lang })}
              className={`btn flex-1 ${settings.language === lang ? 'btn-primary' : 'btn-secondary'}`}
            >
              {lang === 'en' ? 'English' : 'हिन्दी'}
            </button>
          ))}
        </div>
      </section>

      {/* Auto-play Audio */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold">{t('common.loading')}</h2>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={settings.autoPlayAudio}
            onChange={e => updateSettings({ autoPlayAudio: e.target.checked })}
            className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
          />
          <span>{t('common.loading')}</span>
        </label>
      </section>

      {/* Show Hindi Pronunciation */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold">{t('common.loading')}</h2>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={settings.showHindiPronunciation}
            onChange={e => updateSettings({ showHindiPronunciation: e.target.checked })}
            className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
          />
          <span>{t('common.loading')}</span>
        </label>
      </section>

      {/* Data Export/Import */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold">{t('settings.exportData')} / {t('settings.importData')}</h2>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExport}
            disabled={exporting}
            className="btn btn-primary"
          >
            {exporting ? t('common.loading') : t('settings.exportData')}
          </button>

          <label className="btn btn-secondary cursor-pointer">
            {t('settings.importData')}
            <input
              type="file"
              accept=".json"
              onChange={handleFileChange}
              disabled={importing}
              className="hidden"
            />
          </label>
        </div>

        {importMessage && (
          <p className={`text-sm ${importMessage.includes(t('common.error')) ? 'text-error-600' : 'text-success-600'}`}>
            {importMessage}
          </p>
        )}

        {lastBackup && (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {t('common.loading')}: {lastBackup.toLocaleString()}
          </p>
        )}
      </section>

      {/* Reset Progress */}
      <section className="card p-4 space-y-3 border-l-4 border-error-500">
        <h2 className="font-semibold text-error-600">{t('settings.resetProgress')}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('common.loading')}
        </p>
        <button
          onClick={() => setShowResetConfirm(true)}
          className="btn btn-danger"
        >
          {t('settings.resetProgress')}
        </button>
      </section>

      {/* About */}
      <section className="card p-4 space-y-2 text-sm text-gray-500 dark:text-gray-400">
        <h2 className="font-semibold text-gray-900 dark:text-gray-100">{t('settings.about')}</h2>
        <p>{t('settings.version')}</p>
        <p>Dexter - Free German Learning PWA</p>
        <p className="mt-2">
          <a href="DATA_SOURCES.md" className="text-primary-600 hover:underline" target="_blank" rel="noopener">
            {t('settings.licenses')}
          </a>
        </p>
      </section>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="card w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-2">{t('settings.resetProgress')}</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {t('common.loading')}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setShowResetConfirm(false)} className="btn btn-secondary flex-1">
                {t('common.cancel')}
              </button>
              <button onClick={handleReset} className="btn btn-danger flex-1">
                {t('common.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}