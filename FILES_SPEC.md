# Dexter - File Specification

## Root Configuration

| File | Responsibility |
|------|----------------|
| `package.json` | Dependencies, scripts (dev, build, test, vocab, lint, typecheck) |
| `vite.config.ts` | Vite config: React, PWA plugin (base "/Dexter-/"), aliases, build chunks |
| `tsconfig.json` | TypeScript strict mode, path aliases (@/*), DOM lib |
| `tailwind.config.js` | Design tokens: colors, fonts (Devanagari), darkMode class, phone min-width |
| `index.html` | Entry HTML: manifest link, theme-color, viewport, Noto Sans Devanagari preload |
| `README.md` | Project overview, quick start, features, data sources link, license |
| `PLAN.md` | Build plan with milestones, agent map, definition of done |
| `FILES_SPEC.md` | This file - complete file tree with responsibilities |
| `DATA_SOURCES.md` | License attribution for all vocabulary sources (Kaikki, Leipzig, Tatoeba) |
| `REVIEW.md` | Linguist review log: batch, date, reviewer, issues found, resolved |
| `.github/workflows/deploy.yml` | GitHub Actions: lint → typecheck → test → build → deploy to Pages |

---

## Source Entry Points

| File | Responsibility |
|------|----------------|
| `src/main.tsx` | React root, providers (Router, Theme, Lang, Settings, DB), register SW |
| `src/App.tsx` | Routes, BottomNav layout, Suspense boundaries for lazy pages |

---

## Core Types

| File | Responsibility |
|------|----------------|
| `src/types.ts` | All shared TypeScript interfaces: Word, Level, POS, Article, SrsCard, Settings, QuizQuestion, SpeakAttempt, PronunciationScorer, RecognitionResult, WordResult |

---

## Database Layer (Dexie)

| File | Responsibility |
|------|----------------|
| `src/db/db.ts` | Dexie database: tables (progress, stats, settings, speakingAttempts), schema versions, migrations |
| `src/db/backup.ts` | Export/import JSON (all tables + version + timestamp), validation, merge strategy |

---

## Spaced Repetition & Quiz Logic

| File | Responsibility |
|------|----------------|
| `src/lib/srs.ts` | SM-2 algorithm: updateSrs(card, grade) → new card; pure functions, property tests |
| `src/lib/quiz.ts` | 6 quiz builders: multipleChoice, typing, article, listening, cloze, sprechen; distractor generation |
| `src/lib/normalize.ts` | Answer normalization: case, whitespace, ä/ö/ü/ß ↔ ae/oe/ue/ss, article stripping |
| `src/lib/stats.ts` | Streak, daily goal, accuracy, weak words, per-level progress, speaking accuracy, most-missed sounds |

---

## Speech & Pronunciation

| File | Responsibility |
|------|----------------|
| `src/lib/speech.ts` | AudioProvider interface + WebSpeechProvider: speak(text, {slow}), cancel, voices, iOS handling |
| `src/lib/recognize.ts` | RecognitionProvider interface + WebSpeechProvider: start/stop/abort, onResult/onError/onEnd, browser detection |
| `src/lib/pronounceScore.ts` | Scoring: normalize → word-level Levenshtein diff → best alternative → {score, wordResults[], verdict} |
| `src/lib/pronounceHints.ts` | Rule-based hints for Hindi-speaker mistakes (w/v, ü/ö, ch, sch, z, ie/ei, r, vowel length), EN + HI |
| `src/lib/search.ts` | FlexSearch index over lemma/meaning_en/meaning_hi with level/POS filters, Web Worker ready |

---

## Data Files (Lazy-Loaded)

| File | Responsibility |
|------|----------------|
| `src/data/levels/a0.json` ... `c1.json` | Vocabulary per CEFR level (Word[]), ~6000-7000 total, lazy-loaded via dynamic import |
| `src/data/loader.ts` | loadLevel(level): Promise<Word[]> - dynamic import with caching |
| `src/data/alphabet.ts` | Alphabet data: A-Z, ä, ö, ü, ß → {name, ipa, hindiApprox, examples[]} |
| `src/data/pronunciation.ts` | Drills: umlauts, diphthongs, clusters, long/short vowels, minimal pairs |
| `src/data/phrases.ts` | ~150 phrases A0-B1: {de, en, hi, hiPronunciation, level, topic} |

---

## Components (src/components/)

| File | Responsibility |
|------|----------------|
| `BottomNav.tsx` | Fixed bottom bar: 5 icons (Home, Alphabet, Learn, Practice, Stats), active state |
| `WordCard.tsx` | Lemma, article (colored), meaning_en/hi, IPA, example, SpeakButton |
| `Flashcard.tsx` | Flip animation, front (lemma+article), back (meanings+example+IPA), keyboard shortcuts |
| `GradeButtons.tsx` | Again/Hard/Good/Easy with haptic feedback, disabled during flip |
| `ChoiceQuiz.tsx` | 4-option multiple choice, keyboard nav, distractor display, result feedback |
| `TypingInput.tsx` | Input with virtual keys for ä/ö/ü/ß, auto-focus, Enter submits, normalization |
| `ArticleButtons.tsx` | Large der/die/das buttons (color-coded), touch-friendly, keyboard 1/2/3 |
| `SpeakButton.tsx` | TTS trigger, slow/normal toggle, loading spinner, uses AudioProvider |
| `MicButton.tsx` | States: idle/listening/processing/error, pulse animation, permission handling |
| `SpeakFeedback.tsx` | Word-by-word diff (green/orange/red), score, verdict, hint, replay slow/normal, retry |
| `LevelPicker.tsx` | Horizontal scroll cards: level badge, progress ring, word count, lock state |
| `TopicPicker.tsx` | Grid: topic name, word count, progress, select → Learn flow |
| `ProgressChart.tsx` | SVG charts: daily streak, weekly activity, level progress bars |
| `StreakBadge.tsx` | Fire icon, count, flame animation, freeze indicator |
| `SearchBar.tsx` | Debounced input, FlexSearch results, level/POS filters, keyboard accessible |
| `LangToggle.tsx` | EN/हिन्दी switch, persists to settings, updates react-i18next or context |
| `ThemeToggle.tsx` | Light/Dark/System, persists, applies darkMode class to html |

---

## Pages (src/pages/)

| File | Responsibility |
|------|----------------|
| `Home.tsx` | Daily goal ring, streak badge, continue learning (deep link), mic shortcut to Speaking |
| `Alphabet.tsx` | Letter grid, tap → speak + show details (IPA, Hindi approx, examples) |
| `PronunciationDrills.tsx` | Minimal pairs (tap to hear both), Buchstabieren (spell aloud with recognition) |
| `Learn.tsx` | LevelPicker → TopicPicker → WordList → Flashcard flow, SRS due cards first |
| `Practice.tsx` | 6 mode cards (MC, Typing, Article, Listening, Cloze, Sprechen), session settings |
| `Speaking.tsx` | 4 modes: Word Repeat, Phrase Repeat, Sentence Repeat (from example_de), Free Test |
| `Stats.tsx` | Streak, accuracy trend, weak words list, per-level progress, speaking accuracy, sounds |
| `Settings.tsx` | Export/import progress, TTS speed, daily goal, streak freeze, theme, language, reset, about |

---

## Build Scripts

| File | Responsibility |
|------|----------------|
| `scripts/build-vocab.ts` | Fetch Kaikki + Leipzig → filter → assign levels → enrich (IPA, plural, perfekt) → write level JSONs |
| `scripts/validate-vocab.ts` | Load all levels → validate schema (no dupes, required fields, article/plural/perfekt rules, counts) → report |
| `scripts/translate.ts` | Batch translate meaning_hi, example_en, example_hi via LibreTranslate/Google → flag needs_review |

---

## Tests

| File | Responsibility |
|------|----------------|
| `tests/unit/srs.test.ts` | SM-2 property tests: intervals, easeFactor bounds, grade transitions |
| `tests/unit/normalize.test.ts` | Answer check: case, whitespace, umlauts, article stripping |
| `tests/unit/quiz.test.ts` | All 6 modes: distractors, determinism, typing normalization |
| `tests/unit/validate.test.ts` | Schema validation: valid/invalid fixtures |
| `tests/unit/pronounceScore.test.ts` | Scoring algorithm: perfect, close, retry, minimal pairs, best alternative |
| `tests/unit/pronounceHints.test.ts` | Hindi-speaker rules: all 12 patterns + minimal pairs |
| `tests/unit/stats.test.ts` | Streak, daily goal, accuracy, weak words, level progress |
| `tests/integration/db.test.ts` | Dexie CRUD: progress, stats, settings, speakingAttempts (fake-indexeddb) |
| `tests/integration/speech.test.ts` | Mocked SpeechSynthesis/Recognition: speak, recognize, error states |
| `tests/e2e/smoke.spec.ts` | Playwright: app load, nav, alphabet, learn flow, practice modes, speaking, stats, settings, PWA, mobile |

---

## File Tree Summary

```
Dexter-/
├── .github/workflows/deploy.yml
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
├── index.html
├── README.md
├── PLAN.md
├── FILES_SPEC.md
├── DATA_SOURCES.md
├── REVIEW.md
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── types.ts
│   ├── db/
│   │   ├── db.ts
│   │   └── backup.ts
│   ├── lib/
│   │   ├── srs.ts
│   │   ├── quiz.ts
│   │   ├── normalize.ts
│   │   ├── speech.ts
│   │   ├── recognize.ts
│   │   ├── pronounceScore.ts
│   │   ├── pronounceHints.ts
│   │   ├── search.ts
│   │   └── stats.ts
│   ├── data/
│   │   ├── levels/
│   │   │   ├── a0.json ... c1.json
│   │   ├── loader.ts
│   │   ├── alphabet.ts
│   │   ├── pronunciation.ts
│   │   └── phrases.ts
│   ├── components/
│   │   ├── BottomNav.tsx
│   │   ├── WordCard.tsx
│   │   ├── Flashcard.tsx
│   │   ├── GradeButtons.tsx
│   │   ├── ChoiceQuiz.tsx
│   │   ├── TypingInput.tsx
│   │   ├── ArticleButtons.tsx
│   │   ├── SpeakButton.tsx
│   │   ├── MicButton.tsx
│   │   ├── SpeakFeedback.tsx
│   │   ├── LevelPicker.tsx
│   │   ├── TopicPicker.tsx
│   │   ├── ProgressChart.tsx
│   │   ├── StreakBadge.tsx
│   │   ├── SearchBar.tsx
│   │   ├── LangToggle.tsx
│   │   └── ThemeToggle.tsx
│   └── pages/
│       ├── Home.tsx
│       ├── Alphabet.tsx
│       ├── PronunciationDrills.tsx
│       ├── Learn.tsx
│       ├── Practice.tsx
│       ├── Speaking.tsx
│       ├── Stats.tsx
│       └── Settings.tsx
├── scripts/
│   ├── build-vocab.ts
│   ├── validate-vocab.ts
│   └── translate.ts
└── tests/
    ├── unit/
    ├── integration/
    └── e2e/
```