import React, { useState } from 'react';
import {
  ArrowClockwise,
  CaretDown,
  CaretRight,
  CheckCircle,
  Lightbulb,
  MinusCircle,
  Plus,
  ThumbsUp,
} from '@phosphor-icons/react';
import { useLang } from '@/contexts/lang';
import type { WordResult, PronunciationHint } from '@/types';
import { SpeakButton } from './SpeakButton';

interface SpeakFeedbackProps {
  expected: string;
  recognized: string;
  score: number;
  wordResults: WordResult[];
  verdict: 'perfect' | 'close' | 'retry';
  hint?: PronunciationHint;
  onRetry: () => void;
  onContinue?: () => void;
  mode?: 'word' | 'phrase' | 'sentence' | 'free';
}

const verdictColors = {
  perfect: 'text-success-600 dark:text-success-400 bg-success-100 dark:bg-success-900/30 border-success-500',
  close: 'text-warning-600 dark:text-warning-400 bg-warning-100 dark:bg-warning-900/30 border-warning-500',
  retry: 'text-error-600 dark:text-error-400 bg-error-100 dark:bg-error-900/30 border-error-500',
};

const verdictIcons = {
  perfect: <CheckCircle weight="duotone" size={32} aria-hidden="true" />,
  close: <ThumbsUp weight="duotone" size={32} aria-hidden="true" />,
  retry: <ArrowClockwise weight="duotone" size={32} aria-hidden="true" />,
};

const verdictTexts = {
  perfect: { en: 'Perfect!', hi: 'बिल्कुल सही!' },
  close: { en: 'Close!', hi: 'करीब!' },
  retry: { en: 'Try Again', hi: 'फिर कोशिश करें' },
};

export function SpeakFeedback({
  expected,
  recognized: _recognized,
  score,
  wordResults,
  verdict,
  hint,
  onRetry,
  onContinue,
  mode = 'word',
}: SpeakFeedbackProps) {
  const { t, language } = useLang();
  const [showDetails, setShowDetails] = useState(false);

  const feedbackText = verdictTexts[verdict][language === 'hi' ? 'hi' : 'en'];

  return (
    <div className="card p-4 space-y-4 animate-flip-in">
      {/* Score Header */}
      <div className={`flex items-center gap-4 p-3 rounded-xl border-2 ${verdictColors[verdict]}`}>
        <div className="flex-shrink-0">{verdictIcons[verdict]}</div>
        <div className="flex-1">
          <p className="text-lg font-bold">{feedbackText}</p>
          <p className="text-sm opacity-80">
            {t('speaking.score', { score: score.toString() })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold">{score}%</p>
        </div>
      </div>

      {/* Word-by-word comparison */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
          {mode === 'word' ? t('flashcard.meaning') : t('common.loading')}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {wordResults.map((wr, index) => {
            const colors = {
              match: 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-300 border-success-300',
              wrong: 'bg-error-100 text-error-800 dark:bg-error-900/30 dark:text-error-300 border-error-300',
              missing: 'bg-warning-100 text-warning-800 dark:bg-warning-900/30 dark:text-warning-300 border-warning-300 line-through',
              extra: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 border-purple-300',
            };

            return (
              <span
                key={index}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-sm font-mono ${colors[wr.status]}`}
                title={wr.status}
              >
                {wr.status === 'missing' && <MinusCircle weight="bold" size={12} className="opacity-50" aria-hidden="true" />}
                {wr.status === 'extra' && <Plus weight="bold" size={12} className="opacity-50" aria-hidden="true" />}
                {wr.expected || wr.recognized}
                {wr.status === 'wrong' && (
                  <>
                    <CaretRight weight="bold" size={12} className="opacity-60" aria-hidden="true" />
                    <span>{wr.recognized}</span>
                  </>
                )}
              </span>
            );
          })}
        </div>

        {wordResults.some(w => w.status !== 'match') && (
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"
          >
            <CaretDown
              weight="bold"
              size={16}
              className={`transition-transform ${showDetails ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
            {showDetails ? t('common.close') : t('common.loading')}
          </button>
        )}

        {showDetails && (
          <div className="mt-2 space-y-1 text-xs text-gray-600 dark:text-gray-400 font-mono">
            {wordResults.map((wr, index) => (
              <div key={index} className="flex gap-2">
                <span className="w-8 text-right opacity-50">{index + 1}.</span>
                <span className="flex-1">{wr.expected || '(missing)'}</span>
                <span className="w-8 text-center text-primary-500">{Math.round(wr.similarity * 100)}%</span>
                <span className="flex-1 text-right">{wr.recognized || '(missing)'}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hint */}
      {hint && (
        <div className="p-3 rounded-lg bg-hindi-50 dark:bg-hindi-900/20 border border-hindi-200 dark:border-hindi-800">
          <p className="text-sm font-medium text-hindi-800 dark:text-hindi-200 flex items-center gap-1">
            <Lightbulb weight="duotone" size={16} aria-hidden="true" />
            {t('speaking.hint', { hint: '' })}
          </p>
          <p className="mt-1 text-sm text-hindi-700 dark:text-hindi-300">
            {language === 'hi' ? hint.hint_hi : hint.hint_en}
          </p>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2 pt-2">
        <SpeakButton
          text={expected}
          slow
          size="md"
          className="flex-1 min-w-[120px]"
        />
        <SpeakButton
          text={expected}
          slow={false}
          size="md"
          className="flex-1 min-w-[120px]"
        />
        <button
          onClick={onRetry}
          className="btn btn-primary flex-1 min-w-[120px]"
        >
          {t('speaking.retryBtn')}
        </button>
        {onContinue && (
          <button
            onClick={onContinue}
            className="btn btn-secondary flex-1 min-w-[120px]"
          >
            {t('common.next')}
          </button>
        )}
      </div>

      {/* Info note */}
      <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
        {t('speaking.offlineWarning')}
      </p>
    </div>
  );
}