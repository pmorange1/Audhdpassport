// Loads the real built app in a stub browser, opens every screen, flags runtime errors and broken text.
const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.argv[2],'utf8');
const cp=require('child_process');
if(process.argv[3]===undefined){let bad=0;[0,9000,26000,60000,120000].forEach(k=>{const r=cp.spawnSync(process.execPath,[__filename,process.argv[2],String(k)],{encoding:'utf8'});process.stdout.write(r.stdout+(r.stderr||''));if(r.status)bad++});console.log(bad?'SMOKE FAILED at '+bad+' progress point(s)':'SMOKE PASSED at 5 progress points');process.exit(bad?1:0)}
const km=+(process.argv[3]||0);const RED=process.argv[4]==='red';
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
ls['stronghold-v1']=JSON.stringify({v:2,cfg:{name:'Tester'},km:km,intro:false,introDay:'x',tourDone:true,prologueDone:true,theme:'dark'});if(process.env.GP_STATE)ls['stronghold-v1']=JSON.stringify(Object.assign(JSON.parse(ls['stronghold-v1']),JSON.parse(process.env.GP_STATE)));if(process.env.GP_RAW!==undefined)ls['stronghold-v1']=process.env.GP_RAW;if(RED)ls['stronghold-v1']=JSON.stringify(Object.assign(JSON.parse(ls['stronghold-v1']),{tier:'red'}));
const document=mk('document');document.getElementById=getEl;document.createElement=()=>mk('el');document.addEventListener=(ev,fn)=>{(handlers[ev]=handlers[ev]||[]).push(fn)};document.removeEventListener=()=>{};
document.documentElement=mk('html');document.body=mk('body');document.head=mk('head');document.querySelector=()=>mk('q');document.hidden=false;document.visibilityState='visible';
const win={};
const ctx={window:win,document,localStorage,sessionStorage:localStorage,navigator:{userAgent:'node',serviceWorker:undefined,language:'en-GB',clipboard:undefined,vibrate:()=>{}},location:{reload(){},protocol:'file:',host:'x',hash:'',href:'file:///x',search:''},history:{pushState(){},replaceState(){}},screen:{width:393,height:852},
 scrollTo(){},scroll(){},innerWidth:393,innerHeight:852,devicePixelRatio:3,matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:(f)=>{timers.push(f);return timers.length},clearTimeout(){},setInterval:()=>1,clearInterval(){},
 getComputedStyle:()=>({getPropertyValue:()=>''}),indexedDB:undefined,Image:function(){return mk('img')},Audio:function(){return mk('audio')},AudioContext:undefined,webkitAudioContext:undefined,Notification:undefined,fetch:()=>new Promise(()=>{}),console:{log(){},warn(){},error(){}},
 Blob:function(){},URL:{createObjectURL:()=>'blob:',revokeObjectURL(){}},FileReader:function(){},speechSynthesis:undefined,Intl,Math,Date,JSON,Object,Array,String,Number,Boolean,RegExp,Error,Promise,Set,Map,parseInt,parseFloat,isNaN,encodeURIComponent,decodeURIComponent,escape,unescape,btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary'),TextEncoder,TextDecoder,Uint8Array,performance:{now:()=>Date.now()},CustomEvent:function(){},Event:function(){},MouseEvent:function(){},structuredClone:globalThis.structuredClone,Response:function(){},crypto:{getRandomValues:a=>a}};
ctx.window=Object.assign(ctx,{self:ctx,top:ctx,parent:ctx});vm.createContext(ctx);
function drain(){for(let i=0;i<50&&timers.length;i++){const f=timers.shift();try{f()}catch(e){errors.push('timer: '+e.message.slice(0,90))}}}
{const i=big.lastIndexOf('})()');if(i>0)big=big.slice(0,i)+'window.__probe=function(){var o={};try{o.unl=UNL.length}catch(e){o.unl=0}try{o.streakFix=String(updateStreak).indexOf("monthKey")>-1}catch(e){o.streakFix=false}try{o.clfr=CLFR.length}catch(e){o.clfr=0}try{o.intl=INTL.length;o.intq=INT.length}catch(e){o.intl=0;o.intq=0}try{o.chap=CHAP.length;o.fire=FIRE.length}catch(e){o.chap=0;o.fire=0}try{var rt=null;xEnc(function(t){xDec(t,function(x){rt=JSON.stringify(x)===JSON.stringify(S)})});o.backupRoundTrip=rt}catch(e){o.backupRoundTrip="ERR "+e.message}try{o.chV=S.chV;o.seen=Object.keys(S.chSeen||{}).length;o.saveBytes=JSON.stringify(S).length;o.lastBackup=S.lastBackup||null}catch(e){}return o};'+big.slice(i)}
let loadErr=null;try{vm.runInContext(big,ctx,{timeout:8000,filename:'app.js'})}catch(e){loadErr=e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')}
drain();
console.log('km',km,'| load:',loadErr?'FAILED '+loadErr.slice(0,220):'ok','| handlers:',Object.keys(handlers).map(k=>k+'x'+handlers[k].length).join(' '));
const views=[...new Set([...html.matchAll(/data-a=\\?"view\\?" data-id=\\?"(\w+)\\?"/g)].map(x=>x[1]))];
function click(a,id){const T={dataset:{a,id:id||'',m:''},closest(sel){const s=String(sel);return(/\[data-a\]|^button$|\.btn/.test(s)||s.includes('data-a="'+a+'"')||s.includes("data-a='"+a+"'"))?T:null},getAttribute:k=>T.dataset[k.replace('data-','')]||null,parentNode:null,classList:{contains:()=>false},tagName:'BUTTON',id:''};
 const ev={target:T,type:'click',preventDefault(){},stopPropagation(){},clientX:5,clientY:5};
 (handlers.click||[]).forEach(fn=>{try{fn(ev)}catch(e){errors.push(a+':'+(id||'')+' -> '+e.message.slice(0,100)+' @ '+((e.stack||'').split('\n')[1]||'').trim().slice(-60))}});drain()}
const bad=/undefined|NaN|\[object|\bnull\b(?![-\w])/;
const rows=[];const timing={};
['today',...views.filter(v=>v!=='today')].forEach(v=>{stores.clear();const _t0=process.hrtime.bigint();click('view',v);const _ms=Number(process.hrtime.bigint()-_t0)/1e6;timing[v]=_ms;
 let best='';stores.forEach(h=>{if(h.length>best.length)best=h});
 const text=best.replace(/<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,' ');const hits=[];let mm,r2=/.{0,40}(undefined|NaN|\[object|\bnull\b).{0,30}/g;while((mm=r2.exec(text))&&hits.length<3)hits.push(mm[0].replace(/\s+/g,' ').trim());
 rows.push([v,best.length,hits.length?hits.join(' || '):'clean'])});
rows.forEach(r=>console.log(('  '+r[0]).padEnd(14),String(r[1]).padStart(7),'chars |',r[2]));
const viewErrors=[...new Set(errors)];if(process.env.GP_TIME)console.log('render ms:',Object.keys(timing).map(k=>k+' '+timing[k].toFixed(1)).join(' | '));console.log('runtime errors on screens:',viewErrors.length?'\n   '+viewErrors.slice(0,12).join('\n   '):'none');


// ---- story flow: read every chapter card that is due, answer campfires, check Story Focus limits ----
const todayHtml=()=>{let b='';stores.forEach(h=>{if(h.length>b.length)b=h});return b};
function readStory(max){let n=0,fire=0;for(let g=0;g<max;g++){const h=todayHtml();let m1=h.match(/data-a="chok" data-id="([^"]+)"/),m2=h.match(/data-a="fire" data-id="([^"|]+)\|0"/),m3=h.match(/data-a="fireok" data-id="([^"]+)"/);
 if(m1){click('chok',m1[1]);n++}else if(m2){click('fire',m2[1]+'|0');fire++}else if(m3){click('fireok',m3[1]);n++}else break}return n}
stores.clear();click('view','today');
const fails=[];
if(loadErr)fails.push('app failed to load: '+loadErr.slice(0,120));
rows.forEach(r=>{if(r[1]<500)fails.push('screen '+r[0]+' rendered empty ('+r[1]+' chars)');if(r[2]!=='clean')fails.push('screen '+r[0]+' shows broken text: '+r[2].slice(0,100))});
viewErrors.forEach(e=>fails.push('error opening a screen: '+e));
const probe=ctx.window.__probe&&ctx.window.__probe();
if(!probe)fails.push('could not read app variables');else{
 if(probe.unl<14)fails.push('clue ladder fix not live (UNL has '+probe.unl+' steps, expected 14)');
 if(!probe.streakFix)fails.push('streak removal fix not live (updateStreak is the original)');
 if(probe.clfr<7)fails.push('reveal closing lines missing (CLFR '+probe.clfr+')');
 if(probe.intq!==8)fails.push('crew question table overwritten (INT has '+probe.intq+' entries, expected 8)');
 if(probe.intl<14)fails.push('interludes missing (INTL '+probe.intl+')');
 if(probe.chap!==14||probe.fire!==14)fails.push('chapters/campfires not loaded ('+probe.chap+'/'+probe.fire+')')}
if(probe&&probe.backupRoundTrip!==true&&String(probe.backupRoundTrip).indexOf('ERR')===0)fails.push('backup round trip failed: '+probe.backupRoundTrip);if(probe&&probe.backupRoundTrip===false)fails.push('backup restored a different state than was saved');const read=readStory(80);
console.log('story cards read in sequence:',read,'| probe:',JSON.stringify(probe));
if(RED){stores.clear();click('view','today');const h=todayHtml();
 if(!/today-story-focus/.test(h)){/* offer only appears once due cards are read; accept absence if nothing unread */}
 else{click('sfok',(h.match(/data-a="sfok" data-id="([^"]+)"/)||[])[1]||'');const ahead=readStory(20);console.log('story focus: read ahead',ahead,'(limit 2)');if(ahead>2)fails.push('Story Focus read '+ahead+' cards ahead, limit is 2')}}
console.log(fails.length?'FAILED:\n  '+fails.join('\n  '):'passed');
process.exit(fails.length?1:0);
