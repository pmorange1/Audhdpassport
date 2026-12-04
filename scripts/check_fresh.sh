#!/usr/bin/env bash
# Rebuilds the app and fails when the committed frontend/index.html differs from what the restyle/
# sources build to. Every failure names the fix in the log, as a PR annotation and in the PR check
# summary. Used by .github/workflows/pr-check.yml and covered by scripts/test_check_fresh.cjs, so
# the fix commands below must stay exact.
#
# Run from the repo root. CHECK_FRESH_BUILD overrides the rebuild command (default: node build.cjs).
set -u
PAGE="frontend/index.html"
BUILD_CMD="${CHECK_FRESH_BUILD:-node build.cjs}"
REQUIRED=(build.cjs restyle/patch.py restyle/original-index.html)
FIX_STALE='npm run build && git add frontend/index.html && git commit -m "chore: rebuild frontend/index.html" && git push'
FIX_BUILD='npm run build'
FIX_UNTRACKED='npm run build && git add frontend/index.html && git commit -m "chore: add built frontend/index.html" && git push'
FIX_MISSING_PAGE='git checkout -- frontend/index.html && npm run build'
FIX_NO_GIT='git clone https://github.com/pmorange1/Audhdpassport.git && cd Audhdpassport && bash scripts/check_fresh.sh'

# fail <title> <what happened> <fix command> [extra log lines]
fail() {
  local title="$1" what="$2" fix="$3" extra="${4:-}"
  echo "::error file=$PAGE,title=$title::$what Fix it by running: $fix"
  echo ""
  echo "=================================================================="
  echo " $title"
  echo "=================================================================="
  echo " $what"
  echo ""
  echo " Fix: run this from the repo root on your PR branch:"
  echo ""
  echo "   $fix"
  echo ""
  echo " Then this check reruns automatically on the new push."
  echo "=================================================================="
  [ -n "$extra" ] && { echo ""; echo "$extra"; }
  if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
    {
      echo "## $title"
      echo ""
      echo "$what"
      echo ""
      echo "**Fix:** run this from the repo root on your PR branch:"
      echo ""
      echo '```bash'
      echo "$fix"
      echo '```'
      echo ""
      echo "The check reruns automatically when you push."
    } >> "$GITHUB_STEP_SUMMARY"
  fi
  exit 1
}

# 1. Must run inside a git checkout, or there is no committed page to compare against.
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  fail "Not a git checkout" \
    "This folder is not a git checkout, so there is no committed frontend/index.html to compare with. Run the check from the root of a clone of the repo (in CI, actions/checkout must run first)." \
    "$FIX_NO_GIT"
fi

# 2. The sources the rebuild needs must exist.
missing=()
for f in "${REQUIRED[@]}"; do [ -f "$f" ] || missing+=("$f"); done
if [ ${#missing[@]} -gt 0 ]; then
  list="${missing[*]}"
  fail "Missing build files: $list" \
    "The rebuild needs these files and they are missing: $list. Restore them from main, then rebuild." \
    "git fetch origin && git checkout origin/main -- $list && $FIX_STALE"
fi

# 3. Rebuild. A failed rebuild means the page can't be compared at all.
echo "Rebuilding with: $BUILD_CMD"
build_log="$(mktemp)"
if ! bash -c "$BUILD_CMD" >"$build_log" 2>&1; then
  out="$(tail -n 30 "$build_log")"; rm -f "$build_log"
  fail "Rebuild failed" \
    "The rebuild command ($BUILD_CMD) failed, so frontend/index.html was not compared. This is usually a syntax error in a restyle/ source or restyle/patch.py; the build output below names it. Run the build locally, fix the error it reports, then commit the sources and the rebuilt page." \
    "$FIX_BUILD" \
    "Last lines of the build output:
$out"
fi
rm -f "$build_log"

# 4. The rebuild must leave a page behind.
if [ ! -f "$PAGE" ]; then
  fail "$PAGE is missing" \
    "There is no frontend/index.html after the rebuild. Restore the committed page and rebuild it." \
    "$FIX_MISSING_PAGE"
fi

# 5. The page must be committed, or there is nothing to compare with.
if ! git ls-files --error-unmatch "$PAGE" >/dev/null 2>&1; then
  fail "$PAGE is not committed" \
    "frontend/index.html exists but is not committed, so the live site can't serve it. Build it and commit it." \
    "$FIX_UNTRACKED"
fi

# 6. The committed page must match the rebuild.
if git diff --quiet -- "$PAGE"; then
  echo "$PAGE is up to date."
  exit 0
fi
fail "$PAGE is stale" \
  "The committed page does not match what the restyle/ sources rebuild to." \
  "$FIX_STALE" \
  "$(git diff --stat -- "$PAGE")"
