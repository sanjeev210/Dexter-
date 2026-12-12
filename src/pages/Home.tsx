import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '@/contexts/lang';
import { useSettings } from '@/contexts/settings';
import { getDueCards, getTodayStat, getStatsRange } from '@/db/db';
import { StreakBadge } from '@/components/StreakBadge';
import { ProgressChart } from '@/components/ProgressChart';
import { SpeakButton } from '@/components/SpeakButton';
import { LangToggle } from '@/components/LangToggle';
import { ThemeToggle } from '@/components/ThemeToggle';

export function Home() {
  const { t } = useLang();
  const { settings } = useSettings();
  const [dueCount, setDueCount] = useState(0);
  const [todayStat, setTodayStat] = useState<{ cardsReviewed: number; correct: number } | null>(null);
  const [weeklyStats, setWeeklyStats] = useState<{ label: string; value: number }[]>([]);
  const [streak, setStreak] = useState({ current: 0, longest: 0 });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [due, stat, week] = await Promise.all([
      getDueCards(100),
      getTodayStat(),
      getStatsRange(7),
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
  };

  const progressPercent = settings.dailyGoal > 0
    ? Math.min(100, Math.round((todayStat?.cardsReviewed ?? 0) / settings.dailyGoal * 100))
    : 0;

  return (
    <div className="min-h-screen pb-24 safe-top pt-4 space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('nav.home')}</h1>
        <div className="flex items-center gap-2">
          <LangToggle />
          <ThemeToggle />
        </div>
      </header>

      {/* Gradient Hero Card with Progress Ring */}
      <section className="card-hero p-6 md:p-8 text-center mb-6 animate-tap bg-gradient-to-br from-navy-600 to-navy-900 text-navy-50">
        <h2 className="text-2xl font-semibold mb-2">{t('home.dailyGoal')}</h2>
        <p className="text-navy-200 mb-4 text-lg">
          {t('home.reviewTodayGoal')} <span className="font-bold text-amber-200">{settings.dailyGoal}</span> {t('home.cards')}
        </p>
        
        <div className="flex items-center justify-center gap-2 mb-6">
          {/* Progress Ring */}
          <div className="relative w-32 h-32 mx-auto">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="6"
                className="opacity-20"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="amber-400"
                strokeWidth="6"
                strokeDasharray={`${progressPercent * 283 / 100} 283`}
                strokeLinecap="round"
                className="transition-all duration-500"
                style={{ strokeDashoffset: `${283 - (progressPercent * 283 / 100)}` }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-3xl font-bold text-amber-100">
                {progressPercent}%
              </p>
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-navy-200">{progressPercent}% complete</p>
          </div>
        </div>

        {todayStat && todayStat.cardsReviewed >= settings.dailyGoal && (
          <p className="mt-3 text-success-400 font-medium">
            {t('practice.correct')}!
          </p>
        )}
      </section>

      {/* Streak & Quick Stats */}
      <section className="grid grid-cols-3 gap-3">
        <div className="card p-4 text-center">
          <StreakBadge count={streak.current} size="lg" showLabel={false} />
          <p className="text-xs text-navy-500 dark:text-navy-400 mt-1">{t('home.streak')}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-navy-900 dark:text-navy-100">{dueCount}</p>
          <p className="text-xs text-navy-500 dark:text-navy-400 mt-1">{t('home.weakWords')}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-navy-900 dark:text-navy-100">{streak.longest}</p>
          <p className="text-xs text-navy-500 dark:text-navy-400">{t('stats.longestStreak')}</p>
        </div>
      </section>

      {/* Weekly Activity */}
      <section className="card p-4 space-y-3">
        <h2 className="text-lg font-semibold text-navy-900 dark:text-navy-50">{t('stats.accuracy')}</h2>
        <ProgressChart data={weeklyStats} type="bar" height={100} color="primary" />
      </section>

      {/* Continue Learning */}
      {dueCount > 0 && (
        <section className="card p-4 space-y-3 border-l-4 border-amber-500">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
              <svg className="w-6 h-6 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold">{t('home.continueLearning')}</h3>
              <p className="text-sm text-navy-500 dark:text-navy-400">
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
      <section className="card p-4 space-y-3 border-l-4 border-navy-500">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-navy-100 dark:bg-navy-900/30 rounded-xl">
            <SpeakButton text="Sprechen" size="lg" className="text-navy-600 dark:text-navy-400" />
          </div>
          <div>
            <h3 className="font-semibold">{t('nav.speaking')}</h3>
            <p className="text-sm text-navy-500 dark:text-navy-400">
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
        <Link to="/alphabet" className="card p-4 flex flex-col items-center gap-2 text-center hover:shadow-card transition-shadow">
          <svg className="w-8 h-8 text-navy-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <polyline points="4 7 4 4 20 4 20 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="9" y1="20" x2="15" y2="20" strokeWidth="2" strokeLinecap="round" />
            <line x1="12" y1="4" x2="12" y2="20" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="font-medium">{t('nav.alphabet')}</span>
        </Link>
        <Link to="/stats" className="card p-4 flex flex-col items-center gap-2 text-center hover:shadow-card transition-shadow">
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