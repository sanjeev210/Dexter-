import React, { useState, useEffect } from 'react';
import { useLang } from '@/contexts/lang';
import { getPhrasesByLevel } from '@/data/phrases';
import { loadAllLevels } from '@/data/loader';
import { MicButton } from '@/components/MicButton';
import { SpeakFeedback } from '@/components/SpeakFeedback';
import { SpeakButton } from '@/components/SpeakButton';
import { LangToggle } from '@/components/LangToggle';
import { scorePronunciation } from '@/lib/pronounceScore';
import { getBestHint } from '@/lib/pronounceHints';
import { addSpeakAttempt, incrementStat } from '@/db/db';
import type { Word, PronunciationResult, PronunciationHint } from '@/types';

type SpeakMode = 'word' | 'phrase' | 'sentence' | 'free';

export function Speaking() {
  const { t, language } = useLang();
  const [mode, setMode] = useState<SpeakMode>('word');
  const [currentItem, setCurrentItem] = useState<Word | null>(null);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [speakResult, setSpeakResult] = useState<
    (PronunciationResult & {
      expected: string;
      recognized: string;
      hint?: PronunciationHint;
    }) | null
  >(null);
  const [words, setWords] = useState<Word[]>([]);
  const [freeText, setFreeText] = useState('');

  useEffect(() => {
    loadWords();
  }, []);

  const loadWords = async () => {
    const levels = await loadAllLevels();
    const allWords: Word[] = [];
    for (const levelWords of Object.values(levels)) {
      allWords.push(...levelWords);
    }
    setWords(allWords);
  };

  const handleSpeakResult = async (transcript: string, alternatives: { transcript: string; confidence: number }[]) => {
    if (!currentItem && mode !== 'free') return;
    const expected = mode === 'free' ? freeText : currentItem!.lemma;
    const result = scorePronunciation(expected, alternatives);
    const hint = getBestHint(expected, transcript);
    setSpeakResult({ ...result, expected, recognized: transcript });
    setShowResult(true);

    // Record attempt
    const recognitionResults = alternatives.map(a => ({
      transcript: a.transcript,
      confidence: a.confidence,
      isFinal: true,
    }));
    await addSpeakAttempt({
      id: `speak-${Date.now()}`,
      wordId: currentItem?.id || 'free',
      mode,
      expected,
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

  const nextItem = () => {
    if (mode === 'phrase') {
      const phrases = getPhrasesByLevel('A0');
      setPhraseIndex(i => (i + 1) % phrases.length);
    } else if (mode === 'sentence' && words.length > 0) {
      const sentenceWords = words.filter(w => w.example_de);
      setCurrentItem(sentenceWords[Math.floor(Math.random() * sentenceWords.length)]);
    } else if (mode === 'word' && words.length > 0) {
      setCurrentItem(words[Math.floor(Math.random() * words.length)]);
    }
    setShowResult(false);
    setSpeakResult(null);
  };

  const modes: { id: SpeakMode; label: string; icon: React.ReactNode }[] = [
    { id: 'word', label: t('speaking.modes.word'), icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg> },
    { id: 'phrase', label: t('speaking.modes.phrase'), icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" strokeWidth="2" strokeLinecap="round" /></svg> },
    { id: 'sentence', label: t('speaking.modes.sentence'), icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><polyline points="14 2 14 8 20 8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><line x1="16" y1="13" x2="8" y2="13" strokeWidth="2" strokeLinecap="round" /><line x1="16" y1="17" x2="8" y2="17" strokeWidth="2" strokeLinecap="round" /><polyline points="10 9 9 9 8 9" strokeWidth="2" strokeLinecap="round" /></svg> },
    { id: 'free', label: t('speaking.modes.free'), icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth="2" /><path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg> },
  ];

  // Initialize first item
  useEffect(() => {
    if (mode === 'word' && words.length > 0) {
      setCurrentItem(words[Math.floor(Math.random() * words.length)]);
    } else if (mode === 'phrase') {
      setPhraseIndex(0);
    } else if (mode === 'sentence' && words.length > 0) {
      const sentenceWords = words.filter(w => w.example_de);
      setCurrentItem(sentenceWords[Math.floor(Math.random() * sentenceWords.length)]);
    }
  }, [mode, words]);

  const currentPhrase = getPhrasesByLevel('A0')[phraseIndex];

  return (
    <div className="min-h-screen pb-24 safe-top pt-4 px-4 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('speaking.title')}</h1>
        <LangToggle />
      </header>

      {/* Mode Selector */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {modes.map(m => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`flex-shrink-0 flex flex-col items-center gap-1 px-4 py-3 rounded-card border-2 transition-all ${
              mode === m.id
                ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400'
                : 'border-navy-200 dark:border-navy-700 text-navy-600 dark:text-navy-400 hover:border-navy-300 dark:hover:border-navy-600'
            }`}
          >
            <div className="p-2 rounded-full bg-navy-100 dark:bg-navy-800">{m.icon}</div>
            <span className="text-xs font-medium">{m.label}</span>
          </button>
        ))}
      </div>

      {/* Practice Area */}
      <div className="card p-6 space-y-6">
        {mode === 'word' && currentItem && (
          <div className="text-center space-y-4">
            <SpeakButton text={currentItem.lemma} size="lg" slow />
            <SpeakButton text={currentItem.lemma} size="lg" slow={false} />
            <p className="text-5xl font-bold text-navy-900 dark:text-navy-100 font-display">{currentItem.lemma}</p>
            <p className="text-lg text-navy-500 dark:text-navy-400 font-mono">/{currentItem.ipa}/</p>
            <p className="text-navy-600 dark:text-navy-300">
              {language === 'hi' ? currentItem.meaning_hi : currentItem.meaning_en}
            </p>
          </div>
        )}

        {mode === 'phrase' && currentPhrase && (
          <div className="text-center space-y-4">
            <SpeakButton text={currentPhrase.de} size="lg" slow />
            <SpeakButton text={currentPhrase.de} size="lg" slow={false} />
            <p className="text-2xl font-bold leading-relaxed text-navy-900 dark:text-navy-100">{currentPhrase.de}</p>
            <p className="text-lg font-devanagari text-amber-600 dark:text-amber-400">
              {currentPhrase.hiPronunciation}
            </p>
            <p className="text-navy-600 dark:text-navy-300">
              {language === 'hi' ? currentPhrase.hi : currentPhrase.en}
            </p>
            <div className="flex justify-center gap-2">
              <button onClick={() => setPhraseIndex(i => (i - 1 + getPhrasesByLevel('A0').length) % getPhrasesByLevel('A0').length)} className="btn btn-secondary">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <span className="text-sm text-navy-500 dark:text-navy-400 self-center">
                {phraseIndex + 1} / {getPhrasesByLevel('A0').length}
              </span>
              <button onClick={() => setPhraseIndex(i => (i + 1) % getPhrasesByLevel('A0').length)} className="btn btn-secondary">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>
        )}

        {mode === 'sentence' && currentItem && (
          <div className="text-center space-y-4">
            <SpeakButton text={currentItem.example_de} size="lg" slow />
            <SpeakButton text={currentItem.example_de} size="lg" slow={false} />
            <p className="text-lg font-bold leading-relaxed text-navy-900 dark:text-navy-100">{currentItem.example_de}</p>
            <p className="text-navy-600 dark:text-navy-300">
              {language === 'hi' ? currentItem.example_hi : currentItem.example_en}
            </p>
            <button onClick={() => nextItem()} className="btn btn-secondary">
              {t('common.next')}
            </button>
          </div>
        )}

        {mode === 'free' && (
          <div className="text-center space-y-4">
            <p className="text-navy-600 dark:text-navy-300">
              {t('speaking.freeTest')}
            </p>
            <textarea
              value={freeText}
              onChange={e => setFreeText(e.target.value)}
              placeholder="Type or say anything in German..."
              className="input min-h-[100px] text-left resize-none"
              rows={4}
            />
            <p className="text-sm text-navy-500 dark:text-navy-400">
              {t('speaking.tapToRecord')}
            </p>
          </div>
        )}

        {/* Mic Button */}
        <div className="flex justify-center">
          <MicButton
            onResult={handleSpeakResult}
            onError={(e) => console.error(e)}
            onStateChange={() => {}}
            disabled={showResult}
            size="lg"
          />
        </div>

        {/* Result Feedback */}
        {showResult && speakResult && (
          <SpeakFeedback
            expected={speakResult.expected}
            recognized={speakResult.recognized}
            score={speakResult.score}
            wordResults={speakResult.wordResults}
            verdict={speakResult.verdict}
            hint={speakResult.hint}
            onRetry={() => { setShowResult(false); setSpeakResult(null); }}
            onContinue={nextItem}
            mode={mode}
          />
        )}
      </div>

      {/* Info */}
      <p className="text-xs text-navy-500 dark:text-navy-400 text-center px-4">
        {t('speaking.offlineWarning')}
      </p>
    </div>
  );
}