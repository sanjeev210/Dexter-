import React, { useState } from 'react';
import { useLang } from '@/contexts/LangContext';
import { useSettings } from '@/contexts/SettingsContext';

interface SpeakButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  slow?: boolean;
  onEnd?: () => void;
  className?: string;
}

const sizeClasses = {
  sm: 'p-1.5 min-w-[36px] min-h-[36px]',
  md: 'p-2 min-w-[44px] min-h-[44px]',
  lg: 'p-3 min-w-[52px] min-h-[52px]',
};

const iconSizes = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
};

export function SpeakButton({
  text,
  size = 'md',
  slow = false,
  onEnd,
  className = '',
}: SpeakButtonProps) {
  const { t } = useLang();
  const { settings } = useSettings();
  const [speaking, setSpeaking] = useState(false);
  const [slowMode, setSlowMode] = useState(settings.ttsSpeed === 'slow');

  const handleClick = async () => {
    if (speaking) return;
    setSpeaking(true);
    try {
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'de-DE';
        utterance.rate = slowMode ? 0.6 : 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        utterance.onend = () => {
          setSpeaking(false);
          onEnd?.();
        };
        utterance.onerror = () => setSpeaking(false);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      }
    } catch {
      setSpeaking(false);
    }
  };

  const toggleSlow = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSlowMode(prev => !prev);
  };

  return (
    <div className={`inline-flex items-center gap-1 ${className}`}>
      <button
        onClick={handleClick}
        disabled={speaking}
        className={`btn btn-secondary ${sizeClasses[size]} ${speaking ? 'bg-primary-100 dark:bg-primary-900/30' : ''}`}
        aria-label={speaking ? t('common.loading') : `${t('common.loading')} (${slowMode ? 'slow' : 'normal'})`}
        aria-pressed={speaking}
      >
        <svg className={iconSizes[size]} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" aria-hidden="true">
          {speaking ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v-4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1a1 1 0 011 1v3.586a1 1 0 01-.293.707l-5.586 5.586a1 1 0 01-1.414-1.414l5.586-5.586a1 1 0 011.414 0z" />
          )}
        </svg>
      </button>

      <button
        onClick={toggleSlow}
        className={`btn btn-secondary ${sizeClasses[size]} ${slowMode ? 'bg-primary-100 dark:bg-primary-900/30' : ''}`}
        aria-label={slowMode ? 'Normal speed' : 'Slow speed'}
        aria-pressed={slowMode}
      >
        <span className={`font-mono font-semibold ${slowMode ? 'text-primary-600 dark:text-primary-400' : ''}`}>
          {slowMode ? '½' : '1×'}
        </span>
      </button>
    </div>
  );
}