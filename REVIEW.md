# Linguist Review Log

This file tracks german-linguist reviews of vocabulary batches.

## Review Template

```markdown
### Batch: [level] - [date]
**Reviewer**: [name]
**Words reviewed**: [count]
**Issues found**: [count]
**Status**: [pending|approved|needs-revision]

#### Issues
| Word ID | Field | Issue | Resolution |
|---------|-------|-------|------------|

#### Notes
[General observations]
```

---

## Review History

### Batch: A0 - 2026-XX-XX
**Reviewer**: 
**Words reviewed**: 0
**Issues found**: 0
**Status**: pending

#### Issues
| Word ID | Field | Issue | Resolution |
|---------|-------|-------|------------|

#### Notes
Initial A0 batch (300 words): alphabet, numbers, greetings, survival phrases, basic nouns/verbs.

---

### Batch: A1 - 2026-XX-XX
**Reviewer**: 
**Words reviewed**: 0
**Issues found**: 0
**Status**: pending

#### Issues
| Word ID | Field | Issue | Resolution |
|---------|-------|-------|------------|

#### Notes
A1 batch (800 words): daily life, present tense, nominative/accusative, common topics.

---

### Batch: A2 - 2026-XX-XX
**Reviewer**: 
**Words reviewed**: 0
**Issues found**: 0
**Status**: pending

#### Issues
| Word ID | Field | Issue | Resolution |
|---------|-------|-------|------------|

#### Notes
A2 batch (1200 words): Perfekt, dative case, more complex topics.

---

### Batch: B1 - 2026-XX-XX
**Reviewer**: 
**Words reviewed**: 0
**Issues found**: 0
**Status**: pending

#### Issues
| Word ID | Field | Issue | Resolution |
|---------|-------|-------|------------|

#### Notes
B1 batch (1800 words): Subjunctive II, passive, subordinate clauses.

---

### Batch: B2 - 2026-XX-XX
**Reviewer**: 
**Words reviewed**: 0
**Issues found**: 0
**Status**: pending

#### Issues
| Word ID | Field | Issue | Resolution |
|---------|-------|-------|------------|

#### Notes
B2 batch (1700 words): Subjunctive I, nominalization, abstract topics.

---

### Batch: C1 - 2026-XX-XX
**Reviewer**: 
**Words reviewed**: 0
**Issues found**: 0
**Status**: pending

#### Issues
| Word ID | Field | Issue | Resolution |
|---------|-------|-------|------------|

#### Notes
C1 batch (1200 words): Idioms, sophisticated grammar, academic vocabulary.

---

### Batch: Phrases - 2026-XX-XX
**Reviewer**: 
**Words reviewed**: 0
**Issues found**: 0
**Status**: pending

#### Issues
| Phrase ID | Field | Issue | Resolution |
|-----------|-------|-------|------------|

#### Notes
~150 phrases A0-B1 with Hindi meanings and Devanagari pronunciation.

---

## Common Issue Categories

| Category | Tag | Description |
|----------|-----|-------------|
| Article error | `review:article` | Wrong der/die/das |
| Plural error | `review:plural` | Incorrect plural form |
| Perfekt error | `review:perfekt` | Wrong Partizip II or auxiliary |
| IPA error | `review:ipa` | Non-standard or wrong IPA |
| Level mismatch | `review:level` | Word too easy/hard for assigned CEFR |
| Hindi translation | `review:hi-translation` | Unnatural or wrong Hindi |
| Hindi pronunciation | `review:hi-pronunciation` | Devanagari approx inaccurate |
| Missing field | `review:missing` | Required field absent |

## Review Guidelines

1. **Never silently correct** - always flag with `needs_review: true` and appropriate tag
2. **Check compounds** - gender follows last component (der Tisch + die Lampe → die Tischlampe)
3. **Verify separable verbs** - prefix stress determines separability
4. **IPA standard** - use Duden/Wiktionary standard German, not regional
5. **Hindi naturalness** - prefer natural phrasing over literal translation
6. **Devanagari approximations** - add disclaimer: "Approximate for Hindi speakers, not exact"