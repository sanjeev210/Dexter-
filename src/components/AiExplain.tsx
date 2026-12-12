import React, { useState } from 'react';
import { useLang } from '@/contexts/lang';
import { explainWord, isAiConfigured, type AiExplanation } from '@/lib/api';
import type { Word } from '@/types';

interface AiExplainProps {
  word: Word;
}

export function AiExplain({ word }: AiExplainProps) {
  const { t, language } = useLang();
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'done'>('idle');
  const [explanation, setExplanation] = useState<AiExplanation | null>(null);

  if (!isAiConfigured()) return null;

  const handleExplain = async () => {
    if (status === 'loading') return;
    setStatus('loading');
    try {
      const result = await explainWord({
        word: word.lemma,
        level: word.level,
        pos: word.pos,
        meaning: word.meaning_en,
        example: word.example_de,
        language,
      });
      setExplanation(result);
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="w-full text-left">
      <button
        type="button"
        onClick={handleExplain}
        disabled={status === 'loading'}
        className="btn btn-secondary text-sm w-full"
        aria-expanded={status === 'done'}
      >
        {status === 'loading' ? t('common.loading') : t('ai.explain')}
      </button>

      {status === 'error' && (
        <p role="alert" className="mt-2 text-sm text-error-600 dark:text-error-400">
          {t('ai.error')}
        </p>
      )}

      {status === 'done' && explanation && (
        <div className="mt-2 rounded-lg bg-gray-50 dark:bg-gray-800 p-3 text-sm space-y-2">
          <p>{language === 'hi' ? explanation.explanation_hi : explanation.explanation_en}</p>
          {explanation.examples.length > 0 && (
            <ul className="list-disc pl-5 space-y-1">
              {explanation.examples.map(example => (
                <li key={example}>{example}</li>
              ))}
            </ul>
          )}
          {(language === 'hi' ? explanation.tip_hi : explanation.tip_en) && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {language === 'hi' ? explanation.tip_hi : explanation.tip_en}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
