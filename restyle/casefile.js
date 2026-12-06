/* ---- One-tap "Add to case" (audit 3, Casebook: clues arrive on the postcard but live on another screen) ----
   Load AFTER chapters.js and leads.js. Needs: noteAdd, nIdx, strip, beatOf, story, STOPS, CHAP, BOOKS, DED, S, say, save, render.
   The postcard (its Read line) and Today's chapter card each get one button that files that line in the
   Casebook's Clues tab (S.notes). Story beats reuse the "beat:<stop>" id syncNotes already uses, so a beat
   the app files by itself shows as "In your case" and never doubles up, and a filed beat still counts
   toward deductions. Chapters file as "ch:<book>:<n>" so a second lap does not file them again.
   Tapping again takes back a line you filed yourself (S.caseMine), unless a deduction already used it.
   Filing is free and gives no Clues, so it cannot be farmed. State: S.notes, S.pin, S.caseMine{}. */
var CASE_IC='<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h6l2 2h10v10H3z"/><path d="M12 12v5M9.5 14.5h5"/></svg>';
var CASE_OK='<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h6l2 2h10v10H3z"/><path d="M8.5 14l2.5 2.5 4.5-5"/></svg>';
function caseHas(id){try{return nIdx()[id]!=null}catch(e){return false}}
function caseUsed(id){var u=false;try{(DED||[]).forEach(function(d){if((S.ded||{})[d[0]]&&(d[1][0].split("@")[0]===id||d[1][1].split("@")[0]===id))u=true})}catch(e){}return u}
function caseCanTake(id){return !!(S.caseMine||{})[id]&&!caseUsed(id)}
/* Postcard: what would be filed for stop j */
function pcCaseItem(j){var q=STOPS[j],b=beatOf(j),st=story(j);
 if(b&&b.length>1&&typeof b[1]==="string")return{id:"beat:"+q.n,t:b[0]===0?"c":"s",src:b[0]===0?"Marlowe's letter, "+q.n:"Chapter beat, "+q.n,x:strip(b[1]),o:{w:[b[0]],g:[b[0]===0?"letter":"clue"]}};
 return{id:"pc:"+q.n,t:"s",src:"Postcard, "+q.n,x:strip(st.text),o:{w:[st.w],g:["postcard"]}}}
function chCaseItem(k,j){var c=CHAP[k]&&CHAP[k][j];if(!c)return null;
 return{id:"ch:"+k+":"+j,t:"s",src:"Book "+(k+1)+", chapter "+(j+1),x:strip(c[1]),o:{g:["chapter"]}}}
function caseBtnHtml(it,attr,tid,cls){var on=caseHas(it.id),take=on&&caseCanTake(it.id);
 return'<button class="'+cls+(on?' on':'')+'" '+attr+' aria-pressed="'+on+'" data-testid="'+tid+'"'+(on?' title="'+(take?'Tap to take it back out':'Already filed under Clues')+'"':'')+'>'+(on?CASE_OK:CASE_IC)+'<span>'+(on?'In your case':'Add to case')+'</span>'+(on?'<small>'+(take?'Tap to undo':'Under Clues')+'</small>':'')+'</button>'}
function pcCaseBtn(j){try{return caseBtnHtml(pcCaseItem(j),'data-i="addcase"',"postcard-add-to-case","pc-case")}catch(e){return""}}
function chCaseBtn(k,j){try{var it=chCaseItem(k,j);return it?caseBtnHtml(it,'data-a="caseadd" data-id="'+k+':'+j+'"',"today-chapter-add-to-case","ch-case"):""}catch(e){return""}}
/* Toggle one item in or out of the case. Returns true when it is in the case afterwards. */
function caseToggle(it){if(!it)return false;S.caseMine=S.caseMine||{};var ix=nIdx()[it.id];
 if(ix!=null){if(!caseCanTake(it.id)){say("Already in your Casebook, under Clues.");return true}
  S.notes.splice(ix,1);S.pin=(S.pin||[]).filter(function(p){return p!==ix}).map(function(p){return p>ix?p-1:p});
  delete S.caseMine[it.id];save();say("Taken out of your case.");return false}
 noteAdd(it.id,it.t,it.src,it.x,it.o);S.caseMine[it.id]=1;try{sfx("thud")}catch(e){}save();say("Filed in your Casebook, under Clues.");return true}
function pcCaseAdd(j,el){var it=pcCaseItem(j);caseToggle(it);var b=el&&el.querySelector('[data-i="addcase"]');
 if(b){var w=document.createElement("div");w.innerHTML=caseBtnHtml(it,'data-i="addcase"',"postcard-add-to-case","pc-case");var nb=w.firstChild;b.parentNode.replaceChild(nb,b);try{nb.focus({preventScroll:true})}catch(e){}}}
(function(){
 var _act=act;
 act=function(a,id,x,el){
  if(a==="caseadd"){var p=String(id).split(":");caseToggle(chCaseItem(+p[0],+p[1]));render();
   try{var b=document.querySelector('[data-testid="today-chapter-add-to-case"]');if(b)b.focus({preventScroll:true})}catch(e){}return}
  return _act(a,id,x,el)};
})();
