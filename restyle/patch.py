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

# ---- render(): header text, sound icon, nav with More -----------------------
rep('$("lvl").textContent=(nm?nm+" · ":"")+"Travel Rank "+lv+" · "+lname(lv);',
    '$("rkl").textContent=(nm?nm+" · ":"")+"Rank "+lv;$("lvl").textContent=lname(lv);')
rep('$("mbtn").innerHTML=S.muted?"&#128263;":"&#128266;";',
    '$("mbtn").innerHTML=\'<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l4 4V6L7 10z"/>\'+(S.muted?\'<path d="M16 9l5 6M21 9l-5 6"/>\':\'<path d="M15.5 9.5a3.5 3.5 0 010 5M18 7a7 7 0 010 10"/>\')+\'</svg>\';')
rep('$("nav").innerHTML=[["today","Today"],["journey","Journey"],["charter","Passport"],["casebook","Casebook"],["hobbies","Hobbies"]].map(function(n){return\'<button data-a="view" data-id="\'+n[0]+\'"\'+(V===n[0]?\' aria-current="page"\':\'\')+\'>',
    '$("nav").innerHTML=[["today","Today"],["journey","Journey"],["charter","Passport"],["casebook","Casebook"],["hobbies","Hobbies"],["settings","More"]].map(function(n){var cur=V===n[0]||(n[0]==="settings"&&MOREV.indexOf(V)>-1);return\'<button data-a="view" data-id="\'+n[0]+\'" data-testid="nav-tab-\'+n[1].toLowerCase()+\'"\'+(cur?\' aria-current="page"\':\'\')+\'>')
rep("var IC={casebook:", "var IC={settings:'<rect x=\"4\" y=\"4\" width=\"6.5\" height=\"6.5\" rx=\"1.6\"/><rect x=\"13.5\" y=\"4\" width=\"6.5\" height=\"6.5\" rx=\"1.6\"/><rect x=\"4\" y=\"13.5\" width=\"6.5\" height=\"6.5\" rx=\"1.6\"/><rect x=\"13.5\" y=\"13.5\" width=\"6.5\" height=\"6.5\" rx=\"1.6\"/>',casebook:")
rep("today:'<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M15.5 8.5l-2 5-5 2 2-5z\"/>',journey:'<path d=\"M12 21s-6-5.6-6-10a6 6 0 0112 0c0 4.4-6 10-6 10z\"/><circle cx=\"12\" cy=\"11\" r=\"2\"/>',hobbies:'<path d=\"M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z\"/>'",
    "today:'<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M15.5 8.5l-2 5-5 2 2-5z\"/>',journey:'<circle cx=\"12\" cy=\"8.5\" r=\"3.5\"/><path d=\"M12 21s-6-5.2-6-9.5\"/><path d=\"M12 21s6-5.2 6-9.5\"/><path d=\"M5 21h14\"/>',hobbies:'<path d=\"M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6z\"/><path d=\"M18 3v4M16 5h4\"/><circle cx=\"18\" cy=\"18\" r=\"1.6\"/>'")

# ---- Today: map card replaces leg bar + hero --------------------------------
rep(" try{h+=legProgressBar()}catch(e){}\n try{h+=arrivalNote()}catch(e){}\n h+=hero(pct);\n",
    " try{h+=mapCard(\"t\")}catch(e){}\n try{h+=arrivalNote()}catch(e){}\n")

# ---- streamlined views (overrides placed after the originals) -------------
# Includes audit fixes.js + bookSeasons (events, puzzles, season card)
VIEWS = "\n".join((Path(__file__).parent / f).read_text(encoding="utf-8") for f in ("story.js", "views.js", "chapters.js", "bookSeasons.js", "fixes.js"))
rep('setInterval(function(){document.querySelectorAll("[data-timer]")', VIEWS + '\nsetInterval(function(){document.querySelectorAll("[data-timer]")')

Path(sys.argv[2]).write_text(src, encoding="utf-8")
print("ok", len(src))
