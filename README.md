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
restyle/
  original-index.html   # base app (do not edit casually)
  restyle.css           # visual system
  restyle.js            # map / energy / up-next helpers
  story.js              # books, moments, threads, postcards
  views.js              # streamlined Today / Journey / Passport / Hobbies / Casebook
  chapters.js           # chapters, campfires, roadside notes
  fixes.js              # audit fixes (streak, clue ladder, people merge, simple mode)
  patch.py              # stitches sources → build
  slim.js               # optional minify
frontend/
  index.html            # built app (committed for deploy)
  public/               # icons, manifest, service worker
build.cjs               # production build → frontend/index.html + dist/
scripts/
  check_continuity.py   # story place-name / canon guard
memory/
  SPEC.md               # product behaviour
  STORY_CANON.md        # continuity rules
```

## Build

```bash
node build.cjs
# runs restyle/patch.py, optional slim.js, writes frontend/index.html and dist/
```

Continuity check (also run in CI):

```bash
python3 scripts/check_continuity.py
```

## Deploy

Static hosting of `frontend/` (or `dist/`) is enough. See `DEPLOY.md` and `frontend/vercel.json`.

GitHub Action `.github/workflows/rebuild-passport.yml` rebuilds `frontend/index.html` when `restyle/**` changes.

## Personalisation

On first open: name, pet, optional partner/child, evening touchdown, route (world or Europe).  
Tasks can be customised on Today. **Simple mode** (default for new installs) keeps km, Marks and tasks front-and-centre and hides Casebook / rank noise.

## Licence / data

Your data never leaves the browser unless you export a backup. Treat the story text and UI as personal software unless you publish otherwise.
