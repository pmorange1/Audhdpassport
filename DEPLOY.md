# Deploying Globetrotter Passport

## What gets deployed

The live app at **https://audhdpassport-owid.vercel.app** is the single-file HTML app produced by the restyle layer.

| Path | Role |
|------|------|
| `restyle/original-index.html` | Base app (source of truth for core logic, never edited by hand) |
| `restyle/story.js` | Story data: books, covers, threads, moments, Aldous lines, postcards, interludes |
| `restyle/views.js` | Streamlined view overrides |
| `restyle/chapters.js` | Chapters, campfires, roadside notes, Story Focus, Casebook observations (loads last) |
| `restyle/restyle.js`, `restyle/restyle.css` | UI helpers and styles |
| `restyle/patch.py` | Stitches everything into one HTML file and applies base-app bug fixes |
| `restyle/slim.js` | Strips comments and whitespace, proving the code is unchanged |
| `build.cjs` | The one build: patch.py → slim.js → `frontend/index.html` → `dist/` |
| `frontend/index.html` | Built page (committed so Vercel still works without Python) |

Vercel runs `node build.cjs`. If Python is missing there, it serves the committed `frontend/index.html`.

---

## Automated rebuild (GitHub Action)

Workflow: `.github/workflows/rebuild-passport.yml`

**Triggers**
- Push to `main` that touches anything under `restyle/`
- Manual run from the Actions tab (`workflow_dispatch`)

**What it does**
1. Checks that `chapters.js`, `views.js` and `patch.py` are not placeholders.
2. Runs `node build.cjs`.
3. Commits and pushes `frontend/index.html` (message includes `[skip ci]` so it does not loop).

After the Action finishes, Vercel picks up the new commit and deploys the full app.

---

## Local workflow (scripts)

```bash
npm test     # Runs story continuity checks and verifies JS syntax
npm start    # Builds and starts local preview server on http://localhost:3000
npm run build # Stitches restyle sources, minifies with slim.js, and populates dist/
```

---

## Important rules

1. **Never commit a placeholder** for `restyle/chapters.js` or `restyle/views.js`. The Action will refuse to rebuild if those files look empty or contain the word `PLACEHOLDER`.
2. **Source of truth for story and UI** is the files under `restyle/`. `frontend/index.html` is a generated output.
3. **Order in `patch.py` matters**: `story.js`, then `views.js`, then `chapters.js`, then `fixes.js` (it wraps views with safeguards and fixes).
4. **Story Focus actions** (`sfok`, `sfnay`) and chapter actions (`chok`, `fire`, `fireok`, `dnok`) must stay wired in the `act()` replacement inside `patch.py`.

---

## Continuity and story changes

Before adding or editing story content, read:

- `memory/STORY_CANON.md` — stop anchoring, Aldous naming, motifs, season-arc guidance

Then edit `restyle/chapters.js` (and related files), push to `main`, and let the Action rebuild.

---

## Vercel notes

- Project is connected to this GitHub repo.
- Production URLs:
  - https://audhdpassport-owid.vercel.app
  - https://audhdpassport.vercel.app
- Zero-dependency static build configured via `vercel.json` with `framework: null`, `buildCommand: node build.cjs`, and `outputDirectory: dist`.
- `build.cjs` rebuilds `frontend/index.html`, then assembles `dist/` with `index.html`, the downloadable `globetrotter-passport-index.html` copy and the public assets (`manifest.webmanifest`, `sw.js`, icons).
- Works consistently whether Vercel's root directory is set to `.` or `frontend/`.

---

## Recovery checklist (if the live site is broken)

1. Confirm `restyle/chapters.js` is the full story file (not a placeholder).
2. Confirm `restyle/views.js` includes the Casebook observations panel.
3. Confirm `restyle/patch.py` includes `sfok` / `sfnay` in the `act()` line.
4. Run the rebuild (Action or manual commands above).
5. Wait for Vercel to deploy the new commit.
