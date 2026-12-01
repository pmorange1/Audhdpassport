/* ---- Streamlined Passport, Hobbies and Casebook views (restyle) ---- */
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
 var h='<h1 class="ptitle hb-t">Hobby hub</h1><p class="sub hb-s">Every 60 minutes earns a Stamp. Time also moves you round the world.</p>';
 h+='<div class="hbbal" data-testid="hobby-balance-card"><span class="hb-gem" data-n="'+b+'" data-testid="hobby-balance">'+b+'</span><div><b>'+b+' Mark'+(b===1?"":"s")+' to spend</b><small>'+hm(tot)+' logged in total'+(nx?' · '+(b>=nx[0]?'a treat is ready':(nx[0]-b)+' to the next treat'):'')+'</small><div class="hb-bar"><i style="width:'+(nx?Math.min(100,b/nx[0]*100):100)+'%"></i></div></div><button class="hb-shop" data-a="hb" data-id="treats" data-testid="hobby-treat-shop">Treats</button></div>';
 h+='<div class="hbl">'+HOB.map(function(a){var x=S.xp[a.id]||0,hrs=x/60,dn=a.obj?a.obj.filter(function(o){return hrs>=o.h}).length:0,tt=a.obj?a.obj.length:0,cur=objCurrent(a),op=HBX===a.id,run=S.timer&&S.timer.id===a.id;
  var st=(x?hm(x).replace(/^0h /,""):"Not started")+(cur&&!cur.done?' · '+Math.max(0,Math.ceil((cur.task.h-hrs)*60))+'m to step '+cur.step:'');
  var det='';if(op){var keep=hbId;hbId=a.id;var o=_vHob(),i=o.indexOf('<div class="panel"');o=i<0?'':o.slice(i);var ai=o.indexOf('<div class="acts2">');if(ai>=0){var ae=o.indexOf('</div>',ai);o=o.slice(0,ai)+o.slice(ae+6)}det=o?'<div class="hb-det" data-testid="hobby-details-'+a.id+'">'+o+'</div>':'';hbId=keep}
  return'<div class="hbc'+(op?" open":"")+'" style="--c:'+a.c+'" data-testid="hobby-card-'+a.id+'"><button class="hbc-h" data-a="hbopen" data-id="'+a.id+'" aria-expanded="'+op+'" data-testid="hobby-open-'+a.id+'"><span class="hbc-e">'+a.e+'</span><span class="hbc-n"><b>'+esc(a.n)+'</b><small>'+st+'</small><i class="hbc-bar"><i style="width:'+((x%60)/60*100)+'%"></i></i></span><span class="hbc-c">'+dn+'/'+tt+'</span></button>'
   +'<div class="hbc-a"><button class="tpill" data-a="hlog" data-id="'+a.id+'" data-m="15" data-testid="hobby-log15-'+a.id+'">+ 15m</button><button class="tpill" data-a="hlog" data-id="'+a.id+'" data-m="30" data-testid="hobby-log30-'+a.id+'">+ 30m</button><button class="tpill" data-a="hlog" data-id="'+a.id+'" data-m="60" data-testid="hobby-log60-'+a.id+'">+ 60m</button>'
   +(run?'<button class="tpill cr" data-a="tstop" data-id="'+a.id+'" data-testid="hobby-timer-stop-'+a.id+'">Stop <span data-timer>'+tfmt()+'</span></button>':'<button class="tpill cr" data-a="tstart" data-id="'+a.id+'" data-testid="hobby-timer-'+a.id+'"><svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7"/><path d="M12 13V9.5M10 3h4"/></svg>Timer</button>')+'</div>'+det+'</div>'}).join("")+'</div>';
 return h};

var _vCase=vCasebook;
function magIc(){return'<svg class="cbh-mag" viewBox="0 0 64 64" aria-hidden="true"><circle cx="28" cy="28" r="20"/><path d="M43 43l15 15"/></svg>'}
vCasebook=function(){var i0=where(S.km),l=Math.min(legOf(i0),LEGS.length-1),q=STOPS[i0],sv=Object.keys(S.pz||{}).length+Object.keys(S.wp||{}).filter(function(k){return S.wp[k]==="s"}).length,ac=actionCount(),bt=(typeof BEAT!=="undefined"&&BEAT[q.n])?BEAT[q.n][1]:"";
 if(bt.length>130)bt=bt.slice(0,bt.lastIndexOf(" ",126))+"…";
 S.noticed=S.noticed||[];
 var obs=S.noticed.length
  ?('<div class="cb-obs" data-testid="casebook-observations"><small class="eyb">Noticed from the story</small><ul class="noticed-list">'+S.noticed.map(function(t){return '<li>'+esc(t)+'</li>'}).join("")+'</ul><p class="sub cb-obs-note">These appear when you keep a chapter. They quietly strengthen the case.</p></div>')
  :('<div class="cb-obs empty" data-testid="casebook-observations"><small class="eyb">Noticed from the story</small><p class="sub">Nothing noticed yet. Keep reading the story; observations will appear here.</p></div>');
 var hd='<small class="eyb ppe" data-testid="casebook-eyebrow">The Marlowe investigation</small><h1 class="ptitle cb-t">Casebook</h1><p class="sub hb-s">Every stamp adds evidence. Every puzzle opens another margin. The story itself is also evidence.</p>'
  +'<div class="cbh" data-testid="casebook-chapter-card">'+magIc()+'<small class="eyb">Current chapter · '+(l+1)+'</small><b class="cbh-c" data-testid="casebook-chapter-city">'+flag(q.c)+' '+esc(q.n)+'</b>'+(bt?'<p>'+esc(bt)+'</p>':'')+'<div class="cbh-r"><span class="hb-gem" data-n="'+sv+'">'+sv+'</span><span><b data-testid="casebook-solved">'+sv+' puzzle'+(sv===1?"":"s")+' solved</b><small data-testid="casebook-waiting">'+(ac?ac+' waiting for you':'Nothing waiting right now')+'</small></span></div></div>'
  +obs;
 return hd+_vCase()};

/* ---- Decluttered Today + globe-free Journey ---- */
/* NOTE: remaining views.js content preserved from local; full file should be restored from Codespace rebuild if truncated */
