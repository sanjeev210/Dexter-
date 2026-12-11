# Dexter - German Learning PWA

Free, offline-capable German learning PWA for Hindi/English speakers.

## Features

- 📚 **6,000-7,000 words** from A0 to C1 (CEFR aligned)
- 🔤 **Alphabet & pronunciation trainer** with IPA + Hindi approximations
- 🎯 **6 practice modes** + Spaced Repetition (SM-2 algorithm)
- 🎤 **Voice speaking practice** with pronunciation feedback
- 📊 **Stats & streaks** to track progress
- 🌐 **Offline-first PWA** - install on mobile
- 🌙 **Dark mode** + Hindi/English UI
- 💾 **Export/import progress** as JSON

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS (mobile-first, dark mode)
- **Database**: Dexie (IndexedDB) for offline storage
- **Search**: FlexSearch for instant vocabulary lookup
- **Speech**: Web Speech API (TTS + STT)
- **PWA**: vite-plugin-pwa with Workbox
- **Testing**: Vitest (unit) + Playwright (e2e)
- **Deploy**: GitHub Actions → GitHub Pages

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm run test          # Unit tests
npm run test:e2e      # E2E smoke tests

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
Dexter-/
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/           # Page components (Home, Learn, Practice, etc.)
│   ├── lib/             # Pure logic (SRS, quiz, speech, pronunciation)
│   ├── db/              # Dexie database layer
│   ├── data/            # Vocabulary data (lazy-loaded)
│   ├── contexts/        # React contexts (Theme, Language, Settings)
│   └── hooks/           # Custom React hooks
├── scripts/             # Build-time scripts (vocab pipeline)
├── tests/               # Unit, integration, and e2e tests
└── .github/workflows/   # CI/CD pipeline
```

## Vocabulary Data

Words follow this schema:

```typescript
interface Word {
  id: string;              // Unique identifier
  lemma: string;           // Canonical form
  article: 'der' | 'die' | 'das' | 'null';
  pos: 'noun' | 'verb' | 'adjective' | ...;
  plural?: string;         // Required for nouns
  perfekt?: string;        // Required for verbs (Partizip II + auxiliary)
  separable?: boolean;     // For separable verbs
  irregular?: boolean;     // For irregular verbs
  ipa: string;             // IPA transcription
  level: 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  topic: string;           // e.g., 'food', 'family', 'work'
  meaning_en: string;      // English meaning
  meaning_hi: string;      // Hindi meaning
  example_de: string;      // German example sentence
  example_en: string;      // English translation
  example_hi: string;      // Hindi translation
  tags: string[];          // Grammatical features
  needs_review: boolean;   // Flag for linguist review
}
```

### Data Sources (Openly Licensed)

- **Wiktionary (Kaikki.org)**: CC-BY-SA 4.0 - lemmas, POS, gender, IPA, inflections
- **Leipzig Corpora**: CC-BY 4.0 - frequency lists for CEFR level assignment
- **Tatoeba**: CC-BY 2.0 - example sentences
- **OpenSubtitles**: CC-BY 4.0 - additional examples

See [DATA_SOURCES.md](DATA_SOURCES.md) for full attribution.

## Practice Modes

1. **Multiple Choice** - 4 options with plausible distractors
2. **Typing** - Type German word (virtual keys for ä/ö/ü/ß)
3. **Article Quiz** - der/die/das buttons
4. **Listening** - TTS plays word, type or choose
5. **Cloze** - Fill in blank in example sentence
6. **Speaking** - Speech recognition with pronunciation scoring

## Spaced Repetition (SM-2)

- **Again (0)**: Complete blackout → 1 day interval
- **Hard (1)**: Incorrect but recognized → 1.2× interval
- **Good (3)**: Correct with effort → × ease factor
- **Easy (5)**: Perfect recall → × ease factor × 1.3

## Speaking Practice

- **Word Repeat**: Single words
- **Phrase Repeat**: 2-4 word phrases
- **Sentence Repeat**: Full example sentences
- **Free Test**: Say anything, get transcribed

### Pronunciation Scoring

- Word-level Levenshtein alignment
- Best of 5 recognition alternatives
- Verdicts: Perfect (≥90) / Close (≥70) / Retry (<70)
- Hindi-speaker specific hints (w/v, umlauts, ch, etc.)

## PWA Features

- Offline-first (except speech recognition)
- Installable on Android/iOS
- Auto-update with version notification
- Cache-first for assets, stale-while-revalidate for fonts
- Base path `/Dexter-/` for GitHub Pages

## Development

### Agent-Based Development

This project uses specialized OpenCode agents for different domains:

- `architect` - Architecture, types, reviews
- `frontend-dev` - React + Tailwind UI
- `data-engineer` - Vocabulary pipeline
- `german-linguist` - Linguistic validation
- `practice-engine-dev` - SRS, quiz, stats
- `audio-dev` - Speech synthesis/recognition
- `speaking-coach` - Pronunciation scoring, hints
- `qa-tester` - Vitest + Playwright
- `devops` - PWA, CI/CD, deploy

### Code Quality

```bash
npm run lint        # ESLint
npm run typecheck   # TypeScript
npm run format      # Prettier
```

## Deployment

Push to `main` branch triggers GitHub Actions:

1. Install dependencies
2. Run lint, typecheck, tests
3. Build production bundle
4. Deploy to GitHub Pages at `https://sanjeev210.github.io/Dexter-/`

## License

- **Code**: MIT License
- **Vocabulary Data**: CC-BY-SA 4.0 (derived from Wiktionary)
- **Attribution**: See [DATA_SOURCES.md](DATA_SOURCES.md)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Run `npm run lint && npm run typecheck && npm run test`
5. Submit a pull request

## Acknowledgments

- Wiktionary contributors
- Leipzig Corpora Collection
- Tatoeba community
- OpenSubtitles contributors
- Noto Fonts (Google)