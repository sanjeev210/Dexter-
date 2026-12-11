import React, { useState, useEffect } from 'react';
import { useLang } from '@/contexts/LangContext';
import { getAllCards, getStatsRange, getRecentSpeakAttempts } from '@/db/db';
import { loadAllLevels } from '@/data/loader';
import { calculateStreak, rollingAccuracy, getWeakWords, levelProgress, speakingAccuracy, mostMissedSounds, levelProgress as statsLevelProgress } from '@/lib/stats';
import { ProgressChart } from '@/components/ProgressChart';
import { StreakBadge } from '@/components/StreakBadge';
import { WordCard } from '@/components/WordCard';
import { LangToggle } from '@/components/LangToggle';
import type { Word } from '@/types';

export function Stats() {
  const { t, language } = useLang();
  const [streak, setStreak] = useState({ current: 0, longest: 0, totalActiveDays: 0 });
  const [accuracy, setAccuracy] = useState(0);
  const [weakWords, setWeakWords] = useState<Word[]>([]);
  const [lvlProgress, setLvlProgress] = useState<Record<string, { learned: number; total: number; percent: number }>>({});
  const [speakScore, setSpeakScore] = useState(0);
  const [missedSounds, setMissedSounds] = useState<{ sound: string; count: number }[]>([]);
  const [weeklyStats, setWeeklyStats] = useState<{ label: string; value: number }[]>([]);
  const [totalCards, setTotalCards] = useState(0);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const [cards, stats, attempts, levels] = await Promise.all([
      getAllCards(),
      getStatsRange(30),
      getRecentSpeakAttempts(100),
      loadAllLevels(),
    ]);

    setTotalCards(cards.length);
    setStreak(calculateStreak(stats));
    setAccuracy(rollingAccuracy(stats, 30));

    const allWords: Word[] = [];
    for (const levelWords of Object.values(levels)) {
      allWords.push(...levelWords);
    }
    const wordMap = new Map(allWords.map(w => [w.id, w]));
    setWeakWords(getWeakWords(cards, wordMap, 10));
    setLvlProgress(statsLevelProgress(cards, allWords));
    setSpeakScore(speakingAccuracy(attempts));
    setMissedSounds(mostMissedSounds(attempts));

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weekData = days.map((day, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const dateStr = date.toISOString().split('T')[0];
      const s = stats.find(w => w.date === dateStr);
      return { label: day, value: s?.cardsReviewed ?? 0 };
    });
    setWeeklyStats(weekData);
  };

  return (
    <div className="min-h-screen pb-24 safe-top pt-4 px-4 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('stats.title')}</h1>
        <LangToggle />
      </header>

      {/* Streak & Key Metrics */}
      <section className="grid grid-cols-3 gap-3">
        <div className="card p-4 text-center">
          <StreakBadge count={streak.current} size="lg" showLabel={false} />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{t('stats.currentStreak')}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold">{accuracy}%</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('stats.accuracy')}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold">{speakScore}%</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('stats.speakingScore')}</p>
        </div>
      </section>

      {/* Weekly Activity */}
      <section className="card p-4 space-y-3">
        <h2 className="text-lg font-semibold">Weekly Activity</h2>
        <ProgressChart data={weeklyStats} type="bar" height={100} color="primary" />
      </section>

      {/* Level Progress */}
      <section className="card p-4 space-y-4">
        <h2 className="text-lg font-semibold">{t('stats.levelProgress')}</h2>
        <div className="space-y-3">
          {Object.entries(lvlProgress).map(([level, data]) => (
            <div key={level} className="flex items-center gap-4">
              <span className="w-12 font-mono font-bold text-primary-600 dark:text-primary-400">{level}</span>
              <div className="flex-1 h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-500 transition-all"
                  style={{ width: `${data.percent}%` }}
                />
              </div>
              <span className="w-24 text-right text-sm text-gray-500 dark:text-gray-400">
                {data.learned}/{data.total} ({data.percent}%)
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Weak Words */}
      <section className="card p-4 space-y-3">
        <h2 className="text-lg font-semibold">{t('stats.weakWords')}</h2>
        {weakWords.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-4">
            {t('common.loading')}
          </p>
        ) : (
          <div className="space-y-2">
            {weakWords.map(word => (
              <WordCard key={word.id} word={word} size="sm" showExample={false} />
            ))}
          </div>
        )}
      </section>

      {/* Most Missed Sounds */}
      <section className="card p-4 space-y-3">
        <h2 className="text-lg font-semibold">{t('stats.missedSounds')}</h2>
        {missedSounds.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-4">
            {t('common.loading')}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {missedSounds.map(({ sound, count }) => (
              <span key={sound} className="badge badge-warning">
                {sound} ({count})
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Total Cards */}
      <section className="card p-4 text-center">
        <p className="text-3xl font-bold">{totalCards}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{t('stats.totalCards')}</p>
      </section>
    </div>
  );
}