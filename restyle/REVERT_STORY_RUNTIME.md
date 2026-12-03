# Reverse the temporary story-runtime inject

1. In `restyle/patch.py`, set VIEWS to:
   `("story.js", "views.js", "chapters.js", "bookSeasons.js", "fixes.js")`
   or simply `("story.js", "views.js")` for UI-only stability.

2. Restore deleted files from git history if needed:
   ```bash
   git checkout HEAD~1 -- restyle/chapters.js restyle/bookSeasons.js restyle/fixes.js
   ```

3. Optionally remove `restyle/story-runtime.js`.

4. Redeploy / hard refresh.
