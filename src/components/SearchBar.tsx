import React, { useState, useRef, useEffect } from 'react';
import { useLang } from '@/contexts/lang';
import { search, isSearchReady } from '@/lib/search';
import type { Word, Level, POS } from '@/types';

interface SearchBarProps {
  onSelect: (word: Word) => void;
  placeholder?: string;
  levelFilter?: string;
  posFilter?: string;
  className?: string;
}

export function SearchBar({
  onSelect,
  placeholder,
  levelFilter,
  posFilter,
  className = '',
}: SearchBarProps) {
  const { t, language } = useLang();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Word[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (query.trim() && isSearchReady()) {
        const searchResults = search(query, {
          level: levelFilter as Level | undefined,
          pos: posFilter as POS | undefined,
          limit: 10,
        });
        setResults(searchResults.map(r => r.word));
        setShowResults(true);
        setSelectedIndex(-1);
      } else {
        setResults([]);
        setShowResults(false);
      }
    }, 150);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, levelFilter, posFilter]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showResults || results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(i => Math.min(i + 1, results.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(i => Math.max(i - 1, -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          onSelect(results[selectedIndex]);
          setQuery('');
          setShowResults(false);
        }
        break;
      case 'Escape':
        setShowResults(false);
        inputRef.current?.blur();
        break;
    }
  };

  const handleFocus = () => {
    if (query.trim() && results.length > 0) {
      setShowResults(true);
    }
  };

  const handleBlur = () => {
    setTimeout(() => setShowResults(false), 200);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8" strokeWidth="2" />
          <path d="M21 21l-4.35-4.35" strokeWidth="2" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder || t('common.loading')}
          className="input pl-10 pr-4"
          aria-label={placeholder || t('common.loading')}
          aria-autocomplete="list"
          aria-controls="search-results"
          aria-expanded={showResults}
          autoComplete="off"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            aria-label="Clear search"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <line x1="18" y1="6" x2="6" y2="18" strokeWidth="2" />
              <line x1="6" y1="6" x2="18" y2="18" strokeWidth="2" />
            </svg>
          </button>
        )}
      </div>

      {showResults && results.length > 0 && (
        <ul
          id="search-results"
          className="absolute top-full left-0 right-0 mt-1 card shadow-lg overflow-hidden z-50 max-h-96 overflow-y-auto"
          role="listbox"
        >
          {results.map((word, index) => (
            <li
              key={word.id}
              onClick={() => {
                onSelect(word);
                setQuery('');
                setShowResults(false);
              }}
              className={`px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer flex items-center gap-3 ${
                index === selectedIndex ? 'bg-primary-50 dark:bg-primary-900/30' : ''
              }`}
              role="option"
              aria-selected={index === selectedIndex}
            >
              {word.article && (
                <span className={`px-2 py-0.5 rounded text-xs font-semibold ${{
                  der: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
                  die: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
                  das: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
                }[word.article]}`}>
                  {word.article}
                </span>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{word.lemma}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                  {language === 'hi' ? word.meaning_hi : word.meaning_en}
                </p>
              </div>
              <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">/{word.ipa}/</span>
            </li>
          ))}
        </ul>
      )}

      {showResults && results.length === 0 && query.trim() && (
        <div className="absolute top-full left-0 right-0 mt-1 card shadow-lg p-4 text-center z-50">
          <p className="text-gray-500 dark:text-gray-400">{t('common.loading')}</p>
        </div>
      )}
    </div>
  );
}