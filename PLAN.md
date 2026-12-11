# Dexter - German Learning PWA: Build Plan

## Milestones & Build Order

### (a) Scaffold + CI/Deploy (Week 1)
- [ ] Initialize Vite + React + TypeScript project
- [ ] Configure Tailwind, ESLint, Prettier, Vitest, Playwright
- [ ] Set up vite-plugin-pwa with base "/Dexter-/"
- [ ] Create GitHub Actions deploy workflow
- [ ] Basic routing + BottomNav layout
- [ ] Dexie database schema + backup
- [ ] Verify: `npm run build`, `npm run lint`, `npm run test`, `npm run test:e2e` all pass

### (b) Alphabet & Pronunciation (Week 1-2)
- [ ] Alphabet page: A-Z, ä, ö, ü, ß with IPA, Hindi approx, examples
- [ ] PronunciationDrills: minimal pairs, Buchstabieren
- [ ] Speech synthesis integration (de-DE, slow mode)
- [ ] AudioProvider interface for future recorded audio
- [ ] Lazy-load alphabet/pronunciation data

### (c) Data Pipeline + A0/A1 (Week 2-3)
- [ ] scripts/build-vocab.ts: fetch Kaikki + Leipzig, assign levels
- [ ] scripts/validate-vocab.ts: schema validation, count reports
- [ ] scripts/translate.ts: batch translate meaning_hi, examples
- [ ] src/data/loader.ts: lazy-load level JSONs
- [ ] A0 (300 words) + A1 (800 words) - german-linguist review
- [ ] Commit validated data with needs_review flags

### (d) Practice Modes (Week 3-4)
- [ ] SM-2 implementation (src/lib/srs.ts)
- [ ] 6 quiz generators (src/lib/quiz.ts) + normalize.ts
- [ ] Learn page: LevelPicker → TopicPicker → WordList → Flashcard
- [ ] Practice page: 6 modes + Sprechen entry
- [ ] GradeButtons, ChoiceQuiz, TypingInput, ArticleButtons components
- [ ] Dexie progress/stats integration

### (e) Speaking Practice (Week 4-5)
- [ ] SpeechRecognition wrapper (src/lib/recognize.ts)
- [ ] Pronunciation scoring (src/lib/pronounceScore.ts)
- [ ] Hindi-speaker hints (src/lib/pronounceHints.ts)
- [ ] Speaking page: word/phrase/sentence/free modes
- [ ] MicButton with states, SpeakFeedback component
- [ ] Unsupported browser handling, permission screen
- [ ] Low-score → weak words + SRS queue

### (f) A2-C1 Data (Week 5-7)
- [ ] A2 (1200), B1 (1800), B2 (1700), C1 (1200)
- [ ] german-linguist review each batch
- [ ] Phrases data (~150 A0-B1 with Hindi)
- [ ] Search integration (FlexSearch)

### (g) Stats, PWA Polish, Tests (Week 7-8)
- [ ] Stats page: streak, charts, weak words, speaking accuracy
- [ ] Settings: export/import, TTS speed, daily goal, theme, lang
- [ ] PWA: icons, manifest, offline caching, update notifications
- [ ] Full test coverage: unit + integration + e2e smoke
- [ ] Accessibility audit, mobile testing (360px)
- [ ] README.md, DATA_SOURCES.md, REVIEW.md finalization

---

## Agent Delegation Map

| Milestone | Primary Agent | Review Agent |
|-----------|--------------|--------------|
| (a) Scaffold | devops, frontend-dev | architect, qa-tester |
| (b) Alphabet | frontend-dev, audio-dev | german-linguist, qa-tester |
| (c) Data Pipeline | data-engineer | german-linguist, architect |
| (d) Practice | practice-engine-dev, frontend-dev | architect, qa-tester |
| (e) Speaking | audio-dev, speaking-coach, frontend-dev | german-linguist, qa-tester |
| (f) A2-C1 Data | data-engineer | german-linguist |
| (g) Polish | frontend-dev, devops, practice-engine-dev | architect, qa-tester |

---

## Definition of Done per Milestone
- [ ] All code passes `npm run lint`, `npm run typecheck`, `npm run test`
- [ ] Playwright smoke tests pass on Chromium + Firefox
- [ ] german-linguist approves data batches
- [ ] Architect reviews for consistency
- [ ] Commit with clear message, push to origin main
- [ ] GitHub Pages deploy succeeds

---

## Risk Mitigation
| Risk | Mitigation |
|------|------------|
| SpeechRecognition not on iOS | Hide mic gracefully, show message, TTS still works |
| Data licensing issues | Use only CC-BY/CC0 sources, document in DATA_SOURCES.md |
| Hindi translation quality | Flag all machine translations needs_review, linguist verifies |
| Offline speech recognition | Not possible - show warning, TTS works offline |
| 6000+ words performance | Lazy-load levels, FlexSearch index in Web Worker |
| PWA cache issues | Workbox config, versioned caches, test offline thoroughly |