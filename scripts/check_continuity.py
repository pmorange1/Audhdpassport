#!/usr/bin/env python3
"""Continuity check for Globetrotter Passport story sources.

Rules (see memory/STORY_CANON.md):
- Chapter entries are [stopIndex, text] and must not name places after that stop.
- Campfires use {at} and the same place rule.
- Fail the build on hard violations so future edits cannot drift.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESTYLE = ROOT / "restyle"


def load_stops() -> list[str]:
    """Best-effort stop names from original or built index."""
    candidates = [
        RESTYLE / "original-index.html",
        ROOT / "frontend" / "index.html",
    ]
    text = ""
    for p in candidates:
        if p.exists():
            text = p.read_text(encoding="utf-8", errors="replace")
            break
    if not text:
        print("check_continuity: no index found; skip place-name checks")
        return []
    names = re.findall(r'\bn:"([^"]+)"', text)
    seen = set()
    ordered = []
    for n in names:
        if n not in seen and len(n) > 1:
            seen.add(n)
            ordered.append(n)
    return ordered


def extract_chapters(src: str) -> list[tuple[int, str]]:
    m = re.search(r"var\s+CHAP\s*=\s*\[", src)
    if not m:
        return []
    i = m.end() - 1
    depth = 0
    start = i
    blob = ""
    for j in range(i, len(src)):
        if src[j] == "[":
            depth += 1
        elif src[j] == "]":
            depth -= 1
            if depth == 0:
                blob = src[start : j + 1]
                break
    out = []
    for mm in re.finditer(r'\[\s*(\d+)\s*,\s*"((?:\\.|[^"\\])*)"', blob):
        idx = int(mm.group(1))
        text = bytes(mm.group(2), "utf-8").decode("unicode_escape")
        out.append((idx, text))
    return out


def main() -> int:
    chapters_path = RESTYLE / "chapters.js"
    if not chapters_path.exists():
        print("check_continuity: restyle/chapters.js missing", file=sys.stderr)
        return 1
    src = chapters_path.read_text(encoding="utf-8")
    stops = load_stops()
    stop_set = {n.lower(): i for i, n in enumerate(stops)}

    errors = []
    chapters = extract_chapters(src)
    if not chapters:
        print("check_continuity: warning — no CHAP entries parsed")
    for idx, text in chapters:
        for name, si in stop_set.items():
            if name in text.lower() and si > idx:
                errors.append(
                    f"Chapter at stop {idx} names '{stops[si]}' (stop {si}) before arrival"
                )

    story = (RESTYLE / "story.js").read_text(encoding="utf-8").lower() if (RESTYLE / "story.js").exists() else ""
    corpus = src.lower() + "\n" + story
    if "6:07" not in corpus and "6.07" not in corpus:
        errors.append("Canon: 6:07 / Missing Hour not found in story sources")

    if errors:
        print("check_continuity: FAILED")
        for e in errors[:40]:
            print(" -", e)
        if len(errors) > 40:
            print(f" ... and {len(errors) - 40} more")
        return 1

    print(f"check_continuity: ok ({len(chapters)} chapters checked, {len(stops)} stops indexed)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
