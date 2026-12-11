import React from 'react';
import { useLang } from '@/contexts/LangContext';

export function LangToggle() {
  const { language, toggleLanguage } = useLang();

  return (
    <button
      onClick={toggleLanguage}
      className="btn btn-secondary px-3 py-1.5 gap-2 min-w-[80px]"
      aria-label="Toggle language"
      aria-pressed={language === 'hi'}
    >
      <span className="font-semibold text-sm">{language === 'en' ? 'EN' : 'हि'}</span>
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
      </svg>
    </button>
  );
}