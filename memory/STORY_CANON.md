# Story Canon – Globetrotter Passport

This document is the single source of truth for narrative continuity.  
Read it before adding any new chapter, Campfire, Roadside note, thread, moment, postcard, or Casebook observation.

---

## Core Rules (non-negotiable)

1. **Stop anchoring**  
   Every chapter, moment, or observation may only name places that the player has already reached or is currently at. Never name a future stop.

2. **Aldous naming**  
   - Before stop 202 (Mexico City / start of Book 14): he is only “A.V.”, a grey coat, a left-leaning hand, a sock, a briefcase, a receipt, a warm seat, a biscuit left behind, etc.  
   - From stop 202 onward he may be named Aldous (or Aldous Vane) in person.

3. **Tone**  
   Kind, observational, low-stakes, gently humorous. No high-drama threats, no punishment, no “you failed”. Rest, small steps, and noticing are always valid.

4. **Crew voices** (keep consistent)  
   - **Tomas** – post, parcels, quiet emotion, tea/kettle.  
   - **Kofi** – filing systems, graphs that are slightly made-up, archives, “Polite Ghosts”, “Almosts and Enoughs”.  
   - **Yuki** – lighthouses, stamps, torch, long silences that are compliments.  
   - **Sef** – the tune with the missing note, the gap, music as question.  
   - **Priya** – towers, receivers, biscuit-tin, passwords (“Not Biscuit” → “Definitely Not Biscuit”), 6:07, rule numbers.  
   - **Lucía** – soup, spare cups, thermos, feeding people, “Open for Lunch”.  
   - **The pigeon** – opinions, snack bag, wrong deliveries that somehow work.

5. **Marlowe**  
   Always a day ahead. Letters can be warm or typed (Department). She signs a day early. Peppermint, lighthouse stamp, “You are not late. You are here.”

---

## Motif Register (first appearance & meaning)

| Motif | First clear appearance | Meaning / later use |
|-------|------------------------|---------------------|
| Grey ink / left-leaning hand | Book 1–2 | Signature of A.V. / Aldous; care, apology, following |
| Missing note / the gap in Sef’s tune | Book 1 | The thing that is real but shy; later becomes whole |
| 6:07 | Book 3 / expanded | Exact time the hum / towers often speak |
| Biscuits / biscuit tin / “Not Biscuit” | Mid-loop | Password, kindness, Priya’s favourite |
| Grey coat / A.V. briefcase | Book 6 | Aldous at a distance |
| Department rules (efficiency, no unscheduled kindness, etc.) | Book 3 | Soft antagonist; crew subverts them |
| Gold star over grey seal | Book 8 | Quiet resistance / “now it was here second” |
| Spare thermos / spare cup | Book 13–14 | “He knew about the spare” – apology language |
| “You are not late. You are here.” | Book 3 & finale | Core reassurance |
| Kettle / tea | Throughout | Home, care, Tomas |
| Lighthouse stamp / brooch | Book 5 | Yuki’s grandmother; Marlowe gift to Aldous |
| Padlock (locked from outside) | Book 9 | Waiting, not broken |
| “Room to grow” tea tin | Book 4 | Hope left behind |

When adding new story, either reuse an existing motif with clear continuity or introduce a new one **and** record it here.

---

## Book as Season Arc Guidance

Each of the 14 books should feel like a short season:

- **Opening** (first 1–2 instalments): re-establish tone + one new or returning motif.
- **Mid-book soft peaks** (around 40 % and 70 %): a small revelation, a kindness that lands, a tower that answers, a Campfire choice that feels consequential, or a quiet emotional beat with the crew. These should not require the player to have walked a huge distance that day.
- **Closing** (last instalment + book ending in books.js): emotional resolution or gentle hand-off to the next book. The formal book ending text in `BOOKS[].e` should still feel earned.

The expanded chapters.js (v3) already densifies this. Future expansions should aim for **12–16 stop-anchored instalments per book** where the stop range allows, plus 3–4 Campfires, while protecting the “only name places already reached” rule.

---

## Story Focus Days (optional, no km required)

A “story focus” day is a player choice (or soft prompt) that surfaces extra narrative without advancing distance.  
Implementation notes:

- State flag e.g. `S.storyFocus` or a one-day card that the player can accept.
- On acceptance, Today shows an additional chapter / Campfire result / Roadside note / interludes card even if the stop index has not moved.
- Does **not** change `S.km` or unlock future stops.
- Useful for Red / low-energy days and for re-entry after absence.

---

## Casebook Integration Principles

Narrative observations (chapters, Campfires, moments, postcards) should be able to feed the formal Casebook as **soft clues** or “noticed things”.  
Preferred approach:

- A lightweight “Observations” or “Noticed” list that quotes or paraphrases key lines the player has already seen.
- These can raise case strength or unlock deductions without requiring the player to solve a separate minigame.
- Keep the original puzzle systems; do not delete them. Layer the narrative layer on top so the mystery feels coherent.

---

## Continuity Checklist (before merging any story PR)

- [ ] No future place names.
- [ ] Aldous naming rule respected.
- [ ] New motif recorded in the Motif Register (or existing motif reused cleanly).
- [ ] Tone remains kind and low-stakes.
- [ ] Crew voices consistent.
- [ ] Any new Casebook-facing observation is marked so it can be surfaced later.

---

*Last updated with the chapters.js v3 expansion and the soft-peak / story-focus / Casebook integration plan.*
