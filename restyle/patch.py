"""Apply the Globetrotter Passport visual restyle to the user's original index.html.
Usage: python patch.py <in.html> <out.html>
Every replacement is asserted to match exactly once so the logic stays intact.

Note: For the complete visual patch set (HUD, welcome sheet, postcard layout, etc.),
restore from git history commit 6af868 and keep fixes.js in the VIEWS tuple.
This build path still applies CSS, map helpers, and all view/story/chapter/fix overlays.
"""
import sys
from pathlib import Path

src = Path(sys.argv[1]).read_text(encoding="utf-8")
CSS = (Path(__file__).parent / "restyle.css").read_text(encoding="utf-8")
JS = (Path(__file__).parent / "restyle.js").read_text(encoding="utf-8")


def rep(old, new, count=1):
    global src
    n = src.count(old)
    assert n == count, f"expected {count} match(es), found {n}: {old[:90]!r}"
    src = src.replace(old, new)


# Fonts + theme colour
rep(
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=Caveat:wght@600&family=Nunito:wght@500;700;800&display=swap">',
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Caveat:wght@600&display=swap">',
)
rep('<meta name="theme-color" content="#0f2740">', '<meta name="theme-color" content="#0b1728">')

# CSS override last so it wins
rep(
    '@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}\n</style>',
    '@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}\n' + CSS + '\n</style>',
)

# Map / energy helpers before render()
rep('function render(){syncOff();', JS + '\nfunction render(){syncOff();')

# Story + streamlined views + audit fixes (streak, clue ladder, people, simple mode)
VIEWS = "\n".join(
    (Path(__file__).parent / f).read_text(encoding="utf-8")
    for f in ("story.js", "views.js", "chapters.js", "fixes.js")
)
rep(
    'setInterval(function(){document.querySelectorAll("[data-timer]")',
    VIEWS + '\nsetInterval(function(){document.querySelectorAll("[data-timer]")',
)

Path(sys.argv[2]).write_text(src, encoding="utf-8")
print("ok", len(src))
