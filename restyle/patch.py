"""Apply the Globetrotter Passport visual restyle to the user's original index.html.
Usage: python patch.py <in.html> <out.html>
Every replacement is asserted to match exactly once so the logic stays intact."""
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


# ---- head: fonts + theme colour -------------------------------------------
rep('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=Caveat:wght@600&family=Nunito:wght@500;700;800&display=swap">',
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Caveat:wght@600&display=swap">')
rep('<meta name="theme-color" content="#0f2740">', '<meta name="theme-color" content="#0b1728">')

# ---- CSS override block (appended last so it wins) -------------------------
rep('@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}\n</style>',
    '@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}\n' + CSS + '\n</style>')

# ---- header markup ----------------------------------------------------------
old_hud_start = '<header class="hud"><div class="who" id="lvl"></div><div class="xpbar"><i id="xpf"></i></div><div class="chips"><button class="mute-btn" id="fivebtn" data-a="fivetog" aria-label="Five-minute mode" title="Five-minute mode">5m</button><button class="mute-btn" data-a="view" data-id="settings" aria-label="Settings">'
i0 = src.index(old_hud_start)
i1 = src.index('</header>', i0) + len('</header>')
src = src[:i0] + (
    '<header class="hud"><div class="hl"><small class="rk" id="rkl" data-testid="hud-rank-label"></small>'
    '<div class="who" id="lvl" data-testid="hud-rank-name"></div><div class="xpbar"><i id="xpf"></i></div></div>'
    '<div class="chips"><span class="chip mk" id="cm" data-testid="hud-gems-chip"><i></i><b id="mks">0</b></span>'
    '<span class="chip km" id="ck" data-testid="hud-km-chip"><b id="kmv">0 km</b></span>'
    '<button class="mute-btn" id="mbtn" data-a="mute" title="Toggle sound" aria-label="Toggle sound" data-testid="hud-sound-button"></button>'
    '</div></header>'
) + src[i1:]

# ---- helper functions (map card etc.) injected before render() --------------
rep('function render(){syncOff();', JS + '\nfunction render(){syncOff();')

# ---- streamlined views (overrides placed after the originals) -------------
# Includes audit fixes.js + bookSeasons (events, puzzles, season card)
VIEWS = "\n".join((Path(__file__).parent / f).read_text(encoding="utf-8") for f in ("story.js", "views.js", "chapters.js", "bookSeasons.js", "fixes.js"))
rep('setInterval(function(){document.querySelectorAll("[data-timer]")', VIEWS + '\nsetInterval(function(){document.querySelectorAll("[data-timer]")')

Path(sys.argv[2]).write_text(src, encoding="utf-8")
print("ok", len(src))
