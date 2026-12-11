import React, { useState, useEffect } from 'react';
import { useLang } from '@/contexts/LangContext';
import { Link, useNavigate } from 'react-router-dom';
import { loadAllLevels, loadLevel } from '@/data/loader';
import { getDueCards, getAllCards } from '@/db/db';
import { LevelPicker } from '@/components/LevelPicker';
import { TopicPicker } from '@/components/TopicPicker';
import { WordCard } from '@/components/WordCard';
import { Flashcard } from '@/components/Flashcard';
import { GradeButtons } from '@/components/GradeButtons';
import { LangToggle } from '@/components/LangToggle';
import type { Word } from '@/types';

type LearnStep = 'level' | 'topic' | 'list' | 'flashcard';

export function Learn() {
  const { t, language } = useLang();
  const navigate = useNavigate();
  const [step, setStep] = useState<LearnStep>('level');
  const [selectedLevel, setSelectedLevel] = useState<string>('');
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [words, setWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showFlashcard, setShowFlashcard] = useState(false);
  const [levelProgress, setLevelProgress] = useState<Record<string, { learned: number; total: number; percent: number }>>({});
  const [topicProgress, setTopicProgress] = useState<Record<string, { learned: number; total: number }>>({});

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    const levels = await loadAllLevels();
    const cards = await getAllCards();

    // Level progress
    const lvlProg: Record<string, { learned: number; total: number; percent: number }> = {};
    for (const [level, levelWords] of Object.entries(levels)) {
      const total = levelWords.length;
      const learned = levelWords.filter(w =>
        cards.some(c => c.wordId === w.id && c.repetitions >= 2)
      ).length;
      lvlProg[level] = { learned, total, percent: total > 0 ? Math.round((learned / total) * 100) : 0 };
    }
    setLevelProgress(lvlProg);

    // Topic progress (will be updated when level selected)
  };

  const handleLevelSelect = async (level: string) => {
    setSelectedLevel(level);
    const levelWords = await loadLevel(level as any);
    const topics = [...new Set(levelWords.map(w => w.topic))].sort();
    const cards = await getAllCards();
    setTopicProgress(
      Object.fromEntries(
        topics.map(t => {
          const tw = levelWords.filter(w => w.topic === t);
          const learned = tw.filter(w => cards.some(c => c.wordId === w.id && c.repetitions >= 2)).length;
          return [t, { learned, total: tw.length }];
        })
      )
    );
    setStep('topic');
  };

  const handleTopicSelect = async (topic: string) => {
    setSelectedTopic(topic);
    const levelWords = await loadLevel(selectedLevel as any);
    const topicWords = levelWords.filter(w => w.topic === topic);
    // Sort: due cards first, then by SRS ease factor
    const cards = await getAllCards();
    const cardMap = new Map(cards.map(c => [c.wordId, c]));
    const sorted = [...topicWords].sort((a, b) => {
      const ca = cardMap.get(a.id);
      const cb = cardMap.get(b.id);
      const dueA = ca && new Date(ca.dueDate) <= new Date();
      const dueB = cb && new Date(cb.dueDate) <= new Date();
      if (dueA !== dueB) return dueA ? -1 : 1;
      return (ca?.easeFactor ?? 2.5) - (cb?.easeFactor ?? 2.5);
    });
    setWords(sorted);
    setCurrentIndex(0);
    setStep('list');
  };

  const handleGrade = (grade: 0 | 1 | 3 | 5) => {
    // Grade handled by Flashcard component via SRS
    nextCard();
  };

  const nextCard = () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(i => i + 1);
    } else {
      setShowFlashcard(false);
      setStep('list');
    }
  };

  const startFlashcards = () => {
    setShowFlashcard(true);
    setCurrentIndex(0);
  };

  if (step === 'level') {
    return (
      <div className="min-h-screen pb-24 safe-top pt-4 px-4 space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{t('learn.selectLevel')}</h1>
          <LangToggle />
        </header>
        <LevelPicker
          onSelect={handleLevelSelect}
          progress={levelProgress}
          disabledLevels={['A2', 'B1', 'B2', 'C1']} // Only A0, A1 available for now
        />
      </div>
    );
  }

  if (step === 'topic') {
    return (
      <div className="min-h-screen pb-24 safe-top pt-4 px-4 space-y-6">
        <header className="flex items-center justify-between">
          <button onClick={() => setStep('level')} className="btn btn-ghost p-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold flex-1 text-center">{selectedLevel}</h1>
          <LangToggle />
        </header>
        <TopicPicker
          topics={Object.keys(topicProgress)}
          onSelect={handleTopicSelect}
          progress={topicProgress}
          columns={2}
        />
      </div>
    );
  }

  if (step === 'list') {
    return (
      <div className="min-h-screen pb-24 safe-top pt-4 px-4 space-y-6">
        <header className="flex items-center justify-between">
          <button onClick={() => setStep('topic')} className="btn btn-ghost p-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold flex-1 text-center">{selectedTopic}</h1>
          <LangToggle />
        </header>

        <div className="card overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h2 className="font-semibold">{words.length} {t('learn.wordsCount', { count: words.length })}</h2>
            <Link to="/practice" className="btn btn-primary text-sm">
              {t('practice.startSession')}
            </Link>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {words.map((word, index) => (
              <WordCard
                key={word.id}
                word={word}
                showArticle
                showMeaning
                showExample
                showIPA
                size="md"
                onClick={() => {
                  setCurrentIndex(index);
                  setShowFlashcard(true);
                }}
              />
            ))}
          </div>
        </div>

        <button
          onClick={startFlashcards}
          className="btn btn-primary w-full mt-4"
        >
          {t('learn.startFlashcards')} ({words.length})
        </button>
      </div>
    );
  }

  if (step === 'flashcard' || showFlashcard) {
    const currentWord = words[currentIndex];
    if (!currentWord) return null;

    return (
      <div className="min-h-screen pb-24 safe-top pt-4 px-4">
        <header className="flex items-center justify-between mb-4">
          <button onClick={() => { setShowFlashcard(false); setStep('list'); }} className="btn btn-ghost p-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="text-center flex-1">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {currentIndex + 1} / {words.length}
            </p>
          </div>
          <Link to="/practice" className="btn btn-ghost p-2">
            {t('practice.startSession')}
          </Link>
        </header>

        <Flashcard
          word={currentWord}
          onGrade={handleGrade}
          isLast={currentIndex === words.length - 1}
          autoPlayAudio
        />
      </div>
    );
  }

  return null;
}