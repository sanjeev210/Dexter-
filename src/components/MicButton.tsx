import React, { useState, useEffect, useRef } from 'react';
import { useLang } from '@/contexts/LangContext';

type MicState = 'idle' | 'listening' | 'processing' | 'error' | 'denied' | 'unsupported';

interface MicButtonProps {
  onResult: (transcript: string, alternatives: { transcript: string; confidence: number }[]) => void;
  onError: (error: string) => void;
  onStateChange: (state: MicState) => void;
  disabled?: boolean;
  lang?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-20 h-20',
};

const iconSizes = {
  sm: 'w-5 h-5',
  md: 'w-7 h-7',
  lg: 'w-9 h-9',
};

const pulseClasses = {
  listening: 'animate-pulse',
  processing: 'animate-spin',
  idle: '',
  error: 'animate-pulse',
  denied: '',
  unsupported: '',
};

export function MicButton({
  onResult,
  onError,
  onStateChange,
  disabled = false,
  lang = 'de-DE',
  className = '',
  size = 'md',
}: MicButtonProps) {
  const { t } = useLang();
  const [state, setState] = useState<MicState>('idle');
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const win = window as Window & { SpeechRecognition?: any; webkitSpeechRecognition?: any };
    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSupported(false);
      setState('unsupported');
      onStateChange('unsupported');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = lang;
    recognition.maxAlternatives = 5;

    recognition.onstart = () => {
      setState('listening');
      onStateChange('listening');
    };

    recognition.onresult = (event: any) => {
      const results: { transcript: string; confidence: number }[] = [];
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        for (let j = 0; j < result.length; j++) {
          results.push({
            transcript: result[j].transcript,
            confidence: result[j].confidence,
          });
        }
        if (result.isFinal) {
          finalTranscript = result[0].transcript;
        }
      }

      if (finalTranscript) {
        onResult(finalTranscript, results);
        setState('processing');
        onStateChange('processing');
      }
    };

    recognition.onerror = (event: any) => {
      let errorState: MicState = 'error';
      let errorMessage = event.error;

      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        errorState = 'denied';
        errorMessage = t('speaking.micDenied');
      } else if (event.error === 'no-speech') {
        errorMessage = t('speaking.listening') + ' - no speech detected';
      } else if (event.error === 'network') {
        errorMessage = t('speaking.httpsRequired');
      }

      setState(errorState);
      onStateChange(errorState);
      onError(errorMessage);
    };

    recognition.onend = () => {
      if (state === 'listening' || state === 'processing') {
        setState('idle');
        onStateChange('idle');
      }
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
    };
  }, [lang, onResult, onError, onStateChange, state, t]);

  const startListening = () => {
    if (!supported || disabled || state !== 'idle') return;
    try {
      recognitionRef.current?.start();
    } catch (e) {
      setState('error');
      onError(t('speaking.micDenied'));
    }
  };

  const stopListening = () => {
    if (state === 'listening') {
      recognitionRef.current?.stop();
    }
  };

  const handleClick = () => {
    if (state === 'idle') {
      startListening();
    } else if (state === 'listening') {
      stopListening();
    }
  };

  if (!supported || state === 'unsupported') {
    return (
      <div className={`flex flex-col items-center gap-2 ${className}`}>
        <div className={`relative ${sizeClasses[size]}`}>
          <button
            disabled
            className={`btn btn-secondary w-full h-full ${sizeClasses[size]} opacity-50`}
            aria-label={t('speaking.notSupported')}
          >
            <svg className={iconSizes[size]} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v-4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              <line x1="4" y1="4" x2="20" y2="20" strokeWidth="2" />
            </svg>
          </button>
          {state === 'listening' && (
            <div className="absolute inset-0 rounded-full border-2 border-primary-500 animate-ping opacity-75" />
          )}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center px-2">
          {t('speaking.notSupported')}
        </p>
      </div>
    );
  }

  const getAriaLabel = () => {
    switch (state) {
      case 'listening': return t('speaking.listening');
      case 'processing': return t('speaking.processing');
      case 'error': return t('common.error');
      case 'denied': return t('speaking.micDenied');
      default: return t('speaking.tapToRecord');
    }
  };

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <div className="relative">
        <button
          onClick={handleClick}
          disabled={disabled || state === 'processing' || state === 'denied'}
          className={`btn btn-secondary relative ${sizeClasses[size]} ${
            state === 'listening' ? 'bg-primary-100 dark:bg-primary-900/30 ring-2 ring-primary-500' :
            state === 'error' ? 'bg-error-100 dark:bg-error-900/30 ring-2 ring-error-500' :
            state === 'denied' ? 'opacity-50' : ''
          }`}
          aria-label={getAriaLabel()}
          aria-pressed={state === 'listening'}
        >
          <svg className={`${iconSizes[size]} ${pulseClasses[state]}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            {state === 'listening' ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v-4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            ) : state === 'processing' ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            ) : state === 'error' || state === 'denied' ? (
              <>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v-4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                <line x1="4" y1="4" x2="20" y2="20" strokeWidth="2" />
              </>
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v-4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            )}
          </svg>
        </button>

        {state === 'listening' && (
          <div className="absolute inset-0 rounded-full border-2 border-primary-500 animate-ping opacity-75" aria-hidden="true" />
        )}

        {state === 'processing' && (
          <div className="absolute inset-0 rounded-full border-2 border-primary-500 animate-spin opacity-75" aria-hidden="true" />
        )}
      </div>

      <p className={`text-xs text-center px-2 transition-colors ${
        state === 'listening' ? 'text-primary-600 dark:text-primary-400' :
        state === 'processing' ? 'text-primary-600 dark:text-primary-400' :
        state === 'error' || state === 'denied' ? 'text-error-600 dark:text-error-400' :
        'text-gray-500 dark:text-gray-400'
      }`}>
        {state === 'listening' && t('speaking.listening')}
        {state === 'processing' && t('speaking.processing')}
        {state === 'error' && t('common.error')}
        {state === 'denied' && t('speaking.micDenied')}
        {state === 'idle' && t('speaking.tapToRecord')}
      </p>
    </div>
  );
}