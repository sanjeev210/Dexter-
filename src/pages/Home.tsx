import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '@/contexts/LangContext';
import { useSettings } from '@/contexts/SettingsContext';
import { getDueCards, getTodayStat, getStatsRange } from '@/db/db';
import { loadAllLevels } from '@/data/loader';
import { StreakBadge } from '@/components/StreakBadge';
import { ProgressChart } from '@/components/ProgressChart';
import { SpeakButton } from '@/components/SpeakButton';
import { LangToggle } from '@/components/LangToggle';
import { ThemeToggle } from '@/components/ThemeToggle';

export function Home() {
  const { t, language } = useLang();
  const { settings } = useSettings();
  const [dueCount, setDueCount] = useState(0);
  const [todayStat, setTodayStat] = useState<{ cardsReviewed: number; correct: number } | null>(null);
  const [weeklyStats, setWeeklyStats] = useState<{ label: string; value: number }[]>([]);
  const [levelProgress, setLevelProgress] = useState<Record<string, { learned: number; total: number; percent: number }>>({});
  const [streak, setStreak] = useState({ current: 0, longest: 0 });
  const [weakWordsCount, setWeakWordsCount] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [due, stat, week, levels] = await Promise.all([
      getDueCards(100),
      getTodayStat(),
      getStatsRange(7),
      loadAllLevels(),
    ]);
    setDueCount(due.length);
    setTodayStat(stat ? { cardsReviewed: stat.cardsReviewed, correct: stat.correct } : null);

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weekData = days.map((day, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const dateStr = date.toISOString().split('T')[0];
      const s = week.find(w => w.date === dateStr);
      return { label: day, value: s?.cardsReviewed ?? 0 };
    });
    setWeeklyStats(weekData);

    // Calculate streak from weekly stats
    let current = 0;
    for (let i = weekData.length - 1; i >= 0; i--) {
      if (weekData[i].value > 0) current++;
      else break;
    }
    let longest = 0;
    let run = 0;
    for (const d of weekData) {
      if (d.value > 0) { run++; longest = Math.max(longest, run); }
      else run = 0;
    }
    setStreak({ current, longest });

    // Weak words count (simplified)
    setWeakWordsCount(Math.min(due.length, 10));
  };

  const progressPercent = settings.dailyGoal > 0
    ? Math.min(100, Math.round((todayStat?.cardsReviewed ?? 0) / settings.dailyGoal * 100))
    : 0;

  return (
    <div className="min-h-screen pb-24 safe-top pt-4 px-4 space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('nav.home')}</h1>
        <div className="flex items-center gap-2">
          <LangToggle />
          <ThemeToggle />
        </div>
      </header>

      {/* Daily Goal */}
      <section className="card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t('home.dailyGoal')}</h2>
          <span className="text-sm font-mono text-gray-500 dark:text-gray-400">
            {todayStat?.cardsReviewed ?? 0} / {settings.dailyGoal}
          </span>
        </div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-500 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{progressPercent}% complete</span>
          {todayStat && todayStat.cardsReviewed >= settings.dailyGoal && (
            <span className="text-success-500">{t('practice.correct')}</span>
          )}
        </div>
      </section>

      {/* Streak & Quick Stats */}
      <section className="grid grid-cols-3 gap-3">
        <div className="card p-4 text-center">
          <StreakBadge count={streak.current} size="lg" showLabel={false} />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{t('home.streak')}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold">{dueCount}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('home.weakWords')}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold">{streak.longest}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('stats.longestStreak')}</p>
        </div>
      </section>

      {/* Weekly Activity */}
      <section className="card p-4 space-y-3">
        <h2 className="text-lg font-semibold">{t('stats.accuracy')}</h2>
        <ProgressChart data={weeklyStats} type="bar" height={100} color="primary" />
      </section>

      {/* Continue Learning */}
      {dueCount > 0 && (
        <section className="card p-4 space-y-3 border-l-4 border-primary-500">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
              <svg className="w-6 h-6 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold">{t('home.continueLearning')}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {dueCount} {t('learn.dueCards', { count: dueCount })}
              </p>
            </div>
          </div>
          <Link to="/learn" className="btn btn-primary w-full">
            {t('home.continueLearning')}
          </Link>
        </section>
      )}

      {/* Speaking Shortcut */}
      <section className="card p-4 space-y-3 border-l-4 border-hindi-500">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-hindi-100 dark:bg-hindi-900/30 rounded-xl">
            <SpeakButton text="Sprechen" size="lg" className="text-hindi-600 dark:text-hindi-400" />
          </div>
          <div>
            <h3 className="font-semibold">{t('nav.speaking')}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t('home.startSpeaking')}
            </p>
          </div>
        </div>
        <Link to="/speaking" className="btn btn-secondary w-full">
          {t('home.startSpeaking')}
        </Link>
      </section>

      {/* Quick Links */}
      <nav className="grid grid-cols-2 gap-3" aria-label="Quick navigation">
        <Link to="/alphabet" className="card p-4 flex flex-col items-center gap-2 text-center hover:shadow-md transition-shadow">
          <svg className="w-8 h-8 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <polyline points="4 7 4 4 20 4 20 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="9" y1="20" x2="15" y2="20" strokeWidth="2" strokeLinecap="round" />
            <line x1="12" y1="4" x2="12" y2="20" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="font-medium">{t('nav.alphabet')}</span>
        </Link>
        <Link to="/stats" className="card p-4 flex flex-col items-center gap-2 text-center hover:shadow-md transition-shadow">
          <svg className="w-8 h-8 text-success-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <line x1="18" y1="20" x2="18" y2="10" strokeWidth="2" strokeLinecap="round" />
            <line x1="12" y1="20" x2="12" y2="4" strokeWidth="2" strokeLinecap="round" />
            <line x1="6" y1="20" x2="6" y2="14" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="font-medium">{t('nav.stats')}</span>
        </Link>
      </nav>
    </div>
  );
}