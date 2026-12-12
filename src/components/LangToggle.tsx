import React from 'react';
import { Globe } from '@phosphor-icons/react';
import { useLang } from '@/contexts/lang';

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
      <Globe weight="duotone" size={16} aria-hidden="true" />
    </button>
  );
}
