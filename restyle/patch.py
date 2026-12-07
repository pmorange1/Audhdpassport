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
    '<button class="mute-btn" data-a="view" data-id="settings" aria-label="Settings" data-testid="hud-settings-button">'
    '<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg></button>'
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

# ---- Today: energy section --------------------------------------------------
e0 = src.index(" h+='<details class=\"more energy-panel\" ")
e1 = src.index("+'</details>';", e0) + len("+'</details>';")
src = src[:e0] + " h+=energyBlock();" + src[e1:]

# ---- Today: cream "Up next" card -------------------------------------------
rep("""h+='<div class="next-block" style="--c:var(--tier)"><small>NEXT · about '+nx0.m+' min</small><b>'+nx0.n+'</b><p class="why">'+esc(nx0.d)+'</p><button class="start" data-a="duty" data-id="'+nx0.id+'" style="margin:0;width:100%"><span><small>One step</small><b>Mark complete</b></span><span class="go">+'+KB(nx0.m)+' km</span></button><div style="display:flex;gap:8px;margin-top:10px"><button class="btn" style="flex:1" data-a="cd" data-m="2">Just 2 min</button><button class="btn" style="flex:1" data-a="cd" data-m="10">Focus 10</button><button class="btn" style="flex:1" data-a="cd" data-m="25">Focus 25</button></div></div>';""",
    "h+=upNext(nx0);")

# ---- Today: task heading with ring -------------------------------------------
rep("""h+='<h2>Today’s tasks</h2><div class="meter"><i style="width:'+pct+'%"></i></div><p class="sub">'+(pct===100?(S.tier==="red"?"Minimums done. Everything else is waived.":"All done. You are off the clock."):core+" of "+L.length+" tasks done. Each one carries you further round the globe.")+'</p><div class="list">'""",
    """h+='<div class="tth"><div><h2>Today’s tasks</h2><p class="sub" data-testid="tasks-done-count">'+(pct===100?(S.tier==="red"?"Minimums done. Everything else is waived.":"All done. You are off the clock."):core+" of "+L.length+" done")+'</p></div><div class="ring tring" style="--p:'+pct+'" aria-label="'+pct+'% of today done"><b>'+pct+'%</b></div></div><div class="list">'""")

# ---- Journey: title, map card, stat tiles ------------------------------------
rep("""h=''+scene(a.c,legOf(i))+'<h2>The Eastbound Loop</h2><p class="sub">Tap the globe or any stop to inspect it, add travel notes, or star your wishlist.</p><div class="panel">""",
    """h=journeyTop(i)+'<p class="sub" style="margin-top:18px">The Eastbound Loop. Tap the map, the globe or any stop to inspect it, add travel notes, or star your wishlist.</p><div class="panel">""")
rep("""h+='<details id="leg-'+l+'"'+((openLegs.hasOwnProperty("leg-"+l)?openLegs["leg-"+l]:l===cl)?' open':'')+'><summary>'+g[0]+'<small style="display:block;color:var(--mute);font-weight:600">'+nf(dn)+' of '+nf(d)+' km · '+(LE[l]-LS[l]+1)+' stops</small></summary><div class="mini" style="--c:var(--tier);margin-bottom:6px"><i style="width:'+(d?dn/d*100:0)+'%"></i></div>';""",
    """var stc=0;for(j=LS[l];j<=LE[l];j++)if(CUM[j]<=S.km)stc++;h+='<details class="legd" id="leg-'+l+'"'+((openLegs.hasOwnProperty("leg-"+l)?openLegs["leg-"+l]:l===cl)?' open':'')+'><summary data-testid="journey-leg-'+(l+1)+'"><span class="lgn">'+(l+1)+'</span><span class="lgx"><b>'+esc(g[0].replace(/^Leg \\d+:\\s*/,""))+'</b><span class="mini"><i style="width:'+(d?dn/d*100:0)+'%"></i></span><small>'+nf(dn)+' of '+nf(d)+' km · '+(LE[l]-LS[l]+1)+' stops</small></span><span class="lgc">'+stc+'/'+(LE[l]-LS[l]+1)+'</span></summary>';""")

# ---- Journey: finished legs fold to one line (leads.js legFold) ----------------
rep("""h+=routeStrip(i);LEGS.forEach(function(g,l){""",
    """h+=routeStrip(i);LEGS.forEach(function(g,l){if(typeof legFold==="function"&&legFold(l,cl)){h+=legFoldRow(l);return}""")

# ---- Settings: theme choices (dark navy default) -------------------------------
rep("""[["auto","Airmail"],["dark","Night flight"]].map(function(t){return'<button data-a="theme" data-id="'+t[0]+'" aria-pressed="'+((S.theme||"auto")===t[0])+'">'+t[1]+'</button>'}).join("")+'</div>""",
    """[["dark","Night flight"],["light","Airmail"],["paper","Paper"],["dusk","Dusk"],["system","Match device"]].map(function(t){return'<button data-a="theme" data-id="'+t[0]+'" data-testid="theme-'+t[0]+'" aria-pressed="'+(((S.theme==="auto"?"":S.theme)||"dark")===t[0])+'">'+t[1]+'</button>'}).join("")+'</div>""")
rep('Use the <b>5m</b> button in the header for Amber energy and a single next step',
    'Use the <b>5 min</b> pill next to “How’s your energy?” on Today for Amber energy and a single next step')
rep('function applyTheme(){var d=document.documentElement;if(S.theme==="dark")d.setAttribute("data-theme","dark");else d.removeAttribute("data-theme");',
    'function applyTheme(){var d=document.documentElement,th=(S.theme==="auto"?"":S.theme)||"dark";if(th==="system")d.removeAttribute("data-theme");else d.setAttribute("data-theme",th);')

rep('S.fiveMin?"5m●":"5m"', 'S.fiveMin?"5 min ●":"5 min"', 2)

# ---- Welcome / setup sheet ---------------------------------------------------
s0 = src.index("function setup(){var c=S.cfg||{};")
s1 = src.index("document.activeElement)}", s0) + len("document.activeElement)}")
src = src[:s0] + r"""function setup(){var c=S.cfg||{};$("modal").classList.add("welcome");
openModal('<small class="eyb brand">Globetrotter Passport</small><h3 class="wl-t">Every task is a step around the world.</h3>'
  +'<p class="wl-p">Finish tasks and hobby time to travel a '+nf(LAP)+' km loop through '+STOPS.length+' stops, collecting a stamp at each. Pick your energy each day. There are no penalties.</p>'
  +[["name","Your name",c.name,"Optional"],["pet","Pet’s name",c.pet,"Optional"]].map(function(f){return'<label class="fl2">'+f[1]+'<input class="inp" id="cf-'+f[0]+'" data-testid="welcome-'+f[0]+'-input" value="'+esc(f[2]||"")+'" autocomplete="off" placeholder="'+f[3]+'"></label>'}).join("")
  +'<details class="more wl-more"><summary data-testid="welcome-more-options">More options</summary>'
  +[["partner","Partner (optional)",c.partner],["child","Child or family member (optional)",c.child]].map(function(f){return'<label class="fl2">'+f[1]+'<input class="inp" id="cf-'+f[0]+'" value="'+esc(f[2]||"")+'" autocomplete="off" placeholder="Optional"></label>'}).join("")
  +'<label class="fl2">Evening touchdown (when the day usually winds down)<select class="inp" id="cf-cur">'
  +[17,18,19,20,21,22].map(function(h){return'<option value="'+h+'"'+(CUR()===h?" selected":"")+'>'+fmtH(h)+'</option>'}).join("")
  +'</select></label>'
  +packSel()
  +'<label class="fl2">Route<select class="inp" id="cf-route"><option value="world">World loop (7 legs)</option><option value="europe"'+(c.route==="europe"?" selected":"")+'>Europe only (1 leg)</option></select></label>'
  +'<p class="sub">Names appear in the story, tasks and letters. A pet name enables the evening walk. Everything stays on this device.</p></details>'
  +'<button class="btn cta" data-a="savecfg" data-testid="welcome-stamp-button">Stamp my passport</button><button class="link" data-a="skipcfg" data-testid="welcome-skip-button">Skip for now</button>'
  +'<p class="wl-f">Have a backup from the old app? Import it in Settings.</p>',document.activeElement)}""" + src[s1:]
rep('function closeModal(){clearInterval(window._cd);', 'function closeModal(){$("modal").classList.remove("welcome");clearInterval(window._cd);')

# ---- map zoom + caseletter action (restyle) --------------------------------
rep('function act(a,id,x,el){roll();\n', 'function act(a,id,x,el){roll();\n if(a==="caseletter"){if(typeof openCaseLetter==="function")openCaseLetter(id);return}\n if(a==="chok"||a==="fire"||a==="fireok"||a==="dnok"||a==="sfok"||a==="sfnay"){chAct(a,id);return}\n if(a==="mapzoom"){S.mapZoom=!S.mapZoom;save();render();return}\n if(a==="ppleg"){PPLEG=+id;render();return}\n if(a==="hbopen"){HBX=HBX===id?null:id;hbId=id;render();return}\n if(a==="tnotes"){TNOPEN=!TNOPEN;render();return}\n if(a==="tmore"){TMOPEN=!TMOPEN;render();return}\n if(a==="jall"){JALL=!JALL;render();return}\n if(a==="momok"){S.momSeen=S.momSeen||{};S.momSeen[id]=1;save();render();return}\n if(a==="bkok"){if(S.bk)S.bk.fresh=null;sfx("chime");save();render();return}\n if(a==="simpletog"){S.simple=!S.simple;say(S.simple?"Simple mode on. Just km, Marks and tasks.":"Simple mode off.");save();render();return}\n if(a==="celebdone"){S.celebs=S.celebs||{};S.celebs[id]=today();sfx("chime");say("Celebrated. Enjoy every minute.");save();render();return}\n if(a==="thok"){S.thSeen=S.thSeen||{};S.thSeen[id]=1;sfx("thud");save();render();return}\n if(a==="celedit"){CELED=id;render();return}\n if(a==="celcancel"){CELED=null;delete CELIMG[id];render();return}\n if(a==="celdel"){S.celMem=S.celMem||{};delete S.celMem[id];CELED=null;save();render();return}\n if(a==="celsave"){celSave(id);return}\n if(a==="hardreset"){idbClear()}\n if(a==="apok"){S.apSeen=S.apSeen||{};S.apSeen[id]=1;sfx("thud");save();render();return}\n if(a==="prevok"){S.prevDone=S.prevDone||{};S.prevDone[id]=1;save();render();return}\n if(a==="intok"){if(S.intOn){var ik=S.intOn.l+":"+S.intOn.k;S.intUsed=S.intUsed||{};S.intUsed[ik]=(S.intUsed[ik]||0)+1}S.intOn=null;S.storyDay=today();save();render();return}\n if(a==="scrapbook"){scrapOpen(el);return}\n if(a==="scrapshare"){scrapShare(el);return}\n if(a==="scrapsend"){scrapSend();return}\n if(a==="celsnooze"){S.celSeen=S.celSeen||{};S.celSeen[id]=1;say("Saved for later in Hobbies, Treats.");save();render();return}\n')
# ---- navy + orange icon ------------------------------------------------------
rep('fill=%27%230f2740%27/%3E%3Ccircle cx=%2732%27 cy=%2732%27 r=%2717%27 fill=%27none%27 stroke=%27%23fff%27 stroke-width=%274%27/%3E%3Cpath d=%27M15 32h34M32 15c8 8 8 26 0 34M32 15c-8 8-8 26 0 34%27 fill=%27none%27 stroke=%27%23fff%27',
    'fill=%27%230b1728%27/%3E%3Ccircle cx=%2732%27 cy=%2732%27 r=%2717%27 fill=%27none%27 stroke=%27%23f2703f%27 stroke-width=%274%27/%3E%3Cpath d=%27M15 32h34M32 15c8 8 8 26 0 34M32 15c-8 8-8 26 0 34%27 fill=%27none%27 stroke=%27%23f2703f%27')

# ---- postcard: clear sections (Read / Do this / Clues / Keep) ---------------
rep(r"""</small><p class="clue">'+(st.beat?'<b>Chapter beat.</b> ':'')+st.text+'</p>'+(MON[q.c]?'<p class="sig"><b>Landmark: '+MON[q.c][0]+'.</b> '+MON[q.c][1]+'</p>':"")+'<p class="sig"><b>Signal note.</b> '+SIG[j%SIG.length]+'</p>'+stopBeatHtml(j)+'<div class="vgoal" style="--c:var(--gem)"><b>Field assignment: '""",
    r"""</small><p class="pc-eb">Read</p><p class="clue">'+(st.beat?'<b>Chapter beat.</b> ':'')+st.text+'</p>'+(typeof pcCaseBtn==="function"?pcCaseBtn(j):"")+'<details class="more pc-more"><summary>About this place</summary>'+(MON[q.c]?'<p class="sig"><b>Landmark: '+MON[q.c][0]+'.</b> '+MON[q.c][1]+'</p>':"")+'<p class="sig"><b>Signal note.</b> '+SIG[j%SIG.length]+'</p></details><p class="pc-eb">Do this</p>'+stopBeatHtml(j)+'<div class="vgoal" style="--c:var(--gem)"><b>Field assignment: '""")
rep(r"""</div>'+fragHtml(q)+echoHtml(q)+ask(q,st)+'<img id="pc-img" class="pc-img" alt="Your photo"><label class="fl2">Add a photo<input type="file" accept="image/*" id="pc-photo"></label><label class="fl2">A line for the back of the card<textarea class="inp" id="pc-note" maxlength="120" rows="2">'+esc(c.note||"")+'</textarea></label><div class="row"><button class="btn" data-i="ok">Keep postcard</button><button class="btn" data-i="speak">Read aloud</button></div></div>'""",
    r"""</div><p class="pc-eb">Clues</p>'+fragHtml(q)+echoHtml(q)+ask(q,st)+'<p class="pc-eb">Keep</p><img id="pc-img" class="pc-img" alt="Your photo"><details class="more pc-more"><summary>Make it yours (optional)</summary><label class="fl2">Add a photo<input type="file" accept="image/*" id="pc-photo"></label><label class="fl2">A line for the back of the card<textarea class="inp" id="pc-note" maxlength="120" rows="2">'+esc(c.note||"")+'</textarea></label></details><div class="row pc-act"><button class="btn" data-i="ok">Keep postcard</button><button class="btn" data-i="speak">Read aloud</button></div></div>'""")

# ---- postcard: one-tap "Add to case" (casefile.js) ----
rep(r""",function(i,el){if(i.length===2&&i.charAt(0)==="q"){askPick(q,st""", r""",function(i,el){if(i==="addcase"){if(typeof pcCaseAdd==="function")pcCaseAdd(j,el);return}if(i.length===2&&i.charAt(0)==="q"){askPick(q,st""")

# ---- postcard opens at the top: do not focus the first text box (keyboard + scroll jump) ----
rep(r"""var f=el.querySelector("button,textarea");if(f)f.focus();return el}""",
    r"""var f=id==="pcard"?null:el.querySelector("button,textarea");if(f)f.focus();if(id==="pcard"){el.tabIndex=-1;el.focus({preventScroll:true});el.scrollTop=0}return el}""")

# ---- name collision: the Casebook filter (var CLF="unl") overwrote the reveal closing lines (CLF[l]) ----
rep(r""",CLF=["But one line""", r""",CLFR=["But one line""")
rep(r"""CLF[l].split(" ")""", r"""CLFR[l].split(" ")""")
rep(r"""tw(CLF[l]""", r"""tw(CLFR[l]""")

# ---- streamlined views (overrides placed after the originals) -------------
MODULES = ["story.js", "views.js"]
for _extra in ("story-runtime.js", "chapters.js", "bookSeasons.js", "fixes.js", "canon.js", "leads.js", "casefile.js", "clues.js", "today.js"):
    if (Path(__file__).parent / _extra).is_file() and (Path(__file__).parent / _extra).stat().st_size > 1000:
        if _extra == "story-runtime.js":
            MODULES = ["story.js", "views.js", "story-runtime.js"]
            break
        MODULES.append(_extra)
VIEWS = "\n".join((Path(__file__).parent / f).read_text(encoding="utf-8") for f in MODULES)
rep('setInterval(function(){document.querySelectorAll("[data-timer]")', VIEWS + '\nsetInterval(function(){document.querySelectorAll("[data-timer]")')

# ---- bug fixes in the base app -------------------------------------------------
rep('try{navigator.clipboard.writeText(c)}catch(e){}say("Transfer code copied. Paste it on your other device under Use transfer code.")',
    'copyText(c,"Transfer code copied. Paste it on your other device under Use transfer code.")')
rep('try{navigator.clipboard.writeText(cs)}catch(e){}', 'copyText(cs,"");')
rep('function you(){',
    'function copyText(t,ok){var fail=function(){if(ok)openModal(\'<h3>Copy this</h3><p>Your browser blocked copying. Select the text below and copy it yourself.</p><textarea class="inp" rows="5" readonly data-testid="copy-fallback-text">\'+esc(t)+\'</textarea><button class="btn" data-a="cancel" data-testid="copy-fallback-close">Close</button>\')};try{navigator.clipboard.writeText(t).then(function(){if(ok)say(ok)},fail)}catch(e){fail()}}\nfunction you(){')

rep('else if(a==="hardreset"){S=fresh();prev={};', 'else if(a==="hardreset"){S=fresh();norm();prev={};')
rep('var o=g("ch-o-"+i).split("\\n").map(function(x){return x.trim()}).filter(Boolean);while(o.length<4)o.push(o.length?o[o.length-1]:"Keep showing up");a.obj=o.slice(0,4)',
    'a.obj=chObj(a.obj,g("ch-o-"+i))')
rep('function chCollect(){', r"""function chObj(cur,txt){var ser=function(o){return typeof o==="string"?o:(o.d+" · "+o.h+"h · "+o.t)},ls=txt.split("\n").map(function(x){return x.trim()}).filter(Boolean);
 if(ls.join("\n")===cur.map(ser).join("\n")&&!cur.some(function(o){return typeof o==="string"}))return cur;
 if(!ls.length)ls=["Keep showing up"];
 var h=0;return ls.map(function(l){var old=cur.filter(function(o){return ser(o)===l})[0];if(old&&typeof old!=="string"){h=old.h;return old}
  var m=l.match(/^(.*?) · (\d+(?:\.\d+)?)h · (.+)$/);if(m){h=+m[2];return{d:m[1],h:h,t:m[3]}}h+=5;return{d:"Custom",h:h,t:l}})}
function chCollect(){""")
rep('if(m>=45){mult=1.25;S.deepSessions', 'if(m>=45){S.deepSessions')
rep('"+dm+" Stamp"+(dm>1?"s":"")', '"+dm+" Mark"+(dm>1?"s":"")')
rep('"+dm+" Stamp. "+m+"m logged."', '"+dm+" Mark. "+m+"m logged."')
rep('if(m>0){var LL=S.hlog[S.hlog.length-1];if(LL&&LL.id===id&&LL.e==null)LL.e=effective}',
    'if(m>0){var LL=S.hlog[S.hlog.length-1];if(LL&&LL.id===id&&LL.e==null)LL.e=effective;S.hstk=S.hstk||{};(S.hstk[id]=S.hstk[id]||[]).push(effective);if(S.hstk[id].length>30)S.hstk[id].shift()}')
rep('else if(a==="hundo"){for(var i=S.hlog.length-1;i>=0;i--)if(S.hlog[i].id===id){var u=S.hlog[i].e!=null?S.hlog[i].e:S.hlog[i].m;S.hlog.splice(i,1);hob(id,-u);break}}',
    'else if(a==="hundo"){var hs=(S.hstk||{})[id],u=null,i;if(hs&&hs.length){u=hs.pop();for(i=S.hlog.length-1;i>=0;i--)if(S.hlog[i].id===id){S.hlog.splice(i,1);break}}else for(i=S.hlog.length-1;i>=0;i--)if(S.hlog[i].id===id){u=S.hlog[i].e!=null?S.hlog[i].e:S.hlog[i].m;break}if(u!=null){hob(id,-u);say("Removed "+u+" minutes.")}}')

# ---- one name for the villains: "the Department" (STORY_CANON.md) ----------------
# The base app called them "the Hush"; the chapters call them "the Department".
# canon.js and scripts/check_story.cjs keep it that way.
import re as _re
for _old, _new in [
    ("The Hsuh", "The Dpeartment"),
    ("|Hush|", "|Department|"),
    ("a Hush tower", "a Department tower"),
    ("the Hush's", "the Department's"),
    ("The Hush's", "The Department's"),
    ("the Hush", "the Department"),
    ("The Hush", "The Department"),
]:
    src = src.replace(_old, _new)
_left = [m.start() for m in _re.finditer(r"\bHush\b", src)]
assert not _left, "'Hush' still named in the page: " + repr(src[_left[0] - 60:_left[0] + 40])

Path(sys.argv[2]).write_text(src, encoding="utf-8")
print("ok", len(src))
