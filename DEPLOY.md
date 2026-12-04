# Deploying Globetrotter Passport

## What gets deployed

The live app at **https://audhdpassport-owid.vercel.app** is the single-file HTML app produced by the restyle layer.

| Path | Role |
|------|------|
| `restyle/original-index.html` | Base app (source of truth for core logic, never edited by hand) |
| `restyle/story.js` | Story data: books, covers, threads, moments, Aldous lines, postcards, interludes |
| `restyle/views.js` | Streamlined view overrides |
| `restyle/chapters.js` | Chapters, campfires, roadside notes, Story Focus (max 2 ahead), Casebook observations |
| `restyle/bookSeasons.js` | Per-book events and puzzles, Journey season card |
| `restyle/fixes.js` | Audit fixes that assign into app variables (clue ladder, streak, people merge, simple mode) |
| `restyle/restyle.js`, `restyle/restyle.css` | UI helpers and styles |
| `restyle/patch.py` | Stitches everything into one HTML file and applies base-app bug fixes |
| `restyle/slim.js` | Strips comments and whitespace, proving the code is unchanged |
| `build.cjs` | The one build: patch.py → slim.js → `frontend/index.html` → `dist/`. **Fails loudly**: only a missing python3 may fall back to the committed page |
| `scripts/check_continuity.py` | Story canon check over all 222 stops (places, Aldous, Marlowe, tin lid, campfires) |
| `scripts/syntax.cjs`, `scripts/audit.js`, `scripts/smoke.js` | Syntax of every file; name collisions and undefined names; the built page run in a stub browser (every screen, story flow, Story Focus limit, live fixes) |
| `frontend/index.html` | Built page (committed so Vercel still works without Python) |

Vercel runs `node build.cjs`. If Python is missing there, it serves the committed `frontend/index.html`.

---

## Automated rebuild (GitHub Action)

Workflow: `.github/workflows/rebuild-passport.yml`

**Triggers**
- Push to `main` that touches anything under `restyle/`
- Manual run from the Actions tab (`workflow_dispatch`)

**What it does**
1. Checks that the source files are present and are not placeholders.
2. Runs the story continuity check.
3. Runs `node build.cjs` (stops on any patch error).
4. Syntax-checks every script, audits the built page, and smoke-tests every screen. **If any step fails nothing is committed.**
5. Commits and pushes `frontend/index.html` (message includes `[skip ci]` so it does not loop).

After the Action finishes, Vercel picks up the new commit and deploys the full app.

---

## Local workflow (scripts)

```bash
npm run check # Story continuity + syntax of every script (fast, no build)
npm test      # check + build + audit + smoke test of the built page
npm start    # Builds and starts local preview server on http://localhost:3000
npm run build # Stitches restyle sources, minifies with slim.js, and populates dist/
```

### Build diagnostics for editors and CI

`npm run diagnostics` (same as `node build.cjs --diagnostics=gnu`) prints every build error to stdout as
`file:line:column: error: message`, pointing at the exact character in `restyle/` or the
`restyle/patch.py` injection. The human-readable report and all other build output go to stderr.

| Format | Command | Output |
| --- | --- | --- |
| `gnu` | `node build.cjs --diagnostics=gnu` | `restyle/views.js:121:29: error: Unexpected token ';' [js-syntax; built page frontend/index.html:2245:29]` |
| `json` | `node build.cjs --diagnostics=json` | `{"version":1,"ok":false,"diagnostics":[{"file","line","column","endLine","endColumn","severity","code","message","source","page","related"}]}`, also printed on success with `ok: true` |
| `github` | `GP_DIAGNOSTICS=github node build.cjs` | `::error file=...,line=...,col=...::...` annotations on the PR (the PR check uses this) |

`GP_DIAGNOSTICS=<format>` does the same as the flag; the flag wins. Lines and columns are 1-based.
Codes: `js-syntax` (built page doesn't parse), `patch-failed` (restyle/patch.py crashed; points at the
line that raised), `page-missing`.

- **vim / neovim:** `:set makeprg=node\ build.cjs\ --diagnostics=gnu` then `:make` and `:copen`.
- **VS Code:** add this to `.vscode/tasks.json` and run the task; errors open at the exact character.

```json
{
  "version": "2.0.0",
  "tasks": [{
    "label": "build (diagnostics)",
    "type": "shell",
    "command": "node build.cjs --diagnostics=gnu",
    "group": "build",
    "problemMatcher": {
      "owner": "globetrotter",
      "fileLocation": ["relative", "${workspaceFolder}"],
      "pattern": {
        "regexp": "^(.*?):(\\d+):(\\d*):?\\s+(error|warning|note):\\s+(.*)$",
        "file": 1, "line": 2, "column": 3, "severity": 4, "message": 5
      }
    }
  }]
}
```

---

## Important rules

1. **Never commit a placeholder** for `restyle/chapters.js` or `restyle/views.js`. The Action will refuse to rebuild if those files look empty or contain the word `PLACEHOLDER`.
2. **Source of truth for story and UI** is the files under `restyle/`. `frontend/index.html` is a generated output.
3. **Modules live in one list**: `MODULES` at the top of `patch.py` (story, views, chapters, bookSeasons, fixes, in that order). Add a feature by adding one line. Modules are injected into the app's own scope. **Never wrap a module in a new function, and never write `window.X = ...` for an app variable** (UNL, updateStreak, ...): the app keeps those privately, so the fix would silently do nothing. `scripts/smoke.js` fails if a fix is not live.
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

0. Run `npm test`; the first failing line names the problem.
1. Confirm `restyle/chapters.js` is the full story file (not a placeholder).
2. Confirm `restyle/views.js` includes the Casebook observations panel.
3. Confirm `restyle/patch.py` includes `sfok` / `sfnay` in the `act()` line.
4. Run the rebuild (Action or manual commands above).
5. Wait for Vercel to deploy the new commit.
