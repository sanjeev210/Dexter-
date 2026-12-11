import React, { useRef, useEffect, useState } from 'react';
import { useLang } from '@/contexts/LangContext';
import { normalizeGerman } from '@/lib/normalize';

interface TypingInputProps {
  onSubmit: (answer: string) => void;
  disabled?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  showResult?: boolean;
  correctAnswer?: string;
  userAnswer?: string;
}

const UMLAUT_KEYS = ['ä', 'ö', 'ü', 'ß'] as const;

export function TypingInput({
  onSubmit,
  disabled = false,
  placeholder,
  autoFocus = true,
  showResult = false,
  correctAnswer,
  userAnswer,
}: TypingInputProps) {
  const { t } = useLang();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(userAnswer ?? '');
  const [isCorrect, setIsCorrect] = useState(false);

  useEffect(() => {
    if (autoFocus && inputRef.current && !disabled) {
      inputRef.current.focus();
    }
  }, [autoFocus, disabled]);

  useEffect(() => {
    if (showResult && correctAnswer && userAnswer) {
      setValue(userAnswer);
      setIsCorrect(normalizeGerman(userAnswer) === normalizeGerman(correctAnswer));
    } else if (!showResult) {
      setValue('');
      setIsCorrect(false);
    }
  }, [showResult, correctAnswer, userAnswer]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !disabled && !showResult && value.trim()) {
      e.preventDefault();
      onSubmit(value.trim());
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!disabled && !showResult) {
      setValue(e.target.value);
    }
  };

  const insertUmlaut = (char: string) => {
    if (disabled || showResult) return;
    const input = inputRef.current;
    if (input) {
      const start = input.selectionStart ?? 0;
      const end = input.selectionEnd ?? 0;
      const newValue = value.slice(0, start) + char + value.slice(end);
      setValue(newValue);
      setTimeout(() => {
        input.selectionStart = input.selectionEnd = start + 1;
        input.focus();
      }, 0);
    }
  };

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled || showResult}
        placeholder={placeholder || t('common.loading')}
        className={`input font-mono text-lg ${showResult ? (isCorrect ? 'border-success-500 bg-success-50 dark:bg-success-900/20' : 'border-error-500 bg-error-50 dark:bg-error-900/20') : ''}`}
        aria-label={placeholder}
        autoComplete="off"
        spellCheck={false}
      />

      {!showResult && !disabled && (
        <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label={t('alphabet.tapToHear')}>
          {UMLAUT_KEYS.map(char => (
            <button
              key={char}
              type="button"
              onClick={() => insertUmlaut(char)}
              className="btn btn-secondary px-3 py-1.5 text-lg font-mono min-w-[44px]"
              aria-label={`Insert ${char}`}
            >
              {char}
            </button>
          ))}
        </div>
      )}

      {showResult && correctAnswer && (
        <p className={`mt-2 text-sm ${isCorrect ? 'text-success-600 dark:text-success-400' : 'text-error-600 dark:text-error-400'}`}>
          {isCorrect ? t('practice.correct') : t('practice.incorrect')}
          {!isCorrect && (
            <> — {t('common.loading')}: <code className="font-mono">{correctAnswer}</code></>
          )}
        </p>
      )}
    </div>
  );
}