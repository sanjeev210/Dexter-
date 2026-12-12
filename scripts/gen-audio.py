#!/usr/bin/env python3
"""Generate German alphabet and example-word audio with edge-tts.

Reads the alphabet data from src/data/alphabet.ts (single source of truth) and
writes mp3 files to:

    public/audio/letters/<slug>.mp3
    public/audio/examples/<slug>.mp3

Filenames use the same slug rules as src/lib/audio.ts, so the app can look up
files without a manifest.

Usage:
    python scripts/gen-audio.py            # only missing files
    python scripts/gen-audio.py --force    # regenerate everything
"""

from __future__ import annotations

import argparse
import asyncio
import re
import sys
import unicodedata
from pathlib import Path

import edge_tts

VOICE = "de-DE-KatjaNeural"
ROOT = Path(__file__).resolve().parent.parent
ALPHABET_TS = ROOT / "src" / "data" / "alphabet.ts"
LETTERS_DIR = ROOT / "public" / "audio" / "letters"
EXAMPLES_DIR = ROOT / "public" / "audio" / "examples"

ENTRY_RE = re.compile(
    r"\{\s*letter:\s*'([^']+)',\s*name:\s*'([^']+)',\s*ipa:\s*'[^']*',.*?examples:\s*\[([^\]]*)\]\s*\}",
    re.S,
)
STRING_RE = re.compile(r"'([^']*)'")

TRANSLITERATE = str.maketrans(
    {
        "ä": "ae",
        "ö": "oe",
        "ü": "ue",
        "ß": "ss",
        "é": "e",
        "è": "e",
        "ê": "e",
        "á": "a",
        "à": "a",
        "â": "a",
        "í": "i",
        "ó": "o",
        "ú": "u",
        "ñ": "n",
        "ç": "c",
    }
)


def slug(text: str) -> str:
    """Must match audioSlug() in src/lib/audio.ts."""
    lowered = text.lower().translate(TRANSLITERATE)
    ascii_text = unicodedata.normalize("NFKD", lowered).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", ascii_text).strip("-")


def read_alphabet() -> list[dict[str, object]]:
    source = ALPHABET_TS.read_text(encoding="utf-8")
    entries: list[dict[str, object]] = []
    for match in ENTRY_RE.finditer(source):
        letter, name, examples_blob = match.groups()
        entries.append(
            {
                "letter": letter,
                "name": name,
                "examples": STRING_RE.findall(examples_blob),
            }
        )
    return entries


async def synthesize(text: str, destination: Path, semaphore: asyncio.Semaphore) -> int:
    async with semaphore:
        communicate = edge_tts.Communicate(text, VOICE)
        await communicate.save(str(destination))
    return destination.stat().st_size


async def generate(force: bool) -> int:
    entries = read_alphabet()
    if not entries:
        print(f"error: no alphabet entries found in {ALPHABET_TS}", file=sys.stderr)
        return 1

    LETTERS_DIR.mkdir(parents=True, exist_ok=True)
    EXAMPLES_DIR.mkdir(parents=True, exist_ok=True)

    jobs: list[tuple[str, Path, str]] = []
    seen: set[Path] = set()

    for entry in entries:
        letter = str(entry["letter"])
        name = str(entry["name"])
        # "ß" alone is read oddly by TTS; speak its name instead.
        letter_text = name if name != "ß" else "Eszett"
        letter_path = LETTERS_DIR / f"{slug(letter)}.mp3"
        jobs.append((letter_text, letter_path, f"letter {letter}"))

        for example in entry["examples"]:
            example_path = EXAMPLES_DIR / f"{slug(str(example))}.mp3"
            if example_path in seen:
                continue
            seen.add(example_path)
            jobs.append((str(example), example_path, f"example {example}"))

    pending = [(text, path, label) for text, path, label in jobs if force or not path.exists()]
    total = 0
    semaphore = asyncio.Semaphore(4)
    sizes: dict[Path, int] = {}

    print(f"voice: {VOICE}")
    print(f"alphabet entries: {len(entries)}")
    print(f"audio files: {len(jobs)} ({len(jobs) - len(pending)} cached, {len(pending)} to synthesize)")

    failures = 0

    async def run(text: str, path: Path, label: str) -> None:
        nonlocal failures
        try:
            size = await synthesize(text, path, semaphore)
            sizes[path] = size
            print(f"  ok  {path.relative_to(ROOT)}  ({size / 1024:.1f} KiB)  [{label}]")
        except Exception as exc:  # pragma: no cover - network errors
            failures += 1
            print(f"  FAIL {path.relative_to(ROOT)} [{label}]: {exc}", file=sys.stderr)

    await asyncio.gather(*(run(text, path, label) for text, path, label in pending))

    for _, path, _ in jobs:
        size = sizes.get(path, path.stat().st_size if path.exists() else 0)
        total += size

    print()
    print(f"generated files: {len(jobs) - failures}")
    print(f"total size: {total / 1024:.1f} KiB ({total / (1024 * 1024):.2f} MiB)")
    if failures:
        print(f"failures: {failures}", file=sys.stderr)
        return 1
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--force", action="store_true", help="regenerate existing files")
    args = parser.parse_args()
    return asyncio.run(generate(args.force))


if __name__ == "__main__":
    raise SystemExit(main())
