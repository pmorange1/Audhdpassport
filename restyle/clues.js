/* ---- Clues: "Ready to connect" pairs and "Closest lead" (Casebook flow review) ----
   Load AFTER casefile.js. Needs: DED, MYS, RH, S, nIdx, syncNotes, okTh, where, STOPS, bookOf, esc, act.
   The game already knows when two filed notes form a deduction (canLink), but the player had to find
   both in the Unlinked list and pin them by hand. Clues now opens with every ready pair and one Connect
   button each (same "conn" action, same +2 Clues), and below it the one locked deduction that is
   missing just a single clue, with where that clue comes from. No new state. */
function cluesReady(){var ix=nIdx(),out=[];
 (DED||[]).forEach(function(d){if((S.ded||{})[d[0]])return;var a=ix[d[1][0].split("@")[0]],b=ix[d[1][1].split("@")[0]];
  if(a!=null&&b!=null)out.push({d:d,a:a,b:b})});return out}
/* Threshold (Clues) a missing note opens at, or null when it is not a gated note. */
function cluesNeedAt(id){var m;
 if(id.indexOf("mys:")===0){m=(MYS||[]).filter(function(x){return"mys:"+x[0]===id})[0];return m?m[1]:null}
 m=id.match(/^rh(\d+)$/);if(m&&typeof RH!=="undefined"&&RH[+m[1]])return RH[+m[1]][2];return null}
function cluesClosest(){var ix=nIdx(),best=null;
 (DED||[]).forEach(function(d){if((S.ded||{})[d[0]])return;
  var miss=[d[1][0],d[1][1]].map(function(s){return s.split("@")[0]}).filter(function(id){return ix[id]==null});
  if(miss.length!==1)return;var t=cluesNeedAt(miss[0]);if(t==null)return;
  if(!best||t<best.t)best={d:d,t:t}});
 if(!best)return null;
 var i=where(S.km),need=best.t-(S.tok||0),g=0,line;
 try{if(window.GPCanon&&window.GPCanon.gateFor)g=window.GPCanon.gateFor(best.t)}catch(e){}
 var bk="";try{if(g>i&&typeof bookOf==="function")bk=" (Book "+(bookOf(g)+1)+")"}catch(e){}
 if(need>0)line=need+" more Clue"+(need===1?"":"s")+" opens the missing note. Answer today's postcard question to earn one.";
 else if(g>i)line="You have the Clues. The missing note opens when you reach "+STOPS[g].n+bk+".";
 else line="You have the Clues. The missing note opens as you walk further along this leg.";
 return{id:best.d[0],title:best.d[2],line:line}}
function cluesNoteLine(n){var x=String((n&&n.x)||""),s=String((n&&n.src)||"");if(x.length>140)x=x.slice(0,137).replace(/\s+\S*$/,"")+"…";
 return'<div class="crdy-n"><small>'+esc(s)+'</small><span>'+esc(x)+'</span></div>'}
function cluesReadyHtml(){var R=cluesReady();if(!R.length)return"";var N=S.notes||[];
 var pair=function(r){return'<div class="crdy-p" data-testid="clues-ready-pair" data-ded="'+esc(r.d[0])+'">'+cluesNoteLine(N[r.a])+cluesNoteLine(N[r.b])+'<button class="btn" data-a="rdyconn" data-id="'+esc(r.d[0])+'" data-testid="clues-ready-connect">Connect</button></div>'};
 return'<section class="crdy" data-testid="clues-ready"><div class="crdy-h"><b>Ready to connect</b><span data-testid="clues-ready-count">'+R.length+'</span></div><p class="crdy-s">These notes belong together. Tap Connect to make the deduction.</p>'
  +R.map(function(r,k){return k===0?'<b class="crdy-t">'+esc(r.d[2])+'</b>'+pair(r):'<details class="crdy-more"><summary><b>'+esc(r.d[2])+'</b><span>Show pair</span></summary>'+pair(r)+'</details>'}).join("")+'</section>'}
function cluesClosestHtml(){var c=cluesClosest();if(!c)return"";
 return'<div class="clead" data-testid="clues-closest" data-ded="'+esc(c.id)+'"><small class="eyb">Closest lead</small><b>'+esc(c.title)+' · 1 clue to go</b><p>'+esc(c.line)+'</p></div>'}
(function(){
 var _vCBr=vCasebook;
 vCasebook=function(){var o=_vCBr();if(cbTab!=="clues")return o;var add="";
  try{add=cluesReadyHtml()+cluesClosestHtml()}catch(e){}if(!add)return o;
  /* Top of the Clues tab: before the evidence board and Case strength, whichever comes first. */
  var at=[],e=o.indexOf('aria-label="Evidence board'),c=o.indexOf('<div class="cstr"');
  if(e>=0){e=o.lastIndexOf('<details',e);if(e>=0)at.push(e)}if(c>=0)at.push(c);
  if(at.length){var k=Math.min.apply(null,at);return o.slice(0,k)+add+o.slice(k)}
  var k2=o.indexOf('<div class="cbv clues">');return k2<0?add+o:o.slice(0,k2+23)+add+o.slice(k2+23)};
 var _act=act;
 act=function(a,id,x,el){
  if(a==="rdyconn"){var r=cluesReady().filter(function(p){return p.d[0]===id})[0];
   if(!r){try{say("That pair is already connected.")}catch(e){}render();return}
   S.pin=[r.a,r.b];return _act("conn",null,x,el)}
  return _act(a,id,x,el)};
})();
