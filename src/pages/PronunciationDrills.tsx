import React, { useState } from 'react';
import { useLang } from '@/contexts/lang';
import { MINIMAL_PAIRS, PRONUNCIATION_CLUSTERS } from '@/data/pronunciation';
import { SpeakButton } from '@/components/SpeakButton';
import { LangToggle } from '@/components/LangToggle';

export function PronunciationDrills() {
  const { t, language } = useLang();
  const [activeTab, setActiveTab] = useState<'minimal' | 'clusters' | 'spelling'>('minimal');

  return (
    <div className="min-h-screen pb-24 safe-top pt-4 px-4 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('nav.alphabet')}</h1>
        <LangToggle />
      </header>

      {/* Tab Navigation */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
        {[
          { id: 'minimal', label: t('practice.listening') + ' / Minimal Pairs' },
          { id: 'clusters', label: 'Consonant Clusters' },
          { id: 'spelling', label: 'Buchstabieren' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as 'minimal' | 'clusters' | 'spelling')}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-white dark:bg-gray-900 shadow text-primary-600 dark:text-primary-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'minimal' && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
            Tap each word to hear the difference. Focus on the highlighted sound.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {MINIMAL_PAIRS.map((pair, index) => (
              <div key={index} className="card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    {pair.hint_en}
                  </span>
                  <span className="text-xs font-devanagari text-hindi-600 dark:text-hindi-400">
                    {pair.hint_hi}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { word: pair.word1, meaning: language === 'hi' ? pair.meaning1_hi : pair.meaning1_en, ipa: pair.ipa1 },
                    { word: pair.word2, meaning: language === 'hi' ? pair.meaning2_hi : pair.meaning2_en, ipa: pair.ipa2 },
                  ].map((w, i) => (
                    <div key={i} className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <SpeakButton text={w.word} size="md" className="mb-2" />
                      <p className="text-lg font-bold">{w.word}</p>
                      <p className="text-xs font-mono text-gray-500 dark:text-gray-400">/{w.ipa}/</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{w.meaning}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'clusters' && (
        <div className="space-y-6">
          {PRONUNCIATION_CLUSTERS.map((cluster, cIndex) => (
            <div key={cIndex} className="card p-4 space-y-4">
              <div>
                <h3 className="font-semibold text-lg">{cluster.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {language === 'hi' ? cluster.description_hi : cluster.description_en}
                </p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {cluster.examples.map((ex, eIndex) => (
                  <button
                    key={eIndex}
                    className="p-3 text-left bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{ex.word}</span>
                      <SpeakButton text={ex.word} size="sm" />
                    </div>
                    <p className="text-xs font-mono text-gray-500 dark:text-gray-400 mt-1">/{ex.ipa}/</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      {language === 'hi' ? ex.meaning_hi : ex.meaning_en}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'spelling' && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
            Listen to the word, then spell it out loud letter by letter.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {MINIMAL_PAIRS.slice(0, 20).map((pair, index) => (
              <div key={index} className="card p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <SpeakButton text={pair.word1} size="md" slow />
                  <span className="text-lg font-bold">{pair.word1}</span>
                </div>
                <p className="text-sm font-devanagari text-hindi-600 dark:text-hindi-400">
                  {pair.meaning1_hi}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                  {pair.hint_en}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}