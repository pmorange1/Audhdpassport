#!/usr/bin/env bash
# Fails when the committed frontend/index.html differs from what the restyle/ sources rebuild to.
# Run after `npm run build` (npm test does this). Used by .github/workflows/pr-check.yml and
# covered by scripts/test_check_fresh.cjs, so the fix command below must stay exact.
set -u
PAGE="frontend/index.html"
FIX='npm run build && git add frontend/index.html && git commit -m "chore: rebuild frontend/index.html" && git push'

if git diff --quiet -- "$PAGE"; then
  echo "$PAGE is up to date."
  exit 0
fi

echo "::error file=$PAGE,title=$PAGE is stale::The committed page does not match the restyle/ sources. Fix it by running: $FIX"
echo ""
echo "=================================================================="
echo " STALE $PAGE"
echo "=================================================================="
echo " The committed page does not match what the restyle/ sources build."
echo ""
echo " Fix: run this from the repo root on your PR branch:"
echo ""
echo "   $FIX"
echo ""
echo " Then this check reruns automatically on the new push."
echo "=================================================================="
echo ""
git diff --stat -- "$PAGE"

if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  {
    echo "## $PAGE is stale"
    echo ""
    echo "The committed page does not match what the \`restyle/\` sources rebuild to."
    echo ""
    echo "**Fix:** run this from the repo root on your PR branch:"
    echo ""
    echo '```bash'
    echo "$FIX"
    echo '```'
    echo ""
    echo "The check reruns automatically when you push."
  } >> "$GITHUB_STEP_SUMMARY"
fi
exit 1
