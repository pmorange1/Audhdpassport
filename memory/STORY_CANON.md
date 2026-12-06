# Story canon (read before adding story)
Source files: restyle/story.js (data) and restyle/chapters.js (chapters, campfires, roadside notes).
`python3 scripts/check_continuity.py` enforces the Rules below automatically; the Facts section is for people.

## Rules
- Every chapter is [stopIndex, text] and may only name places at or before that stop. Campfires use {at}.
- Aldous: "A.V.", a sock, a grey coat, left-leaning handwriting, a seat that is still warm, until Lusaka (114) names the file.
  He appears in person only from Mexico City (202). Letters, never meetings, in Book 13.
- Marlowe is never met before London (221). Her letters are postmarked tomorrow; she is always a stop ahead.
- The grey seal, padlock receipt and Cape Tower note are all left-leaning, Department-issue.

## Facts that must not move
- 6:07 is the Missing Hour. Bern clocks and the Book 1 clock clue are six minutes seven seconds slow.
- Tune: four notes first (Tashkent), a gap, a missing note. Seoul: Sef plays it briefly. Tarawa: a child hums it.
  Port of Spain: Sef plays it on a steel pan, Aldous plays it a little wrong.
- The last bar is under the biscuit tin LID, not in the tin. Priya built the receiver from the tin in Windhoek (117).
  Kofi finds the bars in Washington, D.C. (217). Never show the lid being opened earlier.
- The grey coats are forty made, twelve returned (label no. 17 of 40 seeded in Book 2).
- Tomas's tea parcel (Hong Kong) hides the padlock key. He opens it only after Book 9 ends.
- Final line, London: "You are not late. You are here." (first said by the Sana'a letter, stop 68).

## One story, every layer
- The villains are **the Department**, everywhere. Never "the Hush" (patch.py renames any left in the base app and fails the build if one survives).
- The courier letters on postcards (BEAT) follow these facts as strictly as the chapters. Letters that broke them are rewritten in `restyle/canon.js` (CANON_LETTERS).
- The postcard, Casebook and Story so far all read the letter through `beatOf(j)`, so the final London stop gets its own letter, not a copy of the first.
- Mystery cards and Marlowe's clue notes open by stop as well as by clue count (`canonGate` in canon.js): anything naming Aldous waits for Lusaka (114), the key for Bangkok (150), Aldous walking with the crew for Mexico City (202), the lid for Washington, D.C. (217). Early cards say "A.V." instead.
- Book puzzles (bookSeasons.js BPZ) have one right answer drawn from clues already shown in that book; each opens at the stop of its clue (`at`) and a wrong answer gives a hint (`no`).
- Book 10 runs to Funafuti (150–167), Book 11 is 168–179. Read markers from before this change are carried over by stop (chMigrate v3).
- `npm test` runs `scripts/check_story.cjs`, which loads the built page and checks every letter, chapter, campfire, leg reveal, mystery gate, riddle and puzzle against these rules.

## Story Focus
- An optional extra reading day (Red days or after 3 quiet days). It may read at most 2 chapters or campfires ahead of the walker (CH_FOCUS_MAX in chapters.js). Never the ending: do not raise the limit near Book 14.

## Adding a chapter
1. Pick the stop the scene happens at. 2. Name only places at or before it. 3. Run `npm run check`, then `npm run story`.

## Detours, seasonal events and Today's lead (restyle/leads.js)

- Detours are off-route side trips. A detour place must never be one of the 222 route stops, and it sits next to a stop already passed (`after`). Detour letters are written by the crew, never by Marlowe, and never mention the Department, Aldous Vane, the tin, the tune or the key, so they cannot spoil a reveal.
- Seasonal events follow the real calendar, not the route. Their lines are crew moments only and carry no plot.
- Today's lead only points at puzzles that are already open, so it never asks for something the story has not reached.
- `scripts/check_story.cjs` checks all three.
