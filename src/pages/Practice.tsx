import React, { useState, useEffect } from 'react';
import {
  CaretLeft,
  CheckCircle,
  Headphones,
  Keyboard,
  ListChecks,
  Microphone,
  PencilLine,
  TextAa,
} from '@phosphor-icons/react';
import { useLang } from '@/contexts/lang';
import { loadAllLevels } from '@/data/loader';
import { getDueCards } from '@/db/db';
import { generateSession } from '@/lib/quiz';
import { ChoiceQuiz } from '@/components/ChoiceQuiz';
import { TypingInput } from '@/components/TypingInput';
import { ArticleButtons } from '@/components/ArticleButtons';
import { SpeakButton } from '@/components/SpeakButton';
import { MicButton } from '@/components/MicButton';
import { SpeakFeedback } from '@/components/SpeakFeedback';
import { GradeButtons } from '@/components/GradeButtons';
import { LangToggle } from '@/components/LangToggle';
import type { Word, QuizQuestion, QuizMode, PronunciationResult, PronunciationHint } from '@/types';
import { updateSrs, createInitialCard } from '@/lib/srs';
import { upsertCard, getCard, incrementStat, addSpeakAttempt } from '@/db/db';
import { scorePronunciation } from '@/lib/pronounceScore';
import { getBestHint } from '@/lib/pronounceHints';

const MODES: { mode: QuizMode; label: string; icon: React.ReactNode }[] = [
  { mode: 'multipleChoice', label: 'Multiple Choice', icon: <ListChecks weight="duotone" size={20} /> },
  { mode: 'typing', label: 'Typing', icon: <Keyboard weight="duotone" size={20} /> },
  { mode: 'article', label: 'Article Quiz', icon: <TextAa weight="duotone" size={20} /> },
  { mode: 'listening', label: 'Listening', icon: <Headphones weight="duotone" size={20} /> },
  { mode: 'cloze', label: 'Cloze Test', icon: <PencilLine weight="duotone" size={20} /> },
  { mode: 'sprechen', label: 'Speaking', icon: <Microphone weight="duotone" size={20} /> },
];

export function Practice() {
  const { t } = useLang();
  const [selectedModes, setSelectedModes] = useState<QuizMode[]>(MODES.map(m => m.mode));
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [, setScore] = useState({ correct: 0, total: 0 });
  const [showResult, setShowResult] = useState(false);
  const [userAnswer, setUserAnswer] = useState<string | null>(null);
  const [speakResult, setSpeakResult] = useState<
    (PronunciationResult & {
      expected: string;
      recognized: string;
      hint?: PronunciationHint;
    }) | null
  >(null);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [words, setWords] = useState<Word[]>([]);

  useEffect(() => {
    loadWords();
  }, []);

  const loadWords = async () => {
    const levels = await loadAllLevels();
    const allWords: Word[] = [];
    for (const levelWords of Object.values(levels)) {
      allWords.push(...levelWords);
    }
    const dueCards = await getDueCards(50);
    const cardMap = new Map(dueCards.map(c => [c.wordId, c]));
    const dueWords = allWords.filter(w => cardMap.has(w.id));
    const newWords = allWords.filter(w => !cardMap.has(w.id)).slice(0, 20);
    setWords([...dueWords, ...newWords]);
  };

  const startSession = () => {
    if (words.length === 0) return;
    const sessionId = `session-${Date.now()}`;
    const qs = generateSession(words.slice(0, 20), words, sessionId, selectedModes);
    setQuestions(qs);
    setCurrentIndex(0);
    setScore({ correct: 0, total: 0 });
    setSessionStarted(true);
    setShowResult(false);
  };

  const currentQuestion = questions[currentIndex];
  const isLast = currentIndex >= questions.length - 1;

  const handleAnswer = async (answer: string) => {
    if (!currentQuestion || showResult) return;
    setUserAnswer(answer);
    const correct = currentQuestion.mode !== 'sprechen' && answer === currentQuestion.correctAnswer;
    setShowResult(true);
    setScore(s => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));

    // Update SRS for non-speaking modes
    if (currentQuestion.mode !== 'sprechen') {
      const card = await getCard(currentQuestion.wordId);
      const grade = correct ? 3 : 0;
      if (card) {
        const { id, wordId, ...cardInput } = card;
        const updated = updateSrs(cardInput, grade);
        await upsertCard({ id, wordId, ...updated });
      } else {
        const newCard = createInitialCard(currentQuestion.wordId);
        const { id, wordId, ...cardInput } = newCard;
        const updated = updateSrs(cardInput, grade);
        await upsertCard({ id, wordId, ...updated });
      }
      await incrementStat({ cardsReviewed: 1, correct: correct ? 1 : 0 });
    }
  };

  const handleSpeakResult = async (transcript: string, alternatives: { transcript: string; confidence: number }[]) => {
    if (!currentQuestion) return;
    const result = scorePronunciation(currentQuestion.correctAnswer, alternatives);
    const hint = getBestHint(currentQuestion.correctAnswer, transcript);
    setSpeakResult({ ...result, expected: currentQuestion.correctAnswer, recognized: transcript });
    setShowResult(true);

    // Update SRS based on pronunciation score
    const grade = result.verdict === 'perfect' ? 5 : result.verdict === 'close' ? 3 : 0;
    const card = await getCard(currentQuestion.wordId);
    if (card) {
      const { id, wordId, ...cardInput } = card;
      const updated = updateSrs(cardInput, grade);
      await upsertCard({ id, wordId, ...updated });
    } else {
      const newCard = createInitialCard(currentQuestion.wordId);
      const { id, wordId, ...cardInput } = newCard;
      const updated = updateSrs(cardInput, grade);
      await upsertCard({ id, wordId, ...updated });
    }

    // Record speaking attempt
    const recognitionResults = alternatives.map(a => ({
      transcript: a.transcript,
      confidence: a.confidence,
      isFinal: true,
    }));
    await addSpeakAttempt({
      id: `speak-${Date.now()}`,
      wordId: currentQuestion.wordId,
      mode: 'word',
      expected: currentQuestion.correctAnswer,
      recognized: transcript,
      alternatives: recognitionResults,
      score: result.score,
      wordResults: result.wordResults,
      verdict: result.verdict,
      hint: hint ?? undefined,
      timestamp: new Date().toISOString(),
    });

    await incrementStat({ speakingSessions: 1, speakingScore: result.score });
  };

  const nextQuestion = () => {
    if (isLast) {
      setSessionStarted(false);
      setQuestions([]);
      setCurrentIndex(0);
    } else {
      setCurrentIndex(i => i + 1);
      setShowResult(false);
      setUserAnswer(null);
      setSpeakResult(null);
    }
  };

  if (!sessionStarted) {
    return (
      <div className="min-h-screen pb-24 safe-top pt-4 px-4 space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{t('practice.title')}</h1>
          <LangToggle />
        </header>

        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {MODES.map(({ mode, label, icon }) => (
            <button
              key={mode}
              onClick={() => {
                const newModes = selectedModes.includes(mode)
                  ? selectedModes.filter(m => m !== mode)
                  : [...selectedModes, mode];
                setSelectedModes(newModes);
              }}
              className={`card p-4 flex flex-col items-center gap-3 transition-all ${
                selectedModes.includes(mode)
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 ring-2 ring-primary-500/50'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-full text-primary-600 dark:text-primary-400">
                {icon}
              </div>
              <span className="font-medium text-center">{label}</span>
              {selectedModes.includes(mode) && (
                <CheckCircle weight="duotone" size={20} className="text-primary-500" />
              )}
            </button>
          ))}
        </div>

        <button
          onClick={startSession}
          disabled={selectedModes.length === 0 || words.length === 0}
          className="btn btn-primary w-full mt-6 py-4 text-lg"
        >
          {t('practice.startSession')} ({Math.min(20, words.length)} {t('common.loading')})
        </button>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const renderQuestion = () => {
    switch (currentQuestion.mode) {
      case 'multipleChoice':
        return (
          <ChoiceQuiz
            question={currentQuestion.prompt}
            options={currentQuestion.options!}
            correctAnswer={currentQuestion.correctAnswer}
            onAnswer={handleAnswer}
            disabled={showResult}
            showResult={showResult}
            userAnswer={userAnswer}
          />
        );
      case 'typing':
        return (
          <TypingInput
            onSubmit={handleAnswer}
            disabled={showResult}
            placeholder={currentQuestion.prompt}
            showResult={showResult}
            correctAnswer={currentQuestion.correctAnswer}
            userAnswer={userAnswer || undefined}
          />
        );
      case 'article':
        return (
          <ArticleButtons
            onSelect={handleAnswer}
            disabled={showResult}
            showResult={showResult}
            correctArticle={currentQuestion.correctAnswer as 'der' | 'die' | 'das'}
            userAnswer={userAnswer as 'der' | 'die' | 'das' | null}
          />
        );
      case 'listening':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-4">
              <SpeakButton text={currentQuestion.audioText!} size="lg" slow />
              <SpeakButton text={currentQuestion.audioText!} size="lg" slow={false} />
            </div>
            <TypingInput
              onSubmit={handleAnswer}
              disabled={showResult}
              placeholder={t('practice.listening')}
              showResult={showResult}
              correctAnswer={currentQuestion.correctAnswer}
              userAnswer={userAnswer || undefined}
            />
          </div>
        );
      case 'cloze':
        return (
          <div className="space-y-4">
            <p className="text-lg font-mono text-center bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
              {currentQuestion.clozeText}
            </p>
            <TypingInput
              onSubmit={handleAnswer}
              disabled={showResult}
              placeholder={t('practice.listening')}
              showResult={showResult}
              correctAnswer={currentQuestion.clozeAnswer!}
              userAnswer={userAnswer || undefined}
            />
          </div>
        );
      case 'sprechen':
        return (
          <div className="space-y-4">
            <p className="text-center text-lg">{currentQuestion.prompt}</p>
            <MicButton
              onResult={handleSpeakResult}
              onError={(e) => console.error(e)}
              onStateChange={() => {}}
              disabled={showResult}
              size="lg"
            />
            {showResult && speakResult && (
              <SpeakFeedback
                expected={speakResult.expected}
                recognized={speakResult.recognized}
                score={speakResult.score}
                wordResults={speakResult.wordResults}
                verdict={speakResult.verdict}
                hint={speakResult.hint}
                onRetry={() => { setShowResult(false); setSpeakResult(null); setUserAnswer(null); }}
                onContinue={nextQuestion}
                mode="word"
              />
            )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen pb-24 safe-top pt-4 px-4">
      <header className="flex items-center justify-between mb-4">
        <button onClick={() => { setSessionStarted(false); setQuestions([]); }} className="btn btn-ghost p-2">
          <CaretLeft weight="bold" size={20} />
        </button>
        <div className="text-center flex-1">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t('practice.question', { current: currentIndex + 1, total: questions.length })}
          </p>
        </div>
        <div className="w-10" />
      </header>

      <div className="card p-6 space-y-6">
        {renderQuestion()}

        {showResult && currentQuestion.mode !== 'sprechen' && (
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className={`text-center font-semibold ${
              userAnswer === currentQuestion.correctAnswer ? 'text-success-600' : 'text-error-600'
            }`}>
              {userAnswer === currentQuestion.correctAnswer ? t('practice.correct') : t('practice.incorrect')}
            </p>
            {userAnswer !== currentQuestion.correctAnswer && (
              <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-1">
                {t('common.loading')}: <code className="font-mono">{currentQuestion.correctAnswer}</code>
              </p>
            )}
            <GradeButtons
              onGrade={async () => {
                // SRS already handled in handleAnswer
              }}
              disabled={isLast}
            />
            <button
              onClick={nextQuestion}
              className="btn btn-primary w-full mt-4"
            >
              {isLast ? t('common.done') : t('common.next')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}