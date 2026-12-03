#!/usr/bin/env python3
"""Story continuity check for Globetrotter Passport. Fails the build on hard violations.

Reads the real route (222 stops) from the MOMENTS list in restyle/story.js, then checks
restyle/chapters.js against the rules in memory/STORY_CANON.md:

  - every chapter is [stopIndex, text], inside its own book, in order
  - a chapter or campfire only names places at or before its own stop
  - Aldous is only "A.V." (a sock, a coat, a hand) before stop 114; never named earlier
  - Marlowe is never met in person before London (stop 221)
  - the tin-lid discovery only happens at Washington, D.C. (217) or later
  - "You are not late. You are here." is only said at Sana'a (68) and London (221)
  - 8 or more chapters per book, exactly 2 campfires per book, no duplicate text
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "restyle"

# Deliberate foreshadowing: (place, chapter stop). Keep this list short and explain each entry.
ALLOW_FUTURE = {("Havana", 202)}  # Priya hands Aldous the first dark tower: "start with Havana"
ALLOW_ANYWHERE = {"London"}       # the route starts and ends there


def strip_comments(text: str) -> str:
    return re.sub(r"/\*.*?\*/", "", text, flags=re.S)


def block(src: str, var: str) -> str:
    """Return the [...] literal assigned to `var`, skipping brackets inside strings."""
    m = re.search(r"var\s+" + var + r"\s*=\s*\[", src)
    if not m:
        raise SystemExit(f"check_continuity: could not find var {var}")
    i = m.end() - 1
    depth, in_str, esc = 0, False, False
    for j in range(i, len(src)):
        c = src[j]
        if in_str:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
            continue
        if c == '"':
            in_str = True
        elif c == "[":
            depth += 1
        elif c == "]":
            depth -= 1
            if depth == 0:
                return src[i : j + 1]
    raise SystemExit(f"check_continuity: unbalanced brackets in var {var}")


def loads(blob: str):
    return json.loads(re.sub(r",(\s*[\]}])", r"\1", blob))


def load_stops() -> list[str]:
    src = (RES / "story.js").read_text(encoding="utf-8")
    lines = loads(block(strip_comments(src), "MOMENTS"))
    names = []
    for line in lines:
        m = re.match(r"(St\. [^.]+|Washington, D\.C\.|[^.]+)\.", line)
        names.append(m.group(1) if m else line.split(".")[0])
    return names


def load_books() -> list[tuple[int, int]]:
    src = (RES / "story.js").read_text(encoding="utf-8")
    return [(int(a), int(b)) for a, b in re.findall(r"\{a:(\d+),b:(\d+),t:\"", src)]


def load_chapters() -> tuple[list, list, list]:
    src = strip_comments((RES / "chapters.js").read_text(encoding="utf-8"))
    chap = loads(block(src, "CHAP"))
    fire = loads(re.sub(r"([{,])\s*(at|q|a|b)\s*:", r'\1"\2":', block(src, "FIRE")))
    daily = loads(block(src, "DAILY"))
    return chap, fire, daily


def main() -> int:
    stops = load_stops()
    books = load_books()
    chap, fire, daily = load_chapters()
    errors: list[str] = []

    if len(stops) != 222:
        errors.append(f"expected 222 stops from MOMENTS, found {len(stops)}")
    if not (len(books) == len(chap) == len(fire) == 14):
        print(f"check_continuity: FAILED\n  expected 14 books, found books={len(books)} chapters={len(chap)} campfires={len(fire)}")
        return 1

    index = {n: i for i, n in enumerate(stops) if len(n) > 3}

    def place_hits(text: str) -> list[tuple[str, int]]:
        hits = []
        for name, i in index.items():
            if name in ALLOW_ANYWHERE:
                continue
            if re.search(r"(?<![\w])" + re.escape(name) + r"(?![\w])", text):
                hits.append((name, i))
        return hits

    def check(tag: str, at: int, text: str) -> None:
        for name, i in place_hits(text):
            if i > at and (name, at) not in ALLOW_FUTURE:
                errors.append(f"{tag}: at stop {at} names {name} (stop {i}) which you have not reached")
        if at < 114 and re.search(r"Aldous|Vane", text):
            errors.append(f"{tag}: names Aldous before stop 114")
        if at < 221 and re.search(r"Marlowe (?:sets|waits|opens|appears|walks in|stands)", text):
            errors.append(f"{tag}: Marlowe appears in person before London")
        if at < 217 and re.search(r"(?:turns?|turned|flattens?)[^.]{0,40}\blid\b|\blid\b[^.]{0,40}(?:pencil|bars of music)", text):
            errors.append(f"{tag}: the tin lid is opened before Washington, D.C.")
        if re.search(r"You are not late", text) and at not in (68, 221):
            errors.append(f"{tag}: 'You are not late' is only said at stops 68 and 221")

    seen: dict[str, str] = {}
    for k, (book, (a, b)) in enumerate(zip(chap, books)):
        if len(book) < 8:
            errors.append(f"book {k + 1}: only {len(book)} chapters (minimum 8)")
        prev = -1
        for j, (at, text) in enumerate(book):
            tag = f"book {k + 1} chapter {j + 1}"
            if not a <= at <= b:
                errors.append(f"{tag}: stop {at} is outside the book ({a}-{b})")
            if at < prev:
                errors.append(f"{tag}: out of order (stop {at} after {prev})")
            prev = at
            key = text[:70]
            if key in seen:
                errors.append(f"{tag}: duplicates the text of {seen[key]}")
            seen[key] = tag
            check(tag, at, text)
    for k, (book, (a, b)) in enumerate(zip(fire, books)):
        if len(book) != 2:
            errors.append(f"book {k + 1}: {len(book)} campfires (expected 2)")
        for j, f in enumerate(book):
            tag = f"book {k + 1} campfire {j + 1}"
            if not a <= f["at"] <= b:
                errors.append(f"{tag}: stop {f['at']} is outside the book ({a}-{b})")
            for part in (f["q"], f["a"][1], f["b"][1]):
                check(tag, f["at"], part)
    if len(daily) < 48:
        errors.append(f"only {len(daily)} roadside notes (minimum 48)")

    total = sum(len(b) for b in chap)
    if errors:
        print("check_continuity: FAILED")
        for e in errors:
            print("  " + e)
        return 1
    print(f"check_continuity: ok ({total} chapters, {sum(len(b) for b in fire)} campfires, {len(daily)} roadside notes, {len(stops)} stops indexed)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
