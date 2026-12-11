# Data Sources & Licenses

This document records all data sources used in Dexter, their licenses, and attribution requirements.

## Vocabulary Sources

### 1. Kaikki.org Wiktionary Dumps
- **Source**: https://kaikki.org/dictionary/German/
- **License**: CC-BY-SA 4.0 / GFDL 1.3+
- **Data used**: German lemmas, part-of-speech, gender, IPA transcriptions, inflection tables (plurals, verb forms)
- **Attribution**: "Data from Wiktionary, available under CC-BY-SA 4.0"
- **Access date**: 2026

### 2. Leipzig Corpora Collection
- **Source**: https://corpora.uni-leipzig.de/
- **License**: CC-BY 4.0
- **Data used**: German word frequency lists (1M+ tokens) for CEFR level assignment
- **Attribution**: "Frequency data from Leipzig Corpora Collection, CC-BY 4.0"
- **Access date**: 2026

### 3. Tatoeba
- **Source**: https://tatoeba.org/
- **License**: CC-BY 2.0
- **Data used**: German-English example sentences (filtered for quality, A0-B2 level)
- **Attribution**: "Sentences from Tatoeba.org, CC-BY 2.0"
- **Access date**: 2026

### 4. OpenSubtitles (Filtered)
- **Source**: https://opensubtitles.org/
- **License**: CC-BY 4.0 (OpenSubtitles)
- **Data used**: Additional example sentences for high-frequency words
- **Attribution**: "Sentences from OpenSubtitles, CC-BY 4.0"
- **Access date**: 2026

## Translation

### Machine Translation (Flagged for Review)
- **Tool**: LibreTranslate (self-hosted) / Google Translate API
- **License**: Varies by provider
- **Data**: All `meaning_hi`, `example_en`, `example_hi` fields
- **Status**: All machine-translated entries flagged with `needs_review: true`
- **Review**: German linguist verifies before commit

## Audio (Future)

### Wikimedia Commons
- **Source**: https://commons.wikimedia.org/
- **License**: CC-BY-SA 3.0 / CC0 / Public Domain (varies per file)
- **Planned use**: Pre-recorded pronunciation audio per word
- **Attribution**: Per-file attribution in manifest

## Fonts

### Noto Sans Devanagari
- **Source**: Google Fonts
- **License**: SIL Open Font License 1.1
- **Use**: Hindi text rendering in UI and pronunciation approximations

## Summary of License Compliance

| Source | License | Commercial Use | Modification | Distribution | Attribution Required |
|--------|---------|----------------|--------------|--------------|---------------------|
| Kaikki/Wiktionary | CC-BY-SA 4.0 | ✅ | ✅ | ✅ (ShareAlike) | ✅ |
| Leipzig Corpora | CC-BY 4.0 | ✅ | ✅ | ✅ | ✅ |
| Tatoeba | CC-BY 2.0 | ✅ | ✅ | ✅ | ✅ |
| OpenSubtitles | CC-BY 4.0 | ✅ | ✅ | ✅ | ✅ |
| Noto Sans Devanagari | OFL 1.1 | ✅ | ✅ | ✅ | ✅ |

**Note**: Since we distribute the derived vocabulary JSON files (not the raw dumps), and we add significant value (CEFR levels, Hindi translations, examples, SRS metadata), this constitutes a derivative work. CC-BY-SA requires sharing adaptations under the same license. The app code remains MIT; the data files in `src/data/levels/` should be considered CC-BY-SA 4.0.

## Attribution in App

The About screen (Settings → About) includes:
> "Vocabulary data from Wiktionary (CC-BY-SA 4.0), Leipzig Corpora (CC-BY 4.0), Tatoeba (CC-BY 2.0), OpenSubtitles (CC-BY 4.0). Hindi translations machine-generated and linguist-reviewed. Licensed under CC-BY-SA 4.0."

## No Copyrighted Content

- ❌ No Goethe Institut wordlists
- ❌ No telc/ÖSD exam materials
- ❌ No textbook vocabulary lists
- ❌ No proprietary frequency dictionaries
- ✅ Only openly licensed sources as documented above