import React, { useState } from 'react';
import { SpeakerHigh, Waveform } from '@phosphor-icons/react';
import { useLang } from '@/contexts/lang';
import { useSettings } from '@/contexts/settings';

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
  sm: 16,
  md: 20,
  lg: 24,
} as const;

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
  const [slowMode, setSlowMode] = useState(slow || settings.ttsSpeed === 'slow');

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
        {speaking ? (
          <Waveform weight="duotone" size={iconSizes[size]} aria-hidden="true" />
        ) : (
          <SpeakerHigh weight="duotone" size={iconSizes[size]} aria-hidden="true" />
        )}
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