import React, { useState, useEffect } from 'react';
import {
  Database,
  DownloadSimple,
  Gauge,
  Info,
  Monitor,
  Moon,
  Palette,
  Sun,
  Target,
  Translate,
  Trash,
  UploadSimple,
  Warning,
} from '@phosphor-icons/react';
import { useLang } from '@/contexts/lang';
import { useSettings } from '@/contexts/settings';
import { useTheme } from '@/contexts/theme';
import { downloadBackup, importBackup, loadBackupFromFile, getLastBackupTime } from '@/db/backup';
import { resetAllData } from '@/db/db';
import { LangToggle } from '@/components/LangToggle';

export function Settings() {
  const { t } = useLang();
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
    setImportMessage('');
    try {
      await downloadBackup();
      setImportMessage(t('settings.exportSuccess'));
      setLastBackup(getLastBackupTime());
    } catch {
      setImportMessage(t('settings.exportFailed'));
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
      setImportMessage(t('settings.importSuccess'));
      setTimeout(() => window.location.reload(), 800);
    } catch {
      setImportMessage(t('settings.importFailed'));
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
    await resetAllData();
    localStorage.clear();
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
        <h2 className="font-semibold flex items-center gap-2">
          <Target weight="duotone" size={20} className="text-amber-500" aria-hidden="true" />
          {t('settings.dailyGoal')}
        </h2>
        <div className="flex items-center gap-4">
          <input
            type="number"
            value={settings.dailyGoal}
            onChange={e => updateSettings({ dailyGoal: parseInt(e.target.value) || 10 })}
            min={1}
            max={100}
            className="input w-24 text-center"
          />
          <span className="text-gray-500 dark:text-gray-400">{t('settings.dailyGoalHint')}</span>
        </div>
      </section>

      {/* TTS Speed */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2">
          <Gauge weight="duotone" size={20} className="text-navy-500" aria-hidden="true" />
          {t('settings.ttsSpeed')}
        </h2>
        <div className="flex gap-2">
          {['normal', 'slow'].map(speed => (
            <button
              key={speed}
              onClick={() => updateSettings({ ttsSpeed: speed as 'normal' | 'slow' })}
              className={`btn flex-1 ${settings.ttsSpeed === speed ? 'btn-primary' : 'btn-secondary'}`}
            >
              {speed === 'normal' ? '1×' : '½×'}
            </button>
          ))}
        </div>
      </section>

      {/* Theme */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2">
          <Palette weight="duotone" size={20} className="text-navy-500" aria-hidden="true" />
          {t('settings.theme')}
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {([
            { value: 'light' as const, icon: Sun },
            { value: 'dark' as const, icon: Moon },
            { value: 'system' as const, icon: Monitor },
          ]).map(({ value: themeOption, icon: ThemeIcon }) => (
            <button
              key={themeOption}
              onClick={() => setTheme(themeOption)}
              className={`btn gap-2 ${theme === themeOption ? 'btn-primary' : 'btn-secondary'}`}
            >
              <ThemeIcon weight="duotone" size={18} aria-hidden="true" />
              {themeOption.charAt(0).toUpperCase() + themeOption.slice(1)}
            </button>
          ))}
        </div>
      </section>

      {/* Language */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2">
          <Translate weight="duotone" size={20} className="text-amber-500" aria-hidden="true" />
          {t('settings.language')}
        </h2>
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

      {/* Audio & Hindi hints */}
      <section className="card p-4 space-y-3">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={settings.autoPlayAudio}
            onChange={e => updateSettings({ autoPlayAudio: e.target.checked })}
            className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
          />
          <span>{t('settings.autoPlay')}</span>
        </label>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={settings.showHindiPronunciation}
            onChange={e => updateSettings({ showHindiPronunciation: e.target.checked })}
            className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
          />
          <span>{t('settings.showHindiPronunciation')}</span>
        </label>
      </section>

      {/* Data Export/Import */}
      <section className="card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2">
          <Database weight="duotone" size={20} className="text-navy-500" aria-hidden="true" />
          {t('settings.data')}
        </h2>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExport}
            disabled={exporting}
            className="btn btn-primary gap-2"
          >
            <DownloadSimple weight="bold" size={18} aria-hidden="true" />
            {exporting ? t('common.loading') : t('settings.exportData')}
          </button>

          <label className="btn btn-secondary cursor-pointer gap-2">
            <UploadSimple weight="bold" size={18} aria-hidden="true" />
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
          <p
            role="status"
            className={`text-sm ${
              importMessage === t('settings.importFailed') || importMessage === t('settings.exportFailed')
                ? 'text-error-600'
                : 'text-success-600'
            }`}
          >
            {importMessage}
          </p>
        )}

        <p className="text-xs text-gray-500 dark:text-gray-400">
          {t('settings.lastBackup')}: {lastBackup ? lastBackup.toLocaleString() : t('settings.noBackup')}
        </p>
      </section>

      {/* Reset Progress */}
      <section className="card p-4 space-y-3 border-l-4 border-error-500">
        <h2 className="font-semibold text-error-600 flex items-center gap-2">
          <Warning weight="duotone" size={20} aria-hidden="true" />
          {t('settings.resetProgress')}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t('settings.resetDescription')}
        </p>
        <button
          onClick={() => setShowResetConfirm(true)}
          className="btn btn-danger gap-2"
        >
          <Trash weight="bold" size={18} aria-hidden="true" />
          {t('settings.resetProgress')}
        </button>
      </section>

      {/* About */}
      <section className="card p-4 space-y-2 text-sm text-gray-500 dark:text-gray-400">
        <h2 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <Info weight="duotone" size={20} className="text-navy-500" aria-hidden="true" />
          {t('settings.about')}
        </h2>
        <p>{t('settings.version')}</p>
        <p>{t('settings.aboutText')}</p>
        <p className="mt-2">
          <a href="DATA_SOURCES.md" className="text-primary-600 hover:underline" target="_blank" rel="noopener">
            {t('settings.licenses')} — {t('settings.licensesHint')}
          </a>
        </p>
      </section>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="card w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-2">{t('settings.resetProgress')}</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {t('settings.resetConfirm')}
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