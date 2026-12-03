# Globetrotter Passport

A single-file, local-only habit and journey app: energy-aware daily tasks earn kilometres on a 222-stop world loop, with stamps, a gentle mystery, hobbies, and no streak penalties.

## What it is

- **Today** — energy tiers (Green / Amber / Red), press-and-hold tasks, five-minute mode, letters & notes drawer  
- **Journey** — map, next stop, book progress, story archive  
- **Passport** — stamp collection (stamps · collection · shop · log)  
- **Casebook** — Marlowe investigation, clues, merged **People** dossiers  
- **Hobbies** — timed practice → Marks → treats / celebrations  
- **More** — settings, backup/export, simple mode, themes  

All progress lives in `localStorage` on the device. There is no account and no server.

## Repo layout

```
restyle/                    # the app is built from these; frontend/index.html is generated
  original-index.html       # base app (never edited by hand)
  patch.py                  # stitches the modules into the base and applies base-app fixes (MODULES list at top)
  slim.js                   # strips comments/whitespace and proves the code is unchanged
  restyle.css  restyle.js   # visual system and UI helpers
  story.js                  # story DATA: books, moments, threads, postcards, interludes
  views.js                  # screen overrides (Today, Journey, Passport, Hobbies, Casebook, postcard)
  chapters.js               # chapters, campfires, roadside notes, Story Focus, Casebook observations
  bookSeasons.js            # per-book events and puzzles
  fixes.js                  # audit fixes (clue ladder, streak, people merge, simple mode)
frontend/
  index.html                # built app (committed so Vercel works without Python)
  public/                   # icons, manifest, service worker
build.cjs                   # the one build: patch.py -> slim.js -> frontend/index.html -> dist/
scripts/
  check_continuity.py       # story canon over all 222 stops
  syntax.cjs                # syntax of every script
  audit.js                  # collisions, undefined names, story routes in the built page
  smoke.js                  # runs the built page in a stub browser: every screen, story flow, live fixes
memory/
  SPEC.md  STORY_CANON.md   # product behaviour; continuity rules (read before adding story)
```

## Build

```bash
node build.cjs
# runs restyle/patch.py, optional slim.js, writes frontend/index.html and dist/
```

Checks (also run in CI before anything is committed):

```bash
npm run check   # story continuity + syntax of every script
npm test        # check + build + audit + smoke test of the built page
```

## Deploy

Static hosting of `frontend/` (or `dist/`) is enough. See `DEPLOY.md` and `frontend/vercel.json`.

GitHub Action `.github/workflows/rebuild-passport.yml` rebuilds `frontend/index.html` when `restyle/**` changes.

## Personalisation

On first open: name, pet, optional partner/child, evening touchdown, route (world or Europe).  
Tasks can be customised on Today. **Simple mode** (default for new installs) keeps km, Marks and tasks front-and-centre and hides Casebook / rank noise.

## Licence / data

Your data never leaves the browser unless you export a backup. Treat the story text and UI as personal software unless you publish otherwise.
