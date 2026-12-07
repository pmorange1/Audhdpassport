// Story continuity check on the real built page (part of npm test).
// Loads frontend/index.html in the same stub browser as smoke.js, reads the story as
// the player sees it (chapters, courier letters via beatOf, leg reveals, mystery gates,
// riddles, book puzzles) and fails when anything contradicts memory/STORY_CANON.md.
// Usage: node scripts/check_story.cjs [frontend/index.html]
const fs=require('fs'),vm=require('vm'),path=require('path');
const file=process.argv[2]||path.join(__dirname,'..','frontend','index.html');
const html=fs.readFileSync(file,'utf8');
let m,re=/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g,big='';while(m=re.exec(html))if(m[1].length>big.length)big=m[1];
const handlers={},errors=[],stores=new Map(),timers=[];
function mk(name){const store={};const f=function(){};
 const p=new Proxy(f,{
  get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='then')return undefined;if(k in store)return store[k];
   if(k==='classList')return store.classList||(store.classList={add(){},remove(){},toggle(){return false},contains(){return false},replace(){}});
   if(k==='style')return store.style||(store.style={setProperty(){},removeProperty(){},getPropertyValue(){return''}});
   if(k==='dataset')return store.dataset||(store.dataset={});
   if(k==='children'||k==='childNodes'||k==='options'||k==='files'||k==='attributes')return[];
   if(k==='length')return 0;
   if(k==='innerHTML'||k==='textContent'||k==='value'||k==='className'||k==='id'||k==='href'||k==='src'||k==='title')return store[k]||'';
   if(k==='getBoundingClientRect')return()=>({width:360,height:640,top:0,left:0,right:360,bottom:640,x:0,y:0});
   if(k==='offsetWidth'||k==='offsetHeight'||k==='clientWidth'||k==='clientHeight'||k==='scrollTop'||k==='scrollHeight'||k==='scrollLeft')return store[k]||0;
   if(k==='checked'||k==='hidden'||k==='disabled'||k==='open')return !!store[k];
   if(k==='querySelectorAll'||k==='getElementsByClassName'||k==='getElementsByTagName')return()=>[];
   if(k==='toString'||k==='valueOf')return()=>'';
   if(k==='addEventListener')return(ev,fn)=>{(handlers[ev]=handlers[ev]||[]).push(fn)};
   if(k==='closest'||k==='matches'||k==='contains')return()=>null;
   return mk(name+'.'+String(k))},
  set(t,k,v){store[k]=v;if(k==='innerHTML'&&v&&String(v).length>200)stores.set(name,String(v));return true},
  apply(){return mk(name+'()')},construct(){return mk('new '+name)}});return p}
const els={};const getEl=id=>els[id]||(els[id]=mk('#'+id));
const ls={};const localStorage={getItem:k=>(k in ls?ls[k]:null),setItem(k,v){ls[k]=String(v)},removeItem(k){delete ls[k]}};
ls['stronghold-v1']=JSON.stringify({v:2,cfg:{name:'Tester'},km:0,intro:false,introDay:'x',tourDone:true,prologueDone:true,theme:'dark'});const document=mk('document');document.getElementById=getEl;document.createElement=()=>mk('el');document.addEventListener=(ev,fn)=>{(handlers[ev]=handlers[ev]||[]).push(fn)};document.removeEventListener=()=>{};
document.documentElement=mk('html');document.body=mk('body');document.head=mk('head');document.querySelector=()=>mk('q');document.hidden=false;document.visibilityState='visible';
const win={};
const ctx={window:win,document,localStorage,sessionStorage:localStorage,navigator:{userAgent:'node',serviceWorker:undefined,language:'en-GB',clipboard:undefined,vibrate:()=>{}},location:{reload(){},protocol:'file:',host:'x',hash:'',href:'file:///x',search:''},history:{pushState(){},replaceState(){}},screen:{width:393,height:852},
 scrollTo(){},scroll(){},innerWidth:393,innerHeight:852,devicePixelRatio:3,matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:(f)=>{timers.push(f);return timers.length},clearTimeout(){},setInterval:()=>1,clearInterval(){},
 getComputedStyle:()=>({getPropertyValue:()=>''}),indexedDB:undefined,Image:function(){return mk('img')},Audio:function(){return mk('audio')},AudioContext:undefined,webkitAudioContext:undefined,Notification:undefined,fetch:()=>new Promise(()=>{}),console:{log(){},warn(){},error(){}},
 Blob:function(){},URL:{createObjectURL:()=>'blob:',revokeObjectURL(){}},FileReader:function(){},speechSynthesis:undefined,Intl,Math,Date,JSON,Object,Array,String,Number,Boolean,RegExp,Error,Promise,Set,Map,parseInt,parseFloat,isNaN,encodeURIComponent,decodeURIComponent,escape,unescape,btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary'),TextEncoder,TextDecoder,Uint8Array,performance:{now:()=>Date.now()},CustomEvent:function(){},Event:function(){},MouseEvent:function(){},structuredClone:globalThis.structuredClone,Response:function(){},crypto:{getRandomValues:a=>a}};
ctx.window=Object.assign(ctx,{self:ctx,top:ctx,parent:ctx});vm.createContext(ctx);
{const i=big.lastIndexOf('})()');if(i<0){console.log('STORY CHECK FAILED: cannot find the app script');process.exit(1)}
 big=big.slice(0,i)+';window.__story=function(){return{STOPS:STOPS,CUM:CUM,BEAT:BEAT,beatOf:beatOf,RV:RV,LE:typeof LE!=="undefined"?LE:null,MYS:MYS,UNL:UNL,RID:RID,CHAP:CHAP,FIRE:FIRE,BOOKS:BOOKS,okTh:okTh,unlReady:unlReady,chMigrate:chMigrate,S:S,DETOURS:typeof DETOURS!=="undefined"?DETOURS:null,SEV:typeof SEV!=="undefined"?SEV:null,sevNow:typeof sevNow!=="undefined"?sevNow:null,dtAt:typeof dtAt!=="undefined"?dtAt:null,todayLead:typeof todayLead!=="undefined"?todayLead:null,leadList:typeof leadList!=="undefined"?leadList:null,tnOpen:function(v){if(v!==undefined)TNOPEN=v;return TNOPEN},vJourney:function(){return vJourney()},vToday:function(){return vToday()},vCasebook:function(){return vCasebook()},act:function(a,b,c){return act(a,b,c,null)},setKm:function(k){S.km=k},where:where,LS:LS,getS:function(){return S},nIdx:nIdx,syncNotes:syncNotes,pcCaseItem:typeof pcCaseItem!=="undefined"?pcCaseItem:null,chCaseItem:typeof chCaseItem!=="undefined"?chCaseItem:null,caseToggle:typeof caseToggle!=="undefined"?caseToggle:null,pcCaseBtn:typeof pcCaseBtn!=="undefined"?pcCaseBtn:null,DED:DED,souvPrice:function(j){return souvPrice(j)},MON:MON,ppShop:function(){return ppShop()},vHobbies:function(){return vHobbies()},hbTab:function(t){if(t!==undefined)hbTab=t;return hbTab},cbTab:function(t){if(t!==undefined)cbTab=t;return cbTab},cluesReady:typeof cluesReady!=="undefined"?cluesReady:null,cluesClosest:typeof cluesClosest!=="undefined"?cluesClosest:null}};'+big.slice(i)}
try{vm.runInContext(big,ctx,{timeout:8000,filename:'app.js'})}catch(e){console.log('STORY CHECK FAILED: page did not load: '+e.message);process.exit(1)}
for(let i=0;i<50&&timers.length;i++){try{timers.shift()()}catch(e){}}
const G=ctx.__story&&ctx.__story();if(!G){console.log('STORY CHECK FAILED: story probe missing');process.exit(1)}
const {STOPS,CUM,BEAT,beatOf,RV,MYS,UNL,RID,CHAP,FIRE,BOOKS,okTh,S}=G;
const fails=[];const fail=(where,msg,text)=>fails.push(where+': '+msg+(text?'\n      "'+String(text).slice(0,150)+(String(text).length>150?'…':'')+'"':''));
const N=STOPS.length,LAST=N-1,name=j=>STOPS[j]?STOPS[j].n:'?';
// The canon's hard dates (memory/STORY_CANON.md), as stop indexes.
const C={named:114,inPerson:202,keyFound:150,lid:217,tuneWhole:218};
/* Rules every piece of story text must keep before a given stop. */
const RULES=[
 [C.named,/Aldous|\bVane\b/,'names Aldous before Lusaka (stop '+C.named+')'],
 [C.inPerson,/Aldous (?:arrives|walks|serves|carries|pours|reads it over)|When you meet Aldous|walks with you now/,'puts Aldous with the crew before Mexico City (stop '+C.inPerson+')'],
 [C.keyFound,/key under|under the (?:very good )?tea|finds the key|padlock key/i,'finds the padlock key before the tea is opened (stop '+C.keyFound+')'],
 [C.lid,/(?:tin|biscuit)[^.]{0,40}\blid\b[^.]{0,60}(?:bar|pencil|note|music)|under the lid|check(?:s|ed)? the lid|lid, not the tin|last line of the tune|\blid\b[^.]{0,40}(?:bars|pencil)/i,'opens the biscuit-tin lid before Washington, D.C. (stop '+C.lid+')'],
 [C.tuneWhole,/(?:tune|lullaby)[^.]{0,40}(?:is whole|was whole|whole at last|is complete|is perfect|perfect,? last bar)|every note in it|whole tune|first note to the last|last bar and all/i,'finishes the tune before New York (stop '+C.tuneWhole+')'],
];
function checkText(where,j,t){if(!t)return;t=String(t);
 RULES.forEach(([before,rx,msg])=>{if(j<before&&rx.test(t))fail(where,msg,t)});
 if(j>=C.lid&&/check the (?:biscuit )?tin/i.test(t))fail(where,'still sends the crew to the tin after the lid was found (stop '+C.lid+')',t);
 if(/\bHush\b/.test(t))fail(where,'calls the villains "the Hush"; the canon name is "the Department"',t);
 if(/(?:Vane|Aldous|he|letter)[^.]{0,60}twenty years/i.test(t))fail(where,'says twenty years; Aldous was tired for thirty',t);
}
// 1. Courier letters, exactly as the postcard and Casebook show them.
let letters=0;for(let j=0;j<N;j++){const b=beatOf(j);if(!b)continue;letters++;checkText('letter '+j+' '+name(j),j,b[1])}
const first=beatOf(0),last=beatOf(LAST);
if(!last||!first||last[1]===first[1])fail('letter '+LAST+' '+name(LAST),'the final London letter repeats the opening one');
// 2. Chapters and campfire outcomes, at the stop they fire.
CHAP.forEach((bk,k)=>bk.forEach(([at,t])=>checkText('book '+(k+1)+' chapter at '+at+' '+name(at),at,t)));
FIRE.forEach((bk,k)=>bk.forEach(f=>[f.q].concat(f.a||[],f.b||[]).forEach(t=>checkText('book '+(k+1)+' campfire at '+f.at+' '+name(f.at),f.at,t))));
// 3. Every chapter sits inside its book, and the books tile the route.
BOOKS.forEach((b,k)=>{(CHAP[k]||[]).forEach(([at])=>{if(at<b.a||at>b.b)fail('book '+(k+1)+' "'+b.t+'"','has a chapter at stop '+at+', outside its stops '+b.a+'-'+b.b)});
 if(k&&b.a!==BOOKS[k-1].b+1)fail('book '+(k+1),'does not start where book '+k+' ends')});
// 4. Pacing: no book carries a stretch of the world far longer than the rest.
const span=BOOKS.map(b=>(CUM[Math.min(b.b+1,LAST)]-CUM[b.a]));const sorted=span.slice().sort((x,y)=>y-x);
if(process.env.GP_SPANS)console.log('book spans km:',span.map(Math.round).join(' '));
if(sorted[0]>1.6*sorted[1])fail('book '+(span.indexOf(sorted[0])+1),'covers '+Math.round(sorted[0])+' km, more than 1.6x the next longest ('+Math.round(sorted[1])+' km)');
BOOKS.forEach((b,k)=>{const n=(CHAP[k]||[]).length,stops=b.b-b.a+1;if(n<Math.ceil(stops/2))fail('book '+(k+1)+' "'+b.t+'"','has '+n+' chapters for '+stops+' stops; keep at least one chapter every two stops')});
// 5. Leg reveals are shown at the end of each leg.
const LE=G.LE||[];RV.forEach((r,k)=>{if(LE[k]!=null)checkText('leg '+(k+1)+' reveal (stop '+LE[k]+')',LE[k],r.t)});
// 6. Mystery cards and clue notes cannot open before their spoilers are canon.
const gate=ctx.GPCanon&&ctx.GPCanon.gate;if(!gate)fail('restyle/canon.js','did not load (no GPCanon)');
else{S.tok=1e9;const tested=new Set();
 const probe=(label,t,text)=>{const g=gate(text);if(!g||tested.has(t+'|'+g))return;tested.add(t+'|'+g);S.km=CUM[g-1]+1;if(okTh(t))fail(label,'unlocks before stop '+g+' ('+name(g)+'), which it spoils',text)};
 MYS.forEach(x=>probe('mystery "'+x[0]+'"',x[1],x[0]+' '+x[2]));
 UNL.forEach(x=>probe('clue note at '+x[0],x[0],x[1]));
 S.km=0}
// Most mystery cards must be readable before Lusaka, or the first six books have none.
if(gate){const open=MYS.filter(x=>!gate(x[0]+' '+x[2])).length;if(open<12)fail('mysteries','only '+open+' of '+MYS.length+' cards can open before Lusaka; rewrite early cards instead of hiding them')}
// 7. Riddles are the story's own, and every one has an answer.
if(!RID.length)fail('riddles','none loaded');RID.forEach((r,i)=>{if(!r||!r[0]||!r[1])fail('riddle '+i,'has no question or answer')});
if(RID.some(r=>/towel|comb|echo\b/i.test(r[1])))fail('riddles','still use the generic riddles (towel, comb, echo)');
// 8. Book puzzles: one right answer, from clues seen inside the book.
const BS=ctx.BookSeasons;if(!BS)fail('restyle/bookSeasons.js','did not load');else BS.BPZ.forEach(p=>{const b=BOOKS[p.book],w='book '+(p.book+1)+' puzzle "'+p.title+'"';
 if(p.a==null||!p.choices||!p.choices[p.a])fail(w,'has no right answer');
 if(p.at==null||p.at<b.a||p.at>b.b)fail(w,'opens at stop '+p.at+', outside its book ('+b.a+'-'+b.b+')');
 if(!p.no)fail(w,'has no hint for a wrong answer');
 [p.prompt,p.ok].concat(p.choices||[]).forEach(t=>checkText(w,p.at,t))});
// 9. Saved progress survives the chapter list change: read markers move with their stop.
{const key=(b,at,occ)=>{let c=0;for(let j=0;j<CHAP[b].length;j++)if(CHAP[b][j][0]===at){if(c===(occ||0))return '1:'+b+':'+j;c++}return null};
 S.chV=2;S.chSeen={'1:9:0':1,'1:10:0':1,'1:10:2':1,'1:11:1':1,'1:4:9':1};G.chMigrate();
 const want=[key(9,151),key(9,162),key(9,167),key(11,180,1),key(4,100)];
 if(S.chV!==3)fail('saved progress','chapter markers were not migrated to version 3');
 want.forEach((k,i)=>{if(!k||!S.chSeen[k])fail('saved progress','a chapter read before the update ('+['Naypyidaw','Book 11 opening (now Book 10)','Funafuti','second Santiago chapter','Brazzaville'][i]+') shows as unread')});
 if(Object.keys(S.chSeen).length!==want.length)fail('saved progress','migration marked chapters as read that were not: '+Object.keys(S.chSeen).join(' '));
 S.chV=3;S.chSeen={}}
// 10. Detours and seasonal events (restyle/leads.js) keep the canon and stay off the route.
{const D=G.DETOURS,E=G.SEV;if(!D||!E)fail('restyle/leads.js','detours or seasonal events did not load');else{
 const onRoute=new Set(STOPS.map(q=>q.n));const seen=new Set();
 D.forEach(d=>{const w='detour "'+d.n+'"',at=G.dtAt(d);
  if(onRoute.has(d.n))fail(w,'is a stop on the route, so it is not a detour');
  const txt=[d.t].concat(d.o||[]).join(' ');const sp=txt.match(/\b(Department|Aldous|Vane|Marlowe|tin|tune|key)\b/i);if(sp)fail(w,'mentions "'+sp[1]+'"; detours must stay clear of the plot (memory/STORY_CANON.md)');
  if(typeof d.w!=='number'||d.w<1||d.w>9||d.w===5)fail(w,'must be written by the crew (CH index 1-9, not Marlowe 0 or Aldous Vane 5), got '+d.w);
  if(seen.has(d.id))fail(w,'id is used twice');seen.add(d.id);
  if(at<0)fail(w,'appears after "'+d.after+'", which is not a stop');
  if(!/^[A-Z]{2}$/.test(d.c||''))fail(w,'country code "'+d.c+'" must be two capital letters, like the route stops, or the flag breaks');
  if(!d.o||d.o.length<2)fail(w,'needs at least two things to keep');
  [d.t].concat(d.o||[]).forEach(t=>checkText(w,at<0?0:at,t))});
 for(let k=1;k<D.length;k++)if(G.dtAt(D[k])<G.dtAt(D[k-1]))fail('detours','are not in route order ('+D[k-1].n+' then '+D[k].n+')');
 // Event text is seen at any point on the route, so it must be safe at stop 0.
 E.forEach(ev=>{const w='seasonal event "'+ev.n+'"';if(!ev.l||ev.l.length!==ev.g)fail(w,'needs one line per light ('+ev.g+'), has '+(ev.l||[]).length);[ev.t].concat(ev.l||[]).forEach(t=>checkText(w,0,t))});
 const at=(d,id)=>{const r=G.sevNow(d);if((r&&r.ev.id)!==id)fail('seasonal events',d+' should be '+(id||'no event')+', got '+(r?r.ev.id:'none'))};
 at('2026-12-06','winter');at('2027-01-06','winter');at('2027-01-07',null);at('2027-02-10','lantern');at('2026-03-20','kites');at('2026-06-21','longlight');at('2026-10-01','harvest');at('2026-11-01','lostletters');at('2026-08-01',null);
 const w=G.sevNow('2027-01-02');if(!w||w.key!=='winter:2026')fail('seasonal events','Winter Lights in January should belong to the December it started in, got '+(w&&w.key))}}
// 11. Today's lead names one open question on Today (not in the Casebook, which has its own Next Lead), at every point on the route.
{if(!G.todayLead)fail('restyle/leads.js','todayLead missing');else{const km0=S.km;
 [0,0.1,0.35,0.6,0.95].forEach(f=>{const km=Math.round(CUM[LAST]*f);G.setKm(km);let L,t='',c='';try{L=G.todayLead();t=G.vToday();c=G.vCasebook()}catch(e){fail('today\'s lead','crashed at '+km+' km: '+e.message);return}
  if(!L||!L.t||!L.b||!L.a||!L.c)fail('today\'s lead','is incomplete at '+km+' km');
  if((t.match(/data-testid="today-lead"/g)||[]).length!==1)fail('today\'s lead','should show exactly once on Today at '+km+' km');
  if(c.indexOf('data-testid="casebook-lead"')>=0)fail('today\'s lead','should not show in the Casebook at '+km+' km');
  checkText('today\'s lead at '+km+' km',G.where(km),L.t+' '+L.b)});
 G.setKm(km0)}}
// 12. Journey folds every leg but the current one, opens one on tap, and Story so far keeps to two books.
{const L=G.LS,mid=L[5]+1;G.setKm(CUM[mid]);const j=G.vJourney();
 const folded=(j.match(/data-testid="journey-leg-folded-\d+"/g)||[]).length;if(folded!==L.length-1)fail('journey',(L.length-1)+' legs should be folded at stop '+mid+', found '+folded);
 if(!/data-testid="journey-story-earlier"/.test(j))fail('journey','Story so far should offer "Show earlier books" in Book '+(BOOKS.findIndex(b=>mid>=b.a&&mid<=b.b)+1));
 if(/data-testid="story-archive-0"/.test(j))fail('journey','Story so far still renders Book 1 when you are in a later book');
 G.act('sarall');if(!/data-testid="story-archive-0"/.test(G.vJourney()))fail('journey','"Show earlier books" does not bring back Book 1');G.act('sarall');
 if(/id="stop-0"/.test(j))fail('journey','still renders stops of finished legs');
 const ahead=(j.match(/<span class="lgn">\u2713<\/span><span class="legf-t"><b>[^<]*<\/b><small>[^<]*ahead/g)||[]).length,walked=(j.match(/<span class="lgn">\u2713<\/span>/g)||[]).length;
 if(ahead)fail('journey','a leg still ahead is ticked as walked');if(walked!==5)fail('journey','5 walked legs should be ticked at stop '+mid+', found '+walked);
 G.act('jleg','0');const j2=G.vJourney();if(!/id="stop-0"/.test(j2)||!/journey-leg-fold-1/.test(j2))fail('journey','tapping a folded leg does not open it with a Fold button');G.act('jleg','0');
 G.setKm(0)}
// 13. One-tap "Add to case": postcards and Today's chapter file their line into the Casebook's Clues, once, and can be taken back.
{if(!G.caseToggle||!G.pcCaseItem||!G.chCaseItem)fail('restyle/casefile.js','add-to-case helpers did not load');else{const S0=G.getS(),saved=JSON.stringify({notes:S0.notes,pin:S0.pin,caseMine:S0.caseMine,tok:S0.tok,km:S0.km,chSeen:S0.chSeen});
 const S=()=>G.getS(),has=id=>G.nIdx()[id]!=null;
 // a stop with a courier beat and one without
 let jb=-1,ja=-1;for(let j=1;j<STOPS.length&&(jb<0||ja<0);j++){const b=beatOf(j);if(b&&typeof b[1]==='string'){if(jb<0)jb=j}else if(ja<0)ja=j}
 if(ja<0)ja=jb;const A=ja===jb?{id:'pc:test-stop',t:'s',src:'Postcard, '+STOPS[ja].n,x:'Test line',o:{}}:G.pcCaseItem(ja),B=G.pcCaseItem(jb);
 if(ja!==jb&&(A.id!=='pc:'+STOPS[ja].n||!A.x||/</.test(A.x)))fail('add to case','a plain postcard should file as pc:<stop> with clean text, got '+A.id);
 if(!B.x||/</.test(B.x))fail('add to case','a filed beat should be plain text');
 if(B.id!=='beat:'+STOPS[jb].n)fail('add to case','a story-beat postcard should reuse the beat:<stop> id syncNotes files, got '+B.id);
 S().notes=[];S().pin=[];S().caseMine={};const tok0=S().tok||0;
 if(!/data-testid="postcard-add-to-case"[^>]*>[\s\S]*Add to case/.test(G.pcCaseBtn(jb)))fail('add to case','postcard button missing before filing');
 if(G.caseToggle(A)!==true||!has(A.id))fail('add to case','one tap does not file the postcard line');
 G.caseToggle(B);const n1=S().notes.length;
 if(!/aria-pressed="true"[\s\S]*In your case/.test(G.pcCaseBtn(jb)))fail('add to case','postcard button does not show "In your case" after filing');
 if((S().tok||0)!==tok0)fail('add to case','filing should be free and give no Clues');
 // syncNotes must not double-file a beat the player already filed
 S().nsig=null;G.setKm(CUM[jb]);G.syncNotes();if(S().notes.filter(n=>n.id===B.id).length!==1)fail('add to case','a filed beat is filed twice once the app syncs its notes');
 // the Clues tab shows it
 const prev=G.getS().cbTab;G.act('cb','clues');const cb=G.vCasebook();if(cb.indexOf('Postcard, '+STOPS[ja].n)<0)fail('add to case','the filed postcard does not appear under Clues');
 // tap again takes it back and keeps pins pointing at the same notes
 const kB=G.nIdx()[B.id];S().pin=[kB];G.caseToggle(A);if(has(A.id))fail('add to case','tapping "In your case" does not take the line back out');
 if(S().notes[S().pin[0]]&&S().notes[S().pin[0]].id!==B.id)fail('add to case','taking a line out moves a pin onto a different note');
 // something the app filed by itself cannot be taken out
 S().notes.push({id:'beat:auto-test',t:'s',src:'x',x:'x',w:[],g:[]});const auto={id:'beat:auto-test',t:'s',src:'x',x:'x',o:{}};G.caseToggle(auto);if(!has('beat:auto-test'))fail('add to case','a clue the app filed by itself can be removed');
 // chapters: one id per chapter whatever the lap, and the Today card offers the button
 const C=G.chCaseItem(0,1);if(!C||C.id!=='ch:0:1')fail('add to case','chapter should file as ch:<book>:<n>, got '+(C&&C.id));
 G.act('caseadd','0:1');if(!has('ch:0:1'))fail('add to case','the chapter button does not file the chapter');
 G.act('caseadd','0:1');if(has('ch:0:1'))fail('add to case','the chapter button does not take the chapter back');
 G.setKm(CUM[CHAP[0][0][0]]);S().chSeen={};const t=G.vToday();if(/data-testid="today-chapter"/.test(t)&&!/data-testid="today-chapter-add-to-case"/.test(t))fail('add to case','Today\'s chapter card has no Add to case button');
 const o=JSON.parse(saved);Object.assign(S(),{notes:o.notes||[],pin:o.pin||[],caseMine:o.caseMine||{},tok:o.tok,km:o.km,chSeen:o.chSeen||{}});S().nsig=null;if(prev)G.act('cb',prev)}}
// 14. The souvenir bazaar sits with the Treats, not the Passport shop, and every souvenir costs 1 Mark.
{const s0=S.km,h0=G.hbTab();G.setKm(CUM[30]);
 for(let j=0;j<N;j++){const p=G.souvPrice(j),want=1;if(p!==want){fail('souvenirs',name(j)+' costs '+p+', should be '+want);break}}
 const sh=G.ppShop();if(sh.indexOf('Souvenir bazaar')>=0||sh.indexOf('data-a="buysouv"')>=0)fail('souvenirs','the Passport shop still lists the bazaar');
 if(sh.indexOf('<h2>Boosts</h2>')<0)fail('souvenirs','the Passport shop lost its boosts');
 G.hbTab('treats');const tr=G.vHobbies();if(tr.indexOf('data-testid="treats-bazaar"')<0||tr.indexOf('data-a="buysouv"')<0)fail('souvenirs','Treats does not show the souvenir bazaar');
 if(tr.indexOf('Treat shop')<0)fail('souvenirs','Treats lost its treat shop');
 G.hbTab('track');const hb=G.vHobbies();if(hb.indexOf('treats-bazaar')>=0)fail('souvenirs','the bazaar leaks onto the hobby list');
 G.hbTab(h0);G.setKm(s0)}
// 15. Clues opens with every ready pair (one-tap Connect) and the closest locked deduction, without naming the missing note.
{if(!G.cluesReady||!G.cluesClosest)fail('restyle/clues.js','Ready to connect helpers did not load');else{const S0=G.getS(),saved=JSON.stringify({notes:S0.notes,pin:S0.pin,ded:S0.ded,tok:S0.tok,nsig:S0.nsig}),tab0=G.cbTab();
 const D=Object.fromEntries(G.DED.map(d=>[d[0],d])),ids=k=>D[k][1].map(s=>s.split('@')[0]);
 const note=(id,x)=>({id,t:'c',src:'Thread linked',x:x||id.replace('mys:','')+': test note'});
 const seal=ids('d_seal'),tea=ids('d_tea');
 S0.ded={};S0.pin=[];S0.notes=[note(seal[0]),note('ask:Nowhere','A plain postcard answer.'),note(seal[1]),note(tea[0])];S0.nsig='frozen';
 G.cbTab('clues');let v=G.vCasebook();
 const r=G.cluesReady();if(r.length!==1||r[0].d[0]!=='d_seal')fail('ready to connect','expected exactly the Whose stamp pair, got '+JSON.stringify(r.map(x=>x.d[0])));
 if(!/data-testid="clues-ready"/.test(v))fail('ready to connect','Clues has no Ready to connect card when a pair is ready');
 if(!/data-testid="clues-ready-count">1</.test(v))fail('ready to connect','the card does not count one ready pair');
 if(!/data-testid="clues-ready-pair" data-ded="d_seal"/.test(v)||!/data-a="rdyconn" data-id="d_seal"/.test(v))fail('ready to connect','the Whose stamp pair has no Connect button');
 const iS=v.indexOf('clues-case-strength'),iR=v.indexOf('data-testid="clues-ready"'),iF=v.indexOf('data-a="clf"');
 const iE=v.indexOf('aria-label="Evidence board');if(!(iR>=0&&iR<iS&&iR<iF&&(iE<0||iR<iE)))fail('ready to connect','the card should open the Clues tab, above the evidence board, Case strength and the note filters');
 const iT=v.indexOf('data-a="cb" data-id="clues"');if(!(iT>=0&&iT<iR))fail('ready to connect','the card should sit below the Casebook tabs');
 const c=G.cluesClosest();if(!c||c.id!=='d_tea')fail('closest lead','expected Same tea (one note filed, one missing), got '+(c&&c.id));
 if(!/data-testid="clues-closest" data-ded="d_tea"/.test(v)||!/1 clue to go/.test(v))fail('closest lead','Clues does not show the closest lead');
 const miss=tea[1].replace('mys:','');if(v.indexOf(miss)>=0)fail('closest lead','the closest lead names the missing note "'+miss+'" before it is filed');
 const tok0=S0.tok||0;G.act('rdyconn','d_seal');
 if(!(S0.ded||{}).d_seal)fail('ready to connect','Connect did not make the deduction');
 if((S0.tok||0)!==tok0+2)fail('ready to connect','Connect should give the usual +2 Clues, gave '+((S0.tok||0)-tok0));
 if((S0.pin||[]).length)fail('ready to connect','pins were not cleared after Connect');
 G.act('rdyconn','d_seal');if((S0.tok||0)!==tok0+2)fail('ready to connect','a second tap on a made deduction paid out again');
 S0.nsig='frozen';v=G.vCasebook();if(/data-testid="clues-ready"/.test(v))fail('ready to connect','the card stays after its only pair is connected');
 S0.notes=[note('ask:Nowhere','A plain postcard answer.')];S0.ded={};S0.nsig='frozen';v=G.vCasebook();
 if(/data-testid="clues-ready"/.test(v))fail('ready to connect','the card shows with no ready pairs');
 const L=G.todayLead&&G.todayLead();if(L&&/Pin both notes/.test(L.b))fail('today lead','the Two clues connect lead still asks for pinning');
 G.cbTab('case');if(/clues-ready|clues-closest/.test(G.vCasebook()))fail('ready to connect','the card leaks onto the Case tab');
 const o=JSON.parse(saved);Object.assign(S0,{notes:o.notes||[],pin:o.pin||[],ded:o.ded||{},tok:o.tok});S0.nsig=null;G.cbTab(tab0)}}
// 16. Today keeps to one story card (restyle/today.js), and "Not now" moves Today's lead on for the day.
{if(!G.leadList)fail('restyle/leads.js','leadList missing');else{const S0=G.getS(),saved=JSON.stringify({km:S0.km,chSeen:S0.chSeen,leadSkip:S0.leadSkip,fiveMin:S0.fiveMin,bk:S0.bk}),tn0=G.tnOpen();
 const cards=t=>{const ix=t.indexOf('data-testid="today-notes-toggle"');const vis=ix<0?t:t.slice(0,ix);return(vis.match(/class="vgoal/g)||[]).length+(vis.match(/class="sty-x"/g)||[]).length};
 G.tnOpen(false);G.setKm(CUM[CHAP[0][0][0]]);S0.chSeen={};S0.fiveMin=false;S0.bk=null;let t=G.vToday();
 if(!/data-testid="today-chapter"/.test(t))fail('letters slot','Today\'s chapter card is missing');
 if(cards(t)!==1)fail('letters slot','Today should show exactly one story card with Letters & notes closed, shows '+cards(t));
 const iS=t.indexOf('data-testid="today-story"'),iC=t.indexOf('data-testid="today-chapter"'),iN=t.indexOf('data-testid="today-notes"');
 if(!(iN>=0&&iN<iS&&iS<iC))fail('letters slot','the chapter should sit inside the Letters slot, not at the top of Today');
 if(t.indexOf('data-testid="today-chapter"')<t.indexOf('class="eh"'))fail('letters slot','the chapter still renders above the energy picker');
 if(/data-testid="today-notes-toggle"/.test(t)&&!/\d+ more letters? &(?:amp;)? notes?/.test(t))fail('letters slot','the drawer header should read "N more letters & notes" under the featured card');
 {const sd=S0.storyDay,sf=S0.storyFocus,lf=S0.lastFocus,tr=S0.tier;S0.storyDay=null;S0.storyFocus=null;S0.lastFocus=null;S0.tier='red';G.tnOpen(true);if(!/data-testid="today-story-focus"/.test(G.vToday()))fail('letters slot','a red-tier day should still offer Story focus inside Letters & notes');G.tnOpen(false);t=G.vToday();
  {if(cards(t)!==1)fail('letters slot','a Story focus offer that comes with a chapter should wait in the drawer, '+cards(t)+' story cards show');
   const ix=t.indexOf('data-testid="today-notes-toggle"');if(ix<0||!/data-testid="today-chapter"/.test(t.slice(0,ix)))fail('letters slot','the chapter should keep the slot when a Story focus offer arrives with it')}
  Object.assign(S0,{storyDay:sd,storyFocus:sf,lastFocus:lf,tier:tr})}
 G.tnOpen(true);t=G.vToday();if((t.match(/data-testid="today-chapter"/g)||[]).length!==1)fail('letters slot','opening Letters & notes shows the chapter twice or not at all');G.tnOpen(false);
 S0.bk={fresh:'x',done:{x:{k:0}}};t=G.vToday();if(/data-testid="book-recap-0"/.test(t)){const ix=t.indexOf('data-testid="today-notes-toggle"');if(/data-testid="today-chapter"/.test(t.slice(0,ix<0?t.length:ix)))fail('letters slot','on a book-finished day the chapter should wait in the drawer, behind the recap')}S0.bk=null;
 S0.fiveMin=true;t=G.vToday();if(/data-testid="today-chapter"|data-testid="today-story"/.test(t))fail('letters slot','five-minute mode should stay story-free');S0.fiveMin=false;
 // Not now: find a point with at least two leads, skip the first, the second shows; tomorrow the skip is forgotten.
 let km=null;for(const f of [0.1,0.35,0.6,0.95]){G.setKm(Math.round(CUM[LAST]*f));S0.leadSkip=null;if(G.leadList().length>=3){km=S0.km;break}}
 if(km==null)fail('not now','no point on the route offered two leads to choose between');else{
  const L=G.leadList(),a=G.todayLead();if(a.t!==L[0].t)fail('not now','Today\'s lead should start at the first open lead');
  t=G.vToday();if(!/data-testid="today-lead-skip"/.test(t))fail('not now','Today\'s lead has no Not now button');
  G.act('leadskip',a.a+'|'+a.id+'|'+a.t);const b=G.todayLead();if(b.t===a.t||b.t!==L[1].t)fail('not now','Not now should move to the next lead ("'+L[1].t+'"), got "'+b.t+'"');
  S0.leadSkip={d:'2000-01-01',k:S0.leadSkip.k};if(G.todayLead().t!==a.t)fail('not now','a skip from an earlier day still hides the lead');
  S0.leadSkip=null;L.slice(0,-1).forEach(x=>G.act('leadskip',x.a+'|'+x.id+'|'+x.t));const z=G.todayLead();if(!z||!z.last)fail('not now','skipping every lead should leave the Next stop line');
  if(/data-testid="today-lead-skip"/.test(G.vToday()))fail('not now','the Next stop line should not offer Not now')}
 const o=JSON.parse(saved);Object.assign(S0,{km:o.km,chSeen:o.chSeen||{},leadSkip:o.leadSkip||null,fiveMin:o.fiveMin,bk:o.bk});G.tnOpen(tn0)}}
if(fails.length){console.log('STORY CHECK FAILED: '+fails.length+' problem(s)\n  - '+fails.join('\n  - '));process.exit(1)}
console.log('story check ok: '+letters+' letters, '+CHAP.reduce((n,b)=>n+b.length,0)+' chapters, '+MYS.length+' mysteries, '+RID.length+' riddles, '+BS.BPZ.length+' puzzles across '+BOOKS.length+' books');
