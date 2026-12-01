# Deploying Globetrotter Passport

## What gets deployed

The live app at **https://audhdpassport-owid.vercel.app** is the single-file HTML app produced by the restyle layer.

| Path | Role |
|------|------|
| `restyle/original-index.html` | Base app (source of truth for core logic) |
| `restyle/*.js`, `restyle/restyle.css` | Story, UI overrides, styles |
| `restyle/patch.py` | Build script that stitches everything into one HTML file |
| `restyle/index.html` | Rebuilt output |
| `frontend/index.html` | Copy served by Vercel |
| `frontend/public/globetrotter-passport-index.html` | Downloadable / alternate copy |

Vercel deploys whatever is in `frontend/` (and related public assets). It does **not** run `patch.py` itself.

---

## Automated rebuild (GitHub Action)

Workflow: `.github/workflows/rebuild-passport.yml`

**Triggers**
- Push to `main` that touches anything under `restyle/`
- Manual run from the Actions tab (`workflow_dispatch`)

**What it does**
1. Checks that `chapters.js`, `views.js` and `patch.py` are not placeholders.
2. Runs `python patch.py original-index.html index.html`.
3. Copies the result to `frontend/index.html` and `frontend/public/globetrotter-passport-index.html`.
4. Commits and pushes the three rebuilt files (message includes `[skip ci]` so it does not loop).

After the Action finishes, Vercel picks up the new commit and deploys the full app.

---

## Manual rebuild (local or Codespace)

```bash
cd restyle
python patch.py original-index.html index.html
cp index.html ../frontend/index.html
cp index.html ../frontend/public/globetrotter-passport-index.html
git add restyle/index.html frontend/index.html frontend/public/globetrotter-passport-index.html
git commit -m "chore: rebuild passport index.html"
git push
```

---

## Important rules

1. **Never commit a placeholder** for `restyle/chapters.js` or `restyle/views.js`. The Action will refuse to rebuild if those files look empty or contain the word `PLACEHOLDER`.
2. **Source of truth for story and UI** is the files under `restyle/`. The three `index.html` files are generated outputs.
3. **Order in `patch.py` matters**: `chapters.js` must load after `views.js` so it can wrap `vToday` and `storyArchive`.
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
- `build.cjs` assembles `dist/` with `index.html` and public assets (`manifest.webmanifest`, `sw.js`, icons) at the root, running `restyle/patch.py` automatically as a safety check when Python is available.
- Works consistently whether Vercel's root directory is set to `.` or `frontend/`.

---

## Recovery checklist (if the live site is broken)

1. Confirm `restyle/chapters.js` is the full story file (not a placeholder).
2. Confirm `restyle/views.js` includes the Casebook observations panel.
3. Confirm `restyle/patch.py` includes `sfok` / `sfnay` in the `act()` line.
4. Run the rebuild (Action or manual commands above).
5. Wait for Vercel to deploy the new commit.
