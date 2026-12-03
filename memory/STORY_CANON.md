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

## Story Focus
- An optional extra reading day (Red days or after 3 quiet days). It may read at most 2 chapters or campfires ahead of the walker (CH_FOCUS_MAX in chapters.js). Never the ending: do not raise the limit near Book 14.

## Adding a chapter
1. Pick the stop the scene happens at. 2. Name only places at or before it. 3. Run `npm run check`.
