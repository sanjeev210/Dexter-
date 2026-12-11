import React, { useState, useRef, useEffect } from 'react';
import { useLang } from '@/contexts/LangContext';
import { useSettings } from '@/contexts/SettingsContext';

interface ChoiceQuizProps {
  question: string;
  options: string[];
  correctAnswer: string;
  onAnswer: (selected: string) => void;
  disabled?: boolean;
  showResult?: boolean;
  userAnswer?: string | null;
}

export function ChoiceQuiz({
  question,
  options,
  correctAnswer,
  onAnswer,
  disabled = false,
  showResult = false,
  userAnswer,
}: ChoiceQuizProps) {
  const { t, language } = useLang();
  const [selected, setSelected] = useState<string | null>(userAnswer ?? null);
  const [keyboardIndex, setKeyboardIndex] = useState(0);
  const buttonsRef = useRef<HTMLButtonElement[]>([]);

  useEffect(() => {
    if (showResult && userAnswer) {
      setSelected(userAnswer);
    } else if (!showResult) {
      setSelected(null);
      setKeyboardIndex(0);
    }
  }, [showResult, userAnswer]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        e.preventDefault();
        setKeyboardIndex(i => (i + 1) % options.length);
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        e.preventDefault();
        setKeyboardIndex(i => (i - 1 + options.length) % options.length);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (selected === null) {
          onAnswer(options[keyboardIndex]);
        }
        break;
      case '1':
      case '2':
      case '3':
      case '4':
        const idx = parseInt(e.key, 10) - 1;
        if (idx < options.length && selected === null) {
          onAnswer(options[idx]);
        }
        break;
    }
  };

  const handleClick = (option: string) => {
    if (disabled || selected !== null) return;
    setSelected(option);
    onAnswer(option);
  };

  return (
    <div className="w-full" onKeyDown={handleKeyDown} tabIndex={0} role="radiogroup" aria-label={question}>
      <p className="mb-4 text-lg font-medium">{question}</p>
      <div className="space-y-2" role="radiogroup">
        {options.map((option, index) => {
          const isCorrect = option === correctAnswer;
          const isSelected = selected === option;
          const showCorrect = showResult && isCorrect;
          const showIncorrect = showResult && isSelected && !isCorrect;

          let buttonClass = 'btn btn-secondary text-left w-full min-h-[52px] transition-all';
          if (showCorrect) buttonClass += ' bg-success-100 border-success-500 text-success-800 dark:bg-success-900/30 dark:border-success-500 dark:text-success-300';
          else if (showIncorrect) buttonClass += ' bg-error-100 border-error-500 text-error-800 dark:bg-error-900/30 dark:border-error-500 dark:text-error-300';
          else if (isSelected) buttonClass += ' ring-2 ring-primary-500 border-primary-500';
          else if (keyboardIndex === index && !showResult) buttonClass += ' ring-2 ring-primary-500/50';

          return (
            <button
              key={option}
              ref={el => { buttonsRef.current[index] = el!; }}
              onClick={() => handleClick(option)}
              disabled={disabled || selected !== null || showResult}
              className={buttonClass}
              aria-pressed={isSelected}
              aria-label={`${index + 1}. ${option}`}
            >
              <span className="flex items-center gap-3 w-full">
                <span className="flex-shrink-0 w-8 h-8 rounded-full border-2 border-current flex items-center justify-center font-mono text-sm">
                  {index + 1}
                </span>
                <span className="flex-1 text-left">{option}</span>
                {showResult && isCorrect && (
                  <svg className="w-5 h-5 text-success-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
                {showResult && isSelected && !isCorrect && (
                  <svg className="w-5 h-5 text-error-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}