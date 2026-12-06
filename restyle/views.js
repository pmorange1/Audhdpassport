/* ---- Streamlined Passport, Hobbies and Casebook views (restyle) ---- */
/* The courier letter for stop j. beatOf() knows the final London stop has its own letter (the name repeats), so every view shows the postcard's text. */
function vBeat(j){var b=null;try{if(typeof beatOf==="function")b=beatOf(j)}catch(e){}if(!b&&typeof BEAT!=="undefined"){var q=STOPS[j];b=(q&&BEAT[q.n])||null}return b}
var PPLEG=-1,HBX=null;
function lockIc(){return'<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>'}
function legShort(l){var n=String(LEGS[l][0]).replace(/^Leg \d+:\s*/,"").split(/[ ,&]+/)[0];return(l+1)+". "+n}
function stampedList(){var l=[];STOPS.forEach(function(q,j){if(CUM[j]<=S.km)l.push(j)});return l}
function ppHero(){var l=stampedList(),cs={},fl=[];l.forEach(function(j){var c=STOPS[j].c;if(!cs[c]){cs[c]=1;fl.push(c)}});
 var pc=Math.floor(l.length/STOPS.length*100);
 return'<div class="pph" data-testid="passport-hero"><small class="eyb ppe">Passport</small><h1 class="pph-t">Your stamps</h1><div class="pph-s"><div><b data-testid="passport-cities">'+l.length+'</b><span>'+(l.length===1?"city":"cities")+'</span></div><div><b data-testid="passport-countries">'+fl.length+'</b><span>'+(fl.length===1?"country":"countries")+'</span></div><div><b data-testid="passport-world-pct">'+pc+'%</b><span>of the world</span></div></div><div class="pph-f" data-testid="passport-flags">'+fl.slice(-14).map(function(c){return'<span>'+flag(c)+'</span>'}).join("")+'</div></div>'}
function ppGrid(){var l=stampedList(),last=l.length?l[l.length-1]:-1,js=[];
 if(PPLEG<0){js=l.slice();for(var j=last+1;j<Math.min(STOPS.length,last+6);j++)js.push(j)}else{for(var k=LS[PPLEG];k<=LE[PPLEG];k++)js.push(k)}
 var chips='<div class="ppchips" role="tablist" data-testid="passport-leg-chips"><button data-a="ppleg" data-id="-1" aria-pressed="'+(PPLEG<0)+'" data-testid="passport-leg-all">All legs</button>'+LEGS.map(function(g,i){return'<button data-a="ppleg" data-id="'+i+'" aria-pressed="'+(PPLEG===i)+'" data-testid="passport-leg-'+(i+1)+'">'+esc(legShort(i))+'</button>'}).join("")+'</div>';
 return chips+'<div class="ppgrid" data-testid="passport-stamp-grid">'+js.map(function(j){var q=STOPS[j];return CUM[j]<=S.km
  ?'<button class="ppt on" data-a="pcopen" data-id="'+esc(q.n)+'" style="--rot:'+((j*37)%15-7)+'deg" data-testid="passport-stamp-'+j+'"><span class="ppr"><i>'+flag(q.c)+'</i><b>'+esc(q.n)+'</b><small>'+nf(CUM[j])+' km</small></span></button>'
  :'<div class="ppt" data-testid="passport-locked-'+j+'">'+lockIc()+'<b>'+esc(q.n)+'</b></div>'}).join("")+'</div>'}
ppStamps=function(){return ppGrid()+'<div class="pp-foot"><button class="link" data-a="shareimg" data-testid="passport-share">Share passport</button><button class="link" data-a="view" data-id="insights" data-testid="passport-insights">Insights</button></div>'};
vCharter=function(){var T=[["stamps","Stamps"],["coll","Collection"],["visas","Visas"],["badges","Badges"],["shop","Shop"],["log","Log"]],an=window._pt!==ppTab;window._pt=ppTab;
 return ppHero()+'<div class="seg ppseg slim" data-testid="passport-tabs">'+T.map(function(t){return'<button data-a="pp" data-id="'+t[0]+'" aria-pressed="'+(ppTab===t[0])+'" data-testid="passport-tab-'+t[0]+'">'+t[1]+'</button>'}).join("")+'</div><div class="'+(an?"pgturn":"")+'">'+({stamps:ppStamps,coll:ppColl,shop:ppShop,visas:vSkills,badges:ppBadges,log:vReports}[ppTab]||ppStamps)()+'</div>'};

var _vHob=vHobbies;
vHobbies=function(){if(hbTab==="treats")return _vHob();
 var tot=0;HOB.forEach(function(h){tot+=S.xp[h.id]||0});var nx=RW.filter(function(r){return!S.claimed[r[0]]&&!isPeople(r)})[0],b=bal();
 var h='<h1 class="ptitle hb-t">Hobby hub</h1><p class="sub hb-s">Every 60 minutes earns a Mark. Time also moves you round the world.</p>';
 h+='<div class="hbbal" data-testid="hobby-balance-card"><span class="hb-gem" data-n="'+b+'" data-testid="hobby-balance">'+b+'</span><div><b>'+b+' Mark'+(b===1?"":"s")+' to spend</b><small>'+hm(tot)+' logged in total'+(nx?' · '+(b>=nx[0]?'a treat is ready':(nx[0]-b)+' to the next treat'):'')+'</small><div class="hb-bar"><i style="width:'+(nx?Math.min(100,b/nx[0]*100):100)+'%"></i></div></div><button class="hb-shop" data-a="hb" data-id="treats" data-testid="hobby-treat-shop">Treats</button></div>';
 h+='<div class="hbl">'+HOB.map(function(a){var x=S.xp[a.id]||0,hrs=x/60,dn=a.obj?a.obj.filter(function(o){return hrs>=o.h}).length:0,tt=a.obj?a.obj.length:0,cur=objCurrent(a),op=HBX===a.id,run=S.timer&&S.timer.id===a.id;
  var st=(x?hm(x).replace(/^0h /,""):"Not started")+(cur&&!cur.done?' · '+Math.max(0,Math.ceil((cur.task.h-hrs)*60))+'m to step '+cur.step:'');
  var det='';if(op){var keep=hbId;hbId=a.id;var o=_vHob(),i=o.indexOf('<div class="panel"');o=i<0?'':o.slice(i);var ai=o.indexOf('<div class="acts2">');if(ai>=0){var ae=o.indexOf('</div>',ai);o=o.slice(0,ai)+o.slice(ae+6)}det=o?'<div class="hb-det" data-testid="hobby-details-'+a.id+'">'+o+'</div>':'';hbId=keep}
  return'<div class="hbc'+(op?" open":"")+'" style="--c:'+a.c+'" data-testid="hobby-card-'+a.id+'"><button class="hbc-h" data-a="hbopen" data-id="'+a.id+'" aria-expanded="'+op+'" data-testid="hobby-open-'+a.id+'"><span class="hbc-e">'+a.e+'</span><span class="hbc-n"><b>'+esc(a.n)+'</b><small>'+st+'</small><i class="hbc-bar"><i style="width:'+((x%60)/60*100)+'%"></i></i></span><span class="hbc-c">'+dn+'/'+tt+'</span></button>'
   +'<div class="hbc-a"><button class="tpill" data-a="hlog" data-id="'+a.id+'" data-m="15" data-testid="hobby-log15-'+a.id+'">+ 15m</button><button class="tpill" data-a="hlog" data-id="'+a.id+'" data-m="30" data-testid="hobby-log30-'+a.id+'">+ 30m</button><button class="tpill" data-a="hlog" data-id="'+a.id+'" data-m="60" data-testid="hobby-log60-'+a.id+'">+ 60m</button>'
   +(function(){var hs=(S.hstk||{})[a.id],u=hs&&hs.length?hs[hs.length-1]:null,j;if(u==null)for(j=S.hlog.length-1;j>=0;j--)if(S.hlog[j].id===a.id){u=S.hlog[j].e!=null?S.hlog[j].e:S.hlog[j].m;break}return u==null?"":"<button class=\"tpill hb-undo\" data-a=\"hundo\" data-id=\""+a.id+"\" data-testid=\"hobby-undo-"+a.id+"\" aria-label=\"Undo last "+u+" minutes\">Undo "+u+"m</button>"})()
   +(run?'<button class="tpill cr" data-a="tstop" data-id="'+a.id+'" data-testid="hobby-timer-stop-'+a.id+'">Stop <span data-timer>'+tfmt()+'</span></button>':'<button class="tpill cr" data-a="tstart" data-id="'+a.id+'" data-testid="hobby-timer-'+a.id+'"><svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7"/><path d="M12 13V9.5M10 3h4"/></svg>Timer</button>')+'</div>'+det+'</div>'}).join("")+'</div>';
 return h};

var _vCase=vCasebook;
function magIc(){return'<svg class="cbh-mag" viewBox="0 0 64 64" aria-hidden="true"><circle cx="28" cy="28" r="20"/><path d="M43 43l15 15"/></svg>'}
vCasebook=function(){var i0=where(S.km),l=Math.min(legOf(i0),LEGS.length-1),q=STOPS[i0],sv=Object.keys(S.pz||{}).length+Object.keys(S.wp||{}).filter(function(k){return S.wp[k]==="s"}).length,ac=actionCount(),bt=(vBeat(i0)||[0,""])[1];
 if(bt.length>130)bt=bt.slice(0,bt.lastIndexOf(" ",126))+"…";
 var hd='<small class="eyb ppe" data-testid="casebook-eyebrow">The Marlowe investigation</small><h1 class="ptitle cb-t">Casebook</h1><p class="sub hb-s">Every stamp adds evidence. Every puzzle opens another margin.</p>'
  +'<div class="cbh" data-a="caseletter" role="button" tabindex="0" data-testid="casebook-chapter-card" style="cursor:pointer">'+magIc()+'<small class="eyb">Current chapter · '+(l+1)+'</small><b class="cbh-c" data-testid="casebook-chapter-city">'+flag(q.c)+' '+esc(q.n)+'</b>'+(bt?'<p>'+esc(bt)+'</p>':'')+'<div class="cbh-r"><span class="hb-gem" data-n="'+sv+'">'+sv+'</span><span><b data-testid="casebook-solved">'+sv+' puzzle'+(sv===1?"":"s")+' solved</b><small data-testid="casebook-waiting">'+(ac?ac+' waiting for you':'Nothing waiting right now')+'</small></span></div><div class="cbh-open" style="display:flex;align-items:center;gap:6px;margin-top:10px;font-size:13px;font-weight:600;color:var(--gold,#f2c14e)"><span>Read full letter</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg></div></div>';
 return hd+_vCase()};

/* ---- Decluttered Today + globe-free Journey ---- */
var TNOPEN=false,TMOPEN=false;
function tierLine(){return S.tier==="red"?"Red days are valid days. Morning departure and the pet walk count fully.":S.tier==="amber"?"Amber is protected capacity. One short check only.":(isDayOff()?(S.holiday?"Holiday mode · Home Focus blocks.":"Weekend · Home Focus blocks."):"Weekday · Work Blocks.")}
function energyLite(){var off=wk()&&!S.holiday;
 return'<div class="eh"><h2>How\'s your energy?</h2><div class="eh-p"><button class="opill" data-a="holiday" aria-pressed="'+!!S.holiday+'" title="Holiday mode: Work Blocks become Home Focus." data-testid="energy-holiday-pill">'+ric("palm")+(off?'Weekend':'Holiday')+'</button><button class="opill" data-a="convoy" aria-pressed="'+!!S.convoy+'" title="Family weekend: tasks pause while you are with family." data-testid="energy-family-pill">'+ric("fam")+'Family</button><button class="opill" id="fivebtn" data-a="fivetog" aria-pressed="'+!!S.fiveMin+'" title="Five-minute mode: Amber energy and a single next step" data-testid="energy-five-min-pill">5 min</button></div></div>'
 +'<div class="tiers">'+TIERS.map(function(t){return'<button class="tier" data-a="tier" data-id="'+t.id+'" data-testid="energy-tile-'+t.id+'" style="--c:var('+t.c+');--w:'+t.w+'" aria-pressed="'+(S.tier===t.id)+'"><i class="bar"></i><b>'+t.n+'</b><small>'+t.s+'</small></button>'}).join("")+'</div>'
 +'<div class="tmore'+(TMOPEN?" open":"")+'"><button class="tmore-h" data-a="tmore" aria-expanded="'+TMOPEN+'" data-testid="today-day-options-toggle"><span data-testid="today-tier-line">'+tierLine()+(S.convoy?' Family weekend on.':'')+'</span><span class="tmore-c">'+(TMOPEN?"Hide":"Times & calm")+'<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></button>'+(TMOPEN?'<div class="tmore-b" data-testid="today-day-options">'+timePills()+'</div>':'')+'</div>'}
function notesDrawer(){var o="";try{o=todayStory()}catch(e){}var jc="";try{jc=journeyCardHtml()}catch(e){}if(jc)o=o.replace(jc,"");
 var n=(o.match(/class="vgoal"/g)||[]).length+(o.match(/class="sty-x"/g)||[]).length+(o.indexOf('class="sty-r"')>=0?1:0);if(!n)return"";
 var who=[];if(o.indexOf("Today's letter")>=0)who.push("today's letter");if(o.indexOf('class="sty-r"')>=0){try{who.push(CH[curComp()][0].split(" ")[0])}catch(e){}}if(o.indexOf("New in the casebook")>=0)who.push("casebook");
 return'<div class="tnotes'+(TNOPEN?" open":"")+'" data-testid="today-notes"><button class="tnotes-h" data-a="tnotes" aria-expanded="'+TNOPEN+'" data-testid="today-notes-toggle"><span class="tnotes-i"><svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M4 7l8 6 8-6"/></svg><i data-testid="today-notes-count">'+n+'</i></span><span class="tnotes-t"><b>Letters & notes</b><small>'+esc(who.join(" · ")||"From the road")+'</small></span><svg class="ni tnotes-ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>'+(TNOPEN?'<div class="tnotes-b">'+o+'</div>':'')+'</div>'}
vToday=function(){var L=DL(S.tier),core=L.filter(function(d){return S.done[d.id]}).length,pct=S.convoy?100:Math.round(core/L.length*100),h=(celeb?'<div class="celeb"><div><b>Milestone</b><small>'+celeb+'</small></div><button class="btn" data-a="clrcel">Got it</button></div>':'');
 if(S.fiveMin){
  h+='<div class="quiet-banner"><span>Five-minute mode · Amber</span><button class="link" data-a="fiveoff" style="margin:0">Exit</button></div>';h+=hero(pct);try{h+=fiveMinCard()}catch(e){}
  var nx=L.filter(function(d){return!S.done[d.id]})[0];
  if(nx)h+='<div class="list tlist" style="margin-top:8px"><button class="card" data-a="duty" data-id="'+nx.id+'"><span class="em">'+nx.e+'</span><span><b>'+nx.n+'</b><small>About '+nx.m+' min</small></span><span class="pay">+'+KB(nx.m)+'<small>km</small></span></button></div>';
  else h+='<p class="sub" style="margin-top:10px">Minimums done. Open hobbies or exit five-minute mode.</p><button class="btn" style="width:100%" data-a="view" data-id="hobbies">Open Hobbies</button>';
  return h}
 if(S.quiet||S.focusMode)h+='<div class="quiet-banner"><span>Calm mode</span><button class="link" data-a="fiveoff" style="margin:0">Off</button></div>';
 try{h+=mapCard("t")}catch(e){}
 try{h+=arrivalNote()}catch(e){}
 h+=energyLite();
 if(new Date().getDay()===1)h+=recap();
 var nx0=L.filter(function(d){return!S.done[d.id]})[0];
 if(!S.convoy&&nx0)h+=upNext(nx0);
 else if(!S.convoy&&pct===100)h+='<div class="next-block" style="--c:var(--green)"><small>DONE FOR TODAY</small><b>'+(S.tier==="red"?"Minimums met. You can stop.":"All clear. You are off the clock.")+'</b><p class="why">Optional: a short hobby log still earns Marks and distance.</p><button class="btn" data-a="view" data-id="hobbies" style="width:100%;min-height:48px">Open hobbies</button></div>';
 if(S.km>0&&Date.now()-(S.lastBackup||0)>6048e5)h+='<div class="celeb" style="border-color:var(--tier)"><div><b>Back up your passport</b><small>Takes a minute and protects your progress.</small></div><button class="btn" data-a="backup">Back up</button></div>';
 if(!S.focusMode)h+=notesDrawer();
 if(!S.convoy){h+='<div class="tth"><div><h2>Today’s tasks</h2><p class="sub" data-testid="tasks-done-count">'+(pct===100?(S.tier==="red"?"Minimums done. Everything else is waived.":"All done. You are off the clock."):core+" of "+L.length+" done")+'</p></div><div class="ring tring" style="--p:'+pct+'" aria-label="'+pct+'% of today done"><b>'+pct+'%</b></div></div><div class="list tlist">'+L.map(function(d){var on=S.done[d.id];return'<button class="card'+(on?' done':'')+'" data-a="duty" data-id="'+d.id+'" aria-pressed="'+(!!on)+'" title="'+esc(String(d.d).replace(/<[^>]*>/g,""))+'" data-testid="task-'+d.id+'"><span class="em">'+(on?"&#10003;":d.e)+'</span><span><b>'+d.n+'</b><small>About '+d.m+' min</small></span><span class="pay">+'+KB(d.m)+'<small>km</small></span></button>'}).join("")+'</div>';
  if(S.tier==="green"){var ok=S.done.led1&&S.done.led2;h+='<div class="list tlist tbonus"><button class="card" data-a="bonus"'+(ok&&S.bonus<2?"":" disabled")+' data-testid="task-bonus"><span class="em">+</span><span><b>Bonus '+(S.off?"Home Focus":"Work Block")+'</b><small>'+(ok?"Optional 45 min · "+S.bonus+" of 2 today":"Unlocks after both "+(S.off?"Home Focus blocks":"Work Blocks"))+'</small></span><span class="pay">+'+K(45)+'<small>km</small></span></button></div>'+(S.bonus?'<button class="link" data-a="unbonus">Undo last bonus block</button>':'')}}
 h+='<div class="tfoot"><button class="tpill" data-a="dice" data-id="d" data-testid="today-dice-roll"><svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/><circle cx="15" cy="9" r="1.2"/><circle cx="9" cy="15" r="1.2"/></svg>Roll a hobby prompt</button>'+(S.convoy?'':'<button class="tpill" data-a="tweaks" data-testid="today-customise-tasks"><svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>Customise tasks</button>')+'</div>'+(S.fieldMood?'<p class="sub tmood" data-testid="today-dice-result">'+S.fieldMood+'</p>':'');
 return h};
var _vJ=vJourney,JALL=false;
function nextCard(i){var a=STOPS[i],b=STOPS[i+1],fr=b&&a.d?Math.min(1,(S.km-CUM[i])/a.d):1,et="",al=aldLine(i);try{et=b?etaLine(i):""}catch(e){}
 return'<div class="jnext" data-testid="journey-next-card"><div class="jnext-r"><span class="jnext-s"><i>'+flag(a.c)+'</i><b>'+esc(a.n)+'</b></span><span class="jnext-l"><i style="width:'+(fr*100).toFixed(1)+'%"></i><em style="left:'+(fr*100).toFixed(1)+'%"></em></span>'+(b?'<span class="jnext-s r"><b>'+esc(b.n)+'</b><i>'+flag(b.c)+'</i></span>':'<span class="jnext-s r"><b>Home</b></span>')+'</div>'
 +'<p class="jnext-m" data-testid="journey-next-line">'+(b?'<b>'+nf(CUM[i+1]-S.km)+' km</b> to '+esc(b.n)+(et?' · '+String(et).replace(/<[^>]*>/g,"").replace(/^\s*At about[^:]*:\s*/i,""):''):'<b>Journey complete.</b> You are home.')+'</p>'
 +'<p class="jmom" data-testid="journey-moment">'+esc(momText(i))+'</p>'+(al?'<p class="jald" data-testid="journey-aldous-line"><b>Aldous.</b> '+esc(al)+'</p>':'')+'</div>'}
vJourney=function(){try{bkSync()}catch(e){}var i=where(S.km),cl=0,st=0;LS.forEach(function(s0,l){if(i>=s0&&i<=LE[l])cl=l});STOPS.forEach(function(q,j){if(CUM[j]<=S.km)st++});
 var o=_vJ().replace(/<p class="sub" style="margin-top:18px">The Eastbound Loop\.[^<]*<\/p>/,"").replace(/<div class="globe-wrap">[\s\S]*?<\/p><\/div><\/div>/,'')
  .replace(/<div class="jstats">(?:<div>[\s\S]*?<\/div>){3}<\/div>/,"")
  .replace(/(data-testid="journey-lap-label">)([^<]*)/,function(m,a,t){return a+t+' · '+st+' of '+STOPS.length+' stops'})
  .replace(/<div class="panel"><div class="trk">[\s\S]*?data-a="jumpcur">[^<]*<\/button><\/div><\/div>/,function(){return nextCard(i)+bookCard()+storyArchive()})
  .replace(/<svg viewBox="0 0 320 54" class="sky"[\s\S]*?<\/svg>/,"").replace(/<div class="panel" style="padding:10px 4px 4px"><p class="sub" style="margin:0 14px">Route ahead<\/p>[\s\S]*?<\/svg><\/div>/,"");
 var n=LE[cl]-LS[cl]+1,lo=Math.max(LS[cl],i-2),hi=Math.min(LE[cl],i+5);
 if(!JALL)o=o.replace(/<div id="stop-(\d+)" class="lm/g,function(m,j){j=+j;return(j>=LS[cl]&&j<=LE[cl]&&(j<lo||j>hi))?m+' far':m});
 if(n>hi-lo+1)o=o.replace(new RegExp('(<details class="legd" id="leg-'+cl+'"[\\s\\S]*?)(</details>)'),function(m,a,b){return a+'<button class="jall" data-a="jall" data-testid="journey-show-all-stops">'+(JALL?'Show fewer stops':'Show all '+n+' stops')+'</button>'+b});
 return'<div class="jv">'+o.replace('<details class="legd"','<h2 class="jlh">Route</h2><details class="legd"')+'</div>'};


/* ---- Grouped settings ---- */
var SIC={theme:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 000 16z"/>',motion:'<path d="M4 12h4l2-5 4 10 2-5h4"/>',sound:'<path d="M5 10v4h3l4 4V6L8 10z"/><path d="M16 9a4 4 0 010 6"/>',amb:'<path d="M3 15c3-3 6 3 9 0s6 3 9 0M3 10c3-3 6 3 9 0s6 3 9 0"/>',tasks:'<path d="M9 7h11M9 12h11M9 17h11"/><path d="M4 7l1 1 2-2M4 12l1 1 2-2M4 17l1 1 2-2"/>',setup:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.6 3.6-6 7-6s6.2 2.4 7 6"/>',cust:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',backup:'<path d="M12 4v11M8 11l4 4 4-4"/><path d="M5 19h14"/>',csv:'<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M9 9h6M9 13h6M9 17h3"/>',copy:'<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a1 1 0 011-1h9"/>',use:'<path d="M14 5h5v14h-5"/><path d="M10 8l4 4-4 4M3 12h11"/>',intro:'<path d="M4 6h16v12H4z"/><path d="M10 9l5 3-5 3z"/>',replay:'<path d="M5 12a7 7 0 107-7H8"/><path d="M10 2L7 5l3 3"/>',tour:'<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',reset:'<path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4h4"/>',wipe:'<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>'};
function sico(k){return'<span class="srow-i"><svg class="ni" viewBox="0 0 24 24" aria-hidden="true">'+SIC[k]+'</svg></span>'}
function srow(a,id,k,t,sub,tog,cls){var on=tog===undefined?null:!!tog;return'<button class="srow'+(cls||"")+'" data-a="'+a+'"'+(id?' data-id="'+id+'"':'')+(on===null?'':' role="switch" aria-checked="'+on+'"')+' data-testid="settings-'+a+(id?'-'+id:'')+'">'+sico(k)+'<span class="srow-t"><b>'+t+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span>'+(on===null?'<svg class="ni srow-ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>':'<span class="stog'+(on?' on':'')+'" aria-hidden="true"><i></i></span>')+'</button>'}
function sgrp(t,b,id){return'<section class="sgrp" data-testid="settings-group-'+id+'"><h3 class="sgrp-h">'+t+'</h3><div class="sgrp-b">'+b+'</div></section>'}
vSettings=function(){var th=((S.theme==="auto"?"":S.theme)||"dark"),mo=S.motion||"full";
 return'<small class="eyb ppe">More</small><h1 class="ptitle">Settings</h1>'
 +sgrp("Appearance",'<div class="sseg-w"><p class="sseg-l">Theme</p><div class="sseg" role="group" aria-label="Theme">'+[["dark","Night flight"],["light","Airmail"],["paper","Paper"],["dusk","Dusk"],["system","Device"]].map(function(t){return'<button data-a="theme" data-id="'+t[0]+'" data-testid="theme-'+t[0]+'" aria-pressed="'+(th===t[0])+'"><i class="sw sw-'+t[0]+'"></i>'+t[1]+'</button>'}).join("")+'</div></div><div class="sseg-w"><p class="sseg-l">Motion</p><div class="sseg m3" role="group" aria-label="Motion">'+[["full","Full"],["calm","Calm"],["off","Off"]].map(function(t){return'<button data-a="motion" data-id="'+t[0]+'" data-testid="settings-motion-'+t[0]+'" aria-pressed="'+(mo===t[0])+'">'+t[1]+'</button>'}).join("")+'</div></div>',"appearance")
 +sgrp("Sound",srow("sfxtog","","sound","Sound effects","Stamps, chimes and taps",S.sfx!==false)+srow("ambtog","","amb","Ambient sound","Soft background travel sounds",S.amb===true),"sound")
 +sgrp("Your journey",srow("tweaks","","tasks","Edit tasks","Rename, rewrite or retune minutes")+srow("setup","","setup","Edit setup","Names, pet and touchdown time")+srow("view","customise","cust","Customise","Hobbies and finer details"),"journey")
 +sgrp("Backup & data",srow("backup","","backup","Backup and restore","Do this weekly to keep progress safe")+srow("csv","","csv","Export history","Download as a CSV file")+srow("xfercopy","","copy","Copy transfer code","Move progress to another device")+srow("xferuse","","use","Use transfer code","Paste a code from another device"),"data")
 +sgrp("Help",'<details class="srow sdet"><summary>'+sico("tour")+'<span class="srow-t"><b>How it works</b><small>The rules in one minute</small></span><svg class="ni srow-ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div class="sdet-b"><p>Tasks earn kilometres. Hobbies earn Marks, one per hour. Neither is locked behind the other.</p><p>Rest and hobbies are always open. At touchdown, work and tasks close.</p><p>On low-capacity days, tap <b>5 min</b> on Today for Amber energy and a single next step.</p></div></details>'+srow("introtog","","intro","Intro and landing","Show the passport cover on open",S.intro!==false)+srow("introshow","","replay","Replay intro")+srow("tour","","tour","Replay tour"),"help")
 +sgrp("Danger zone",srow("reset","","reset","Reset today","Clears today's ticks only")+srow("wipe","","wipe","Erase everything","Permanently removes all progress",undefined," danger"),"danger")
 +'<p class="sub sfoot">Everything is stored on this device only. Only the fonts load from Google.</p>'};

/* ---- Streamlined casebook clues ---- */
var _vCB2=vCasebook;
vCasebook=function(){var o=_vCB2();if(cbTab!=="clues")return o;
 o=o.replace(/<div class="goal" style="margin-top:8px"><b>Case strength (\d+)%<\/b>([\s\S]*?)<\/div>/,function(m,v,body){var d=body.match(/Deductions: (\d+) of (\d+)/)||[],ln=(body.match(/<i>([^<]*)<\/i>/)||[])[1];
   return'<div class="cstr" data-testid="clues-case-strength"><div class="cstr-h"><b>Case strength</b><span data-testid="clues-case-strength-value">'+v+'%</span></div><i class="cstr-bar"><i style="width:'+v+'%"></i></i><small>'+(d[1]?d[1]+' of '+d[2]+' deductions made':'')+(ln?' · '+ln:'')+'</small></div>'})
  .replace(/<p class="sub">Pin two notes, then Connect\. Wrong pairs cost nothing\. Ready links: (\d+)\.<\/p>/,'<p class="cb-tip">Pin two notes, then Connect. Wrong pairs are free · <b>$1</b> ready to link</p>')
  .replace(/<p class="sub">Nothing here yet\.<\/p>/,'<div class="cb-empty" data-testid="clues-empty"><svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/></svg><span>No notes here yet. Answer postcard questions and solve puzzles to file clues.</span></div>')
  .replace(/<h2>Locked deductions \((\d+)\)<\/h2>((?:<div class="goal" style="margin-top:6px"><b>[^<]*<\/b>[^<]*<\/div>)*)/,function(m,n,rows){
   return'<details class="cblk" data-testid="clues-locked"><summary><span class="cblk-i">'+lockIc()+'</span><span class="cblk-t"><b>Locked deductions</b><small>'+n+' waiting on more clues</small></span><svg class="ni cblk-ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div class="cblk-b">'+rows.replace(/<div class="goal" style="margin-top:6px"><b>([^<]*)<\/b>([^<]*)<\/div>/g,'<div class="cblk-r"><b>$1</b><small>$2</small></div>')+'</div></details>'});
 return'<div class="cbv clues">'+o+'</div>'};

/* ---- Leg Books ---- */
var BOOKS0=BOOKS.slice();
function fitBooks(){var n=STOPS.length;if(fitBooks.n===n)return;fitBooks.n=n;if(n===222){BOOKS=BOOKS0.slice();return}
 var tot=CUM[n-1]+(STOPS[n-1].d||0),k=Math.max(1,Math.min(BOOKS0.length,Math.round(tot/9800))),per=tot/k,out=[],a=0,j;
 for(var q=0;q<k;q++){var lim=(q+1)*per;for(j=a;j<n-1&&CUM[j+1]<lim;j++);if(q===k-1)j=n-1;if(j<a)j=a;out.push({a:a,b:j,t:BOOKS0[q].t,e:BOOKS0[q].e});a=j+1;if(a>n-1)break}
 out[out.length-1].b=n-1;BOOKS=out}
function bookOf(i){fitBooks();for(var k=0;k<BOOKS.length;k++)if(i>=BOOKS[k].a&&i<=BOOKS[k].b)return k;return BOOKS.length-1}
function lapN(){return LAP?Math.floor(S.km/LAP)+1:1}
function xpTot(){var x=0;HOB.forEach(function(h){x+=S.xp[h.id]||0});return x}
function bkSnap(part){return{t:Date.now(),km:S.km,xp:xpTot(),pz:Object.keys(S.pz||{}).length,d:today(),part:!!part}}
function bkSync(){S.bk=S.bk||{};S.bk.done=S.bk.done||{};var i=where(S.km),k=bookOf(i),key=lapN()+":"+k;
 if(!S.bk.cur){S.bk.cur=key;S.bk.snap=bkSnap(i>BOOKS[k].a||S.km>0);try{save()}catch(e){}return}
 if(S.bk.cur===key)return;
 var p=S.bk.cur.split(":"),pl=+p[0],pk=+p[1],nl=lapN();
 if(nl>pl||(nl===pl&&k>pk)){var sn=S.bk.snap||bkSnap(true),cu=bkSnap(),a=BOOKS[pk]||BOOKS[BOOKS.length-1],cs={},act=0,j;for(j=a.a;j<=a.b;j++)cs[STOPS[j].c]=1;
  Object.keys(S.hist||{}).forEach(function(d){var h=S.hist[d];if(d>=sn.d&&h&&h.km>0)act++});
  S.bk.done[S.bk.cur]={k:pk,t0:sn.t,t1:cu.t,km:Math.round(cu.km-sn.km),stops:a.b-a.a+1,cn:Object.keys(cs).length,hh:Math.round((cu.xp-sn.xp)/6)/10,pz:Math.max(0,cu.pz-sn.pz),act:act,part:!!sn.part};
  S.bk.fresh=S.bk.cur}
 S.bk.cur=key;S.bk.snap=bkSnap(false);try{save()}catch(e){}}
function bkStats(r){var days=Math.max(1,Math.round((r.t1-r.t0)/864e5));
 return'<div class="bkr-g">'+[[days,days===1?"day":"days"],[nf(r.km),"km"],[r.stops,"stops"],[r.cn,"countries"],[r.hh,"hobby hours"],[r.pz,"puzzles"]].map(function(x){return'<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>'}).join("")+'</div>'+(r.part?'<small class="bkr-n">Counted from when books were added, so some early days are missing.</small>':'')}

/* ---- Story every stop ---- */
function momRaw(i){var n=STOPS[i].n;if(STOPS.length===222)return MOMENTS[i]||"";if(i>0&&i===STOPS.length-1&&MOMENTS[221].indexOf(n)===0)return MOMENTS[221];for(var k=0;k<MOMENTS.length;k++)if(MOMENTS[k].indexOf(n)===0)return MOMENTS[k];return""}
function momText(i){var m=momRaw(i),n=STOPS[i].n;if(m.indexOf(n)!==0)return"";m=m.slice(n.length);return m.replace(/^\.\s*/,"").trim()}
function momKey(i){return lapN()+":"+i}

/* ---- Kinder rewards ---- */
function isPeople(r){return/georgie|together|date|outing|spa|getaway|partner|family|friend/i.test(String(r[2]))}
function kindFix(){if(S.kindv)return;S.kindv=1;S.celebs=S.celebs||{};RW.forEach(function(r){if(isPeople(r)&&S.claimed[r[0]]){S.spent=Math.max(0,(S.spent||0)-r[0]);if(!S.celebs[r[0]])S.celebs[r[0]]=today()}});try{save()}catch(e){}}
function celReady(){S.celebs=S.celebs||{};S.celSeen=S.celSeen||{};return RW.filter(function(r){return isPeople(r)&&(S.mks||0)>=r[0]&&!S.celebs[r[0]]&&!S.celSeen[r[0]]})[0]}
var _vHobK=vHobbies;
vHobbies=function(){kindFix();if(hbTab!=="treats")return _vHobK();var o=_vHobK();
 RW.filter(isPeople).forEach(function(r){var nm=String(r[2]).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");o=o.replace(new RegExp('<div class="card" style="--c:var\\(--gem\\)"><span class="em">[^<]*</span><span><b>'+nm+'</b>[\\s\\S]*?</span></div>'),"")});
 return o.replace("<h2>Treat shop</h2>",celList()+"<h2>Treat shop</h2>").replace("Treats cost Marks. Claiming spends them, so choose well.","Treats for you and your hobbies cost Marks. Claiming spends them.")};

/* ---- Today: moments, celebrations and book recaps ---- */
var _ndK=notesDrawer;
notesDrawer=function(){var i=where(S.km),k=momKey(i),bk=bookOf(i),add="",al=aldLine(i);S.momSeen=S.momSeen||{};S.thSeen=S.thSeen||{};
 if(momText(i)&&!S.momSeen[k])add+='<div class="vgoal mom" style="--c:var(--orange)"><b>At '+esc(STOPS[i].n)+'</b>'+esc(momText(i))+(al?'<span class="ald"><b>Aldous.</b> '+esc(al)+'</span>':'')+'<button class="btn" style="width:100%;min-height:40px;margin-top:8px" data-a="momok" data-id="'+k+'" data-testid="today-moment-keep">Keep it</button></div>';
 [0,1].forEach(function(d){var key=lapN()+":"+bk+":"+d;if(BTH[bk]&&i>=thTrig(bk,d)&&!S.thSeen[key])add+='<div class="vgoal th-n" style="--c:#b9a6ff"><b>The plot thickens · Book '+(bk+1)+'</b>'+esc(BTH[bk].d[d])+'<button class="btn" style="width:100%;min-height:40px;margin-top:8px" data-a="thok" data-id="'+key+'" data-testid="today-thread-keep">File it</button></div>'});
 var pc=paceCards(i,bk);add=pc.h+add;add+=intCard(bk,pc.fresh||/class="vgoal (mom|th-n)"/.test(add));
 var c=celReady();if(c)add+='<div class="vgoal cel-n" style="--c:var(--gold)"><b>Time to celebrate</b>You have passed '+c[0]+' Marks of hobby time. A lovely excuse for: '+esc(String(c[2]).replace(/<[^>]*>/g,""))+'. Nothing is spent.<div class="row" style="margin-top:8px"><button class="btn" data-a="celebdone" data-id="'+c[0]+'" data-testid="today-celebrate-done">We celebrated</button><button class="btn" data-a="celsnooze" data-id="'+c[0]+'" data-testid="today-celebrate-later">Later</button></div></div>';
 var o=_ndK();if(S.simple)o=o.replace(/<div class="sty-x"><span><b>New in the casebook\.<\/b>[\s\S]*?<\/button><\/div>/,"");
 if(!add)return o;var na=(add.match(/class="vgoal/g)||[]).length;if(!o)return _ndWrap(add,na);
 return o.replace('<div class="tnotes-b">','<div class="tnotes-b">'+add).replace(/(data-testid="today-notes-count">)(\d+)/,function(m,a,n){return a+(+n+na)})};
function _ndWrap(inner,n){return'<div class="tnotes'+(TNOPEN?" open":"")+'" data-testid="today-notes"><button class="tnotes-h" data-a="tnotes" aria-expanded="'+TNOPEN+'" data-testid="today-notes-toggle"><span class="tnotes-i"><svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M4 7l8 6 8-6"/></svg><i data-testid="today-notes-count">'+n+'</i></span><span class="tnotes-t"><b>Letters & notes</b><small>From the road</small></span><svg class="ni tnotes-ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>'+(TNOPEN?'<div class="tnotes-b">'+inner+'</div>':'')+'</div>'}
var _vTK=vToday;
vToday=function(){try{bkSync();kindFix();trackVisit()}catch(e){}var o=_vTK(),f=S.bk&&S.bk.fresh&&S.bk.done&&S.bk.done[S.bk.fresh];
 if(f&&!S.fiveMin){var rc=bkRecap(S.bk.fresh,f,true),ix=o.indexOf('<div class="eh">');o=ix<0?rc+o:o.slice(0,ix)+rc+o.slice(ix)}return o};

/* ---- Simple mode ---- */
var _rdS=render;
render=function(){var on=!!S.simple;document.documentElement.toggleAttribute("data-simple",on);if(on&&V==="casebook")V="today";if(on&&(ppTab==="visas"||ppTab==="badges"))ppTab="stamps";_rdS();
 if(on){try{var r=$("rkl"),l=$("lvl"),nm=(S.cfg&&S.cfg.name||"").trim();if(r)r.textContent=nm||"Traveller";if(l)l.textContent="Near "+STOPS[where(S.km)].n}catch(e){}}};
var _vSetK=vSettings;
vSettings=function(){return _vSetK().replace('<section class="sgrp" data-testid="settings-group-appearance">',sgrp("Focus",srow("simpletog","","tasks","Simple mode","Just km, Marks and tasks. Hides Clues, Casebook and extra ranks",!!S.simple),"focus")+'<section class="sgrp" data-testid="settings-group-appearance">')};

/* ---- Covers, threads and recaps ---- */
function thTrig(k,j){var b=BOOKS[k],t=b.a+Math.round((b.b-b.a)*[0.4,0.75][j]),s=BTH[k].d[j],m=0,i,n;for(i=b.a;i<=b.b;i++){n=STOPS[i]&&STOPS[i].n;if(n&&s.indexOf(n)>-1)m=i}return Math.min(b.b,Math.max(t,m))}
function thHtml(k,i,full){var t=BTH[k];if(!t)return"";var ds=t.d.map(function(x,j){return i>=thTrig(k,j)||full?'<li data-testid="book-thread-dev-'+k+'-'+j+'">'+esc(x)+'</li>':'<li class="lk">'+lockIc()+'Unseals at '+esc(STOPS[thTrig(k,j)].n)+'</li>'}).join("");
 return'<div class="bth" data-testid="book-thread-'+k+'"><small class="eyb">This book\'s question</small><b>'+esc(t.q)+'</b><ul>'+ds+'</ul></div>'}
function bkRecap(key,r,fresh){if(!r||!BOOKS[r.k])return"";var b=BOOKS[r.k],nx=BOOKS[r.k+1],t=BTH[r.k],an=fresh&&!FINDONE[key]&&S.motion!=="off";
 return'<div class="bkr'+(fresh?" fresh":"")+(an?" anim":"")+'" data-testid="book-recap-'+r.k+'" data-key="'+esc(key)+'"><div class="bkr-cv">'+coverSvg(r.k,true)+(an?'<i class="bkr-lid" aria-hidden="true" style="--ca:'+BCOV[r.k][2]+';--c0:'+BCOV[r.k][0]+'"><b>'+esc(b.t)+'</b></i>':'')+'</div><small class="eyb">Book '+(r.k+1)+' of '+BOOKS.length+' · complete</small><h3 class="bkr-t">'+esc(b.t)+'</h3><p class="bkr-e"'+(an?' data-type="1"':'')+' data-testid="book-recap-ending">'+esc(b.e)+'</p>'
 +(t?'<div class="bkr-a" data-testid="book-recap-answer-'+r.k+'"><small>The question</small><b>'+esc(t.q)+'</b><p>'+esc(t.a)+'</p></div>':'')+bkStats(r)
 +(fresh?'<button class="btn bkr-b" data-a="bkok" data-testid="book-recap-close">'+(nx?'Open Book '+(r.k+2)+': '+esc(nx.t):'Close the book')+'</button>':'')+'</div>'}
function bookCard(){var i=where(S.km),k=bookOf(i),b=BOOKS[k],km=LAP?S.km%LAP:S.km,s0=CUM[b.a],s1=b.b+1<STOPS.length?CUM[b.b+1]:CUM[b.b],len=Math.max(1,s1-s0),pr=Math.max(0,Math.min(1,(km-s0)/len)),left=Math.max(0,s1-km);
 var sn=(S.bk&&S.bk.snap)||{t:Date.now(),km:S.km},dd=(Date.now()-sn.t)/864e5,pace=dd>=3&&S.km>sn.km?(S.km-sn.km)/dd:180,wk=Math.max(1,Math.round(left/pace/7)),un=[0,1].filter(function(d){return i>=thTrig(k,d)}).length;
 return'<div class="bkc" data-testid="journey-book-card"><div class="bkc-h"><div class="bkc-cv">'+coverSvg(k,false)+'</div><div class="bkc-in"><small class="eyb">Book '+(k+1)+' of '+BOOKS.length+'</small><b class="bkc-t" data-testid="journey-book-title">'+esc(b.t)+'</b><i class="bkc-bar"><i style="width:'+(pr*100).toFixed(1)+'%"></i></i><small class="bkc-m" data-testid="journey-book-left">'+nf(left)+' km left · about '+wk+' week'+(wk===1?'':'s')+'</small></div></div>'
 +'<details class="bkc-q"><summary data-testid="journey-book-question-toggle"><span>This book\'s question</span><small>'+un+' of 2 clues unsealed</small></summary>'+thHtml(k,i,false)+'</details></div>'}

/* ---- Moment archive ---- */
var SARALL=false;
function storyArchive(){var i=where(S.km),o="",lb=-1,n=0,j,more=0,kmin=bookOf(i)-1,done=S.bk&&S.bk.done?Object.keys(S.bk.done).map(function(x){return[x,S.bk.done[x]]}).filter(function(d){return d[1]&&BOOKS[d[1].k]}).sort(function(a,c){return c[1].t1-a[1].t1}):[];
 for(j=i;j>=0;j--){var k=bookOf(j);if(!SARALL&&k<kmin){more=j+1;break}if(k!==lb){if(lb>=0)o+='</div>';o+='<div class="sar-b"><small class="eyb sar-h">Book '+(k+1)+' · '+esc(BOOKS[k].t)+'</small>';lb=k}
  var q=STOPS[j],bt=(vBeat(j)||[0,""])[1],al=aldLine(j);
  if(apOn()&&APC[k]&&apTrig(k)===j)o+='<div class="sar-t apc"><small>A postcard, grey ink</small>'+esc(APC[k])+'</div>';
  for(var d=1;d>=0;d--)if(BTH[k]&&thTrig(k,d)===j)o+='<div class="sar-t"><small>The plot thickens</small>'+esc(BTH[k].d[d])+'</div>';
  o+='<div class="sar-i'+(j===i?" cur":"")+'" data-testid="story-archive-'+j+'"><b>'+flag(q.c)+' '+esc(q.n)+'</b><p>'+esc(momText(j))+'</p>'+(al?'<p class="sar-x"><b>Aldous.</b> '+esc(al)+'</p>':'')+(bt?'<p class="sar-x">'+esc(bt)+'</p>':'')+'</div>';n++}
 if(lb>=0)o+='</div>';
 var fb=done.length?'<div class="sar-f"><small class="eyb">Finished books</small>'+done.map(function(d){return'<details class="sar-fb"><summary data-testid="journey-finished-book-'+d[1].k+'">Book '+(d[1].k+1)+' · '+esc(BOOKS[d[1].k].t)+'</summary>'+bkRecap(d[0],d[1],false)+'</details>'}).join("")+'</div>':'';
 return'<details class="sar" data-testid="journey-story-archive"><summary><span class="sar-ic"><svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h10a4 4 0 014 4v12H9a4 4 0 01-4-4z"/><path d="M9 8h6M9 12h6"/></svg></span><span class="sar-tt"><b>Story so far</b><small data-testid="journey-story-count">'+n+' moment'+(n===1?'':'s')+(done.length?' · '+done.length+' finished book'+(done.length===1?'':'s'):'')+'</small></span><svg class="ni sar-ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>'+fb+'<div class="sar-l">'+o+'</div>'+(more?'<button class="jall" data-a="sarall" data-testid="journey-story-earlier">Show earlier books ('+more+' more moments)</button>':(SARALL&&kmin>0?'<button class="jall" data-a="sarall" data-testid="journey-story-earlier">Show only the last two books</button>':''))+'</details>'}

/* ---- Celebration memories ---- */
var CELED=null,CELIMG={};
function celList(){S.celebs=S.celebs||{};S.celMem=S.celMem||{};var P=RW.filter(isPeople);if(!P.length)return"";
 return'<div class="cel-hr"><h2 class="cel-h">Celebrations</h2>'+(memList().length?'<button class="tpill" data-a="scrapbook" data-testid="celebrations-scrapbook-open">Scrapbook · '+memList().length+'</button>':'')+'</div><p class="sub">Moments to share, not things to buy. They unlock as your total Marks earned grows, and never cost a single Mark. Add a photo and a line to keep the memory.</p><div class="cel-l" data-testid="celebrations-list">'+P.map(function(r){var c=r[0],on=(S.mks||0)>=c,dn=S.celebs[c],m=S.celMem[c],ed=CELED===String(c),nm=esc(String(r[2]).replace(/<[^>]*>/g,""));
  var h='<div class="cel'+(on?" on":"")+(dn?" dn":"")+'" data-testid="celebration-'+c+'"><span class="cel-e">'+r[1]+'</span><span class="cel-t"><b>'+nm+'</b><small>'+(dn?'Celebrated '+esc(dn):on?'Unlocked at '+c+' Marks earned':'Unlocks at '+c+' Marks earned · '+(c-(S.mks||0))+' to go')+'</small></span>'
   +(dn?(ed?'':'<button class="tpill" data-a="celedit" data-id="'+c+'" data-testid="celebration-memory-'+c+'">'+(m?'Edit':'Add memory')+'</button>'):on?'<button class="tpill cr" data-a="celebdone" data-id="'+c+'" data-testid="celebration-done-'+c+'">We celebrated</button>':'<span class="cel-lk">'+lockIc()+'</span>')+'</div>';
  if(dn&&m&&!ed)h+='<figure class="celm" data-testid="celebration-memory-view-'+c+'">'+(m.img?'<img src="'+m.img+'" alt="'+nm+'">':'')+(m.line?'<figcaption>'+esc(m.line)+'</figcaption>':'')+'</figure>';
  if(dn&&ed){var im=CELIMG[c]||(m&&m.img)||"";h+='<div class="celed" data-testid="celebration-editor-'+c+'"><label class="celed-ph">'+(im?'<img src="'+im+'" alt="">':'<span><svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l2-2h6l2 2h3v12H4z"/><circle cx="12" cy="13" r="3.5"/></svg>Add a photo</span>')+'<input type="file" accept="image/*" data-celimg="'+c+'" data-testid="celebration-photo-input-'+c+'"></label><input class="inp" id="celline-'+c+'" maxlength="90" placeholder="One line to remember it by" value="'+esc((m&&m.line)||"")+'" data-testid="celebration-line-input-'+c+'"><div class="row"><button class="btn" data-a="celsave" data-id="'+c+'" data-testid="celebration-save-'+c+'">Save memory</button><button class="btn" data-a="celcancel" data-id="'+c+'">Cancel</button>'+(m?'<button class="btn danger" data-a="celdel" data-id="'+c+'">Remove</button>':'')+'</div></div>'}
  return h}).join("")+'</div>'}
var CELPEND={};
function celFail(c){delete CELPEND[c];say("That photo could not be read. Try a JPEG or PNG image.")}
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.dataset||!t.dataset.celimg||!t.files||!t.files[0])return;var c=t.dataset.celimg,f=t.files[0],rd=new FileReader();CELPEND[c]=1;rd.onerror=function(){celFail(c)};
 rd.onload=function(){var im=new Image();im.onload=function(){var mx=560,sc=Math.min(1,mx/Math.max(im.width,im.height)),cv=document.createElement("canvas");cv.width=Math.round(im.width*sc);cv.height=Math.round(im.height*sc);cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);
  var ln=$("celline-"+c),lv=ln?ln.value:"";CELIMG[c]=cv.toDataURL("image/jpeg",0.72);delete CELPEND[c];render();var l2=$("celline-"+c);if(l2)l2.value=lv};im.onerror=function(){celFail(c)};im.src=rd.result};rd.readAsDataURL(f)});

/* ---- Book finale animation ---- */
var FINDONE={};
var FINOB=null;
function finOverlay(){return document.querySelector('.intro[role=dialog],dialog[open]')}
function finAnim(){var el=document.querySelector('.bkr.fresh.anim .bkr-e[data-type]');if(!el||el.dataset.go)return;
 if(finOverlay()){if(!FINOB){FINOB=new MutationObserver(function(){if(!finOverlay()){FINOB.disconnect();FINOB=null;finAnim()}});FINOB.observe(document.body,{childList:true})}return}
 var card=el.closest(".bkr"),key=card&&card.dataset.key;el.dataset.go="1";if(key)FINDONE[key]=1;card.classList.add("go");
 if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches){el.classList.add("typed");return}
 var full=el.textContent,n=0;el.textContent="";el.classList.add("typed","typing");setTimeout(function step(){if(!el.isConnected)return;n+=2;el.textContent=full.slice(0,n);if(n<full.length)setTimeout(step,22);else el.classList.remove("typing")},1000)}
var _rdF=render;render=function(){_rdF();try{finAnim()}catch(e){}};

/* ---- Memory scrapbook ---- */
function memList(){S.celMem=S.celMem||{};return RW.filter(isPeople).filter(function(r){var m=S.celMem[r[0]];return m&&(m.img||m.line)}).map(function(r){return{r:r,m:S.celMem[r[0]],nm:String(r[2]).replace(/<[^>]*>/g,"")}})}
function scrapHtml(){var M=memList();return'<div class="scrap" data-testid="scrapbook"><small class="eyb">Shared memories</small><h3 class="scrap-t">Our scrapbook</h3><div class="scrap-g">'+M.map(function(x,n){return'<figure class="scrap-i" style="--rot:'+((n*7)%9-4)+'deg">'+(x.m.img?'<img src="'+x.m.img+'" alt="'+esc(x.nm)+'">':'<span class="scrap-e">'+x.r[1]+'</span>')+'<figcaption><b>'+esc(x.nm)+'</b>'+(x.m.line?esc(x.m.line):'')+'</figcaption></figure>'}).join("")+'</div><div class="row" style="margin-top:14px"><button class="btn" data-a="scrapshare" data-testid="scrapbook-share">Make one shareable card</button><button class="btn" data-a="cancel" data-testid="scrapbook-close">Close</button></div></div>'}
function scrapCard(cb){var M=memList().slice(0,6),W=1080,H=1350,cv=document.createElement("canvas");cv.width=W;cv.height=H;var x=cv.getContext("2d");
 x.fillStyle="#0b1728";x.fillRect(0,0,W,H);x.fillStyle="#f2703f";x.font="700 26px sans-serif";x.fillText("GLOBETROTTER PASSPORT · SCRAPBOOK",70,96);x.fillStyle="#f3ede2";x.font="600 64px Georgia,serif";x.fillText("Our celebrations",70,176);
 var cols=2,cw=440,ch=470,gx=70,gy=240,left=M.length;if(!left){cb(cv.toDataURL("image/png"));return}
 M.forEach(function(it,n){var cx=gx+(n%cols)*(cw+60),cy=gy+Math.floor(n/cols)*(ch-110);
  function txt(){x.fillStyle="#f3ede2";x.font="600 30px Georgia,serif";x.fillText(it.nm.slice(0,26),cx,cy+300);x.fillStyle="#b8c2d0";x.font="italic 24px Georgia,serif";x.fillText((it.m.line||"").slice(0,34),cx,cy+336);if(--left===0)cb(cv.toDataURL("image/jpeg",0.86))}
  if(!it.m.img){x.fillStyle="#12233a";x.fillRect(cx,cy,cw,260);txt();return}
  var im=new Image();im.onload=function(){var r=Math.max(cw/im.width,260/im.height),w=im.width*r,h=im.height*r;x.save();x.beginPath();x.rect(cx,cy,cw,260);x.clip();x.drawImage(im,cx+(cw-w)/2,cy+(260-h)/2,w,h);x.restore();txt()};im.onerror=txt;im.src=it.m.img})}
var SCRAPURL="";
function scrapOpen(el){openModal(scrapHtml(),el)}
function scrapShare(el){scrapCard(function(u){SCRAPURL=u;openModal('<div class="scrap"><h3 class="scrap-t">Ready to share</h3><img src="'+u+'" alt="Scrapbook card" class="scrap-card" data-testid="scrapbook-card-image"><div class="row" style="margin-top:12px"><a class="btn" href="'+u+'" download="our-celebrations.jpg" data-testid="scrapbook-download">Save image</a>'+(navigator.share?'<button class="btn" data-a="scrapsend" data-testid="scrapbook-send">Share</button>':'')+'<button class="btn" data-a="cancel" data-testid="scrapbook-card-close">Close</button></div></div>',el)})}
function scrapSend(){try{fetch(SCRAPURL).then(function(r){return r.blob()}).then(function(b){var f=new File([b],"our-celebrations.jpg",{type:b.type});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:"Our celebrations"}).catch(function(){});else navigator.share({title:"Our celebrations"}).catch(function(){})})}catch(e){}}

function celSave(id,tries){if(CELPEND[id]&&(tries||0)<40){setTimeout(function(){celSave(id,(tries||0)+1)},150);return}S.celMem=S.celMem||{};var cm=S.celMem[id],cl=$("celline-"+id);S.celMem[id]={img:CELIMG[id]||(cm&&cm.img)||"",line:cl?cl.value.trim().slice(0,90):"",d:today()};save();
 var ok=false;try{ok=localStorage.getItem(KEY)===JSON.stringify(S)}catch(e){}
 if(!ok){if(cm)S.celMem[id]=cm;else delete S.celMem[id];save();say("Could not save that memory on this device. Try a smaller photo, or back up and free some space.");render();return}
 say("Memory saved.");CELED=null;delete CELIMG[id];render()}

function idbClear(){try{var rq=indexedDB.open("gp");rq.onsuccess=function(){var db=rq.result,names=[].slice.call(db.objectStoreNames);if(!names.length){db.close();return}var tx=db.transaction(names,"readwrite");names.forEach(function(n){tx.objectStore(n).clear()});tx.oncomplete=function(){db.close()};tx.onerror=function(){db.close()}}}catch(e){}}

/* ---- Pacing & continuity: Aldous postcards, weekly interludes, "previously" recap ---- */
function apTrig(k){var b=BOOKS[k];return b.a+Math.round((b.b-b.a)*0.6)}
function apOn(){return STOPS.length===222}
function dayN(k){var p=String(k).split("-");return Date.UTC(+p[0],p[1]-1,+p[2])/864e5}
function paceCards(i,bk){var add="",td=today(),fresh=false;S.apSeen=S.apSeen||{};S.intUsed=S.intUsed||{};S.prevDone=S.prevDone||{};
 if(apOn()&&APC[bk]&&i>=apTrig(bk)){var ak=lapN()+":"+bk;if(!S.apSeen[ak]){fresh=true;add+='<div class="vgoal apc" style="--c:#9aa6b8" data-testid="today-aldous-postcard"><b>A postcard, grey ink</b><span class="apc-t">'+esc(APC[bk])+'</span><button class="btn" style="width:100%;min-height:40px;margin-top:8px" data-a="apok" data-id="'+ak+'" data-testid="today-aldous-postcard-keep">Keep it</button></div>'}}
 if(S.prevShow===td&&!S.prevDone[td]&&BTH[bk]){var dv=[1,0].filter(function(d){return i>=thTrig(bk,d)})[0],last="";for(var j=i;j>=0&&!last;j--)last=momText(j)?STOPS[j].n+": "+momText(j):"";
  add+='<div class="vgoal prev" style="--c:var(--gold)" data-testid="today-previously"><b>Previously, in Book '+(bk+1)+'</b><span>'+esc(BTH[bk].q)+'</span>'+(dv!==undefined?'<span class="prev-d">'+esc(BTH[bk].d[dv])+'</span>':'')+(last?'<span class="prev-d">'+esc(last)+'</span>':'')+'<button class="btn" style="width:100%;min-height:40px;margin-top:8px" data-a="prevok" data-id="'+td+'" data-testid="today-previously-ok">Carry on</button></div>'}
 return{h:add,fresh:fresh}}
function intCard(bk,anyFresh){var td=today(),used=S.intUsed[lapN()+":"+bk]||0;
 if(anyFresh||!S.storyDay){S.storyDay=S.storyDay&&!anyFresh?S.storyDay:td;return""}
 if(S.intOn&&S.intOn.k===bk&&S.intOn.l===lapN())return intHtml(bk,S.intOn.n);
 if(dayN(td)-dayN(S.storyDay)>=5&&INTL[bk]&&used<INTL[bk].length){S.intOn={k:bk,n:used,l:lapN()};return intHtml(bk,used)}return""}
function intHtml(bk,n){return'<div class="vgoal int" style="--c:#7fd3c4" data-testid="today-interlude"><b>Meanwhile, on the road</b>'+esc(INTL[bk][n])+'<button class="btn" style="width:100%;min-height:40px;margin-top:8px" data-a="intok" data-testid="today-interlude-keep">Keep it</button></div>'}
function trackVisit(){var td=today();if(S.lastDay&&S.lastDay!==td&&dayN(td)-dayN(S.lastDay)>=4)S.prevShow=td;S.lastDay=td}

/* ---- First-run tour with mini screenshots of the new app ---- */
TX=[["Your days walk you round the world","Every task you finish moves you along a 140,000 km loop of 222 real cities. No race, no deadline.","map"],
 ["Start with your energy","Pick Green, Amber or Red each day. The list shrinks to fit. Red days are valid days.","tiers"],
 ["One next step","Today shows a single Up next card. Tap Done and watch the kilometres land.","next"],
 ["A story at every stop","Each city has its own moment. Letters, plot twists and postcards wait in Letters & notes.","notes"],
 ["Hobbies earn Marks","Log time with +15m, +30m or the timer. Every hour earns a Mark for treats. Celebrations with people never cost a Mark.","hobby"],
 ["Fourteen books","The loop is told in books of about six to eight weeks, each with its own question, ending and recap.","book"],
 ["Gentle by design","Try 5 min mode on hard days, Calm options for less noise, or Simple mode for just km, Marks and tasks.","calm"]];
function tourShot(k){var S2={
 map:'<div class="tmk-map"><svg viewBox="0 0 200 90" aria-hidden="true"><ellipse cx="100" cy="45" rx="96" ry="42" class="tm-oc"/><path d="M30 40q20-14 40-4t40-6 40 8 30-4" class="tm-l"/><path d="M40 52q30-20 60-10t60-6" class="tm-r"/><circle cx="72" cy="45" r="4" class="tm-p"/></svg><span>Near London · 535 km to Edinburgh</span></div>',
 tiers:'<div class="tmk-tiers"><i class="g">Green<small>Full day</small></i><i class="a on">Amber<small>Some energy</small></i><i class="r">Red<small>Minimums</small></i></div>',
 next:'<div class="tmk-next"><small>UP NEXT</small><b>Morning departure</b><span>About 10 min · +15 km</span><i>Done</i></div>',
 notes:'<div class="tmk-notes"><div><i>3</i><b>Letters &amp; notes</b></div><p><b>At Edinburgh</b>Fog sits on the castle like a lid…</p></div>',
 hobby:'<div class="tmk-hob"><div><i>&#127929;</i><b>Music</b><small>Not started</small></div><p><em>+ 15m</em><em>+ 30m</em><em>+ 60m</em><em class="c">Timer</em></p></div>',
 book:'<div class="tmk-book">'+coverSvg(0,false)+'<span><small>BOOK 1 OF 14</small><b>The Envelope</b><i><i style="width:35%"></i></i></span></div>',
 calm:'<div class="tmk-calm"><em>5 min</em><em>Calm options</em><em>Simple mode</em><em>Family weekend</em></div>'};return'<div class="tmk" aria-hidden="true">'+(S2[k]||"")+'</div>'}
tourHtml=function(st){var n=TX.length;return'<div class="pg tour2" data-testid="tour-step-'+(st+1)+'"><small>Step '+(st+1)+' of '+n+'</small><div class="mini" style="--c:var(--orange);margin:6px 0 12px"><i style="width:'+Math.round((st+1)/n*100)+'%"></i></div>'+tourShot(TX[st][2])+'<h3>'+esc(TX[st][0])+'</h3><p>'+esc(TX[st][1])+'</p><button class="btn" style="min-height:46px" data-i="next" data-testid="tour-next">'+(st<n-1?"Next":"Start walking")+'</button>'+(st?'<button class="link" data-i="back" data-testid="tour-back">Back</button>':'')+'<button class="link" data-i="skip" data-testid="tour-skip">Skip</button></div>'};


function openCaseLetter(idx){
 var i0=idx!=null?+idx:where(S.km),l=Math.min(legOf(i0),LEGS.length-1),q=STOPS[i0];
 if(!q)return;
 var vb=vBeat(i0),fullText=vb?vb[1]:"";
 var w=vb?vb[0]:0;
 if(!fullText){try{var st=story(i0);if(st){fullText=st.text;if(st.w!=null)w=st.w}}catch(e){}}
 var who=(typeof CH!=="undefined"&&CH[w])||["Tomas Hale","Courier"];
 var thrName="";
 try{var st2=story(i0);if(st2&&typeof THR!=="undefined"&&THR[st2.thr])thrName=THR[st2.thr][0]}catch(e){}
 var html='<div class="case-letter-dlg" style="display:grid;gap:14px;text-align:left">'
  +'<div style="display:flex;align-items:center;gap:12px;border-bottom:1px solid var(--line);padding-bottom:12px">'
   +face(w)
   +'<div><b style="font-size:16px;color:var(--ink);display:block">'+esc(who[0])+'</b>'
   +'<small style="color:var(--mute);font-size:13px">'+esc(who[1])+' · '+flag(q.c)+' '+esc(q.n)+'</small></div>'
  +'</div>'
  +'<div style="background:rgba(255,255,255,0.03);border:1px solid var(--line);border-radius:16px;padding:16px 18px">'
   +'<small class="eyb ppe" style="margin-bottom:8px;display:block">Current Chapter · '+(l+1)+(thrName?' · Thread: '+esc(thrName):'')+'</small>'
   +'<div style="font-size:16px;line-height:1.65;color:var(--ink);margin:8px 0">'
    +'<p style="margin:0;white-space:pre-wrap">'+esc(fullText)+'</p>'
   +'</div>'
   +(typeof MON!=="undefined"&&MON[q.c]?'<div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--line);font-size:13px;color:var(--mute)"><b style="color:var(--ink)">Landmark: '+esc(MON[q.c][0])+'.</b> '+esc(MON[q.c][1])+'</div>':'')
   +(typeof SIG!=="undefined"&&SIG[i0%SIG.length]?'<div style="margin-top:8px;font-size:13px;color:var(--mute)"><b style="color:var(--ink)">Signal note.</b> '+esc(SIG[i0%SIG.length])+'</div>':'')
  +'</div>'
  +'<button class="btn cta" data-a="cancel" style="width:100%;min-height:44px;font-weight:600">Close letter</button>'
 +'</div>';
 openModal(html);
}
