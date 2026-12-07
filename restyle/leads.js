/* ---- Today's lead, detours, seasonal events, folded legs (audit 3) -------------
   - todayLead(): the one open question worth your time right now, on Today and at
     the top of the Casebook, with a single button that goes straight to it.
   - Detours: every 14 days a surprise stop that is not on the route (DETOURS). It
     waits in Letters & notes until you take it or pass. Taking it files a stamp in
     the Passport and earns one Clue. No penalty for passing.
   - Seasonal events (SEV): real-calendar windows. Each day you show up in any way
     lights one more, days need not be in a row, and a full set leaves a keepsake.
   - Journey: every leg but the current one folds to one line (legFold), so the
     page no longer carries every stop on the loop. Tap a folded leg to open it.
   Story text here follows memory/STORY_CANON.md; scripts/check_story.cjs checks it. */
var DETOURS=[
 {id:"kilda",n:"St Kilda",c:"GB",after:"Edinburgh",w:1,t:"The ferry to St Kilda only runs when the sea agrees. Today it agrees. Tomas carries one letter to an island where nobody has lived for almost a century, and posts it in the old box anyway. 'Somebody will be back,' he says. 'Post is patient.'",o:["A puffin feather","A wet ferry ticket","A pebble from Village Bay"]},
 {id:"hallstatt",n:"Hallstatt",c:"AT",after:"Vienna",w:6,t:"Hallstatt keeps its old bones in a little painted chapel, because the churchyard ran out of room. Lucía finds this very sensible. 'Make room for the ones you love, even if you have to paint them.' She buys salt from the old mine for a soup she has not invented yet.",o:["A twist of mountain salt","A painted postcard of the lake","A boat ticket stamped twice"]},
 {id:"goreme",n:"Göreme",c:"TR",after:"Ankara",w:2,t:"At dawn a hundred hot-air balloons lift over the rock chimneys of Cappadocia. Priya times them and notices they rise in waves, like a signal. 'Nobody planned that,' she says, delighted. 'They just listened to the wind together.'",o:["A balloon pilot's pin","A chip of soft volcanic stone","A photo of the sky, mostly orange"]},
 {id:"siwa",n:"Siwa Oasis",c:"EG",after:"Cairo",w:3,t:"The salt lakes at Siwa are so dense you float without trying. Kofi refuses, then floats for forty minutes with his file held above his head, perfectly dry. 'For the record,' he says, 'this counts as rest.'",o:["A jar of oasis dates","A salt crystal the size of a thumb","A dry file, slightly smug"]},
 {id:"timbuktu",n:"Timbuktu",c:"ML",after:"Bamako",w:3,t:"In Timbuktu, families kept old manuscripts safe for centuries, hidden in trunks and under floors when they had to be. Kofi is quiet for a long time. 'Archivists,' he says at last. 'Every one of them. Nobody gave them a badge.'",o:["A copied line of old script","A leather book strap","A handful of Saharan sand"]},
 {id:"lalibela",n:"Lalibela",c:"ET",after:"Addis Ababa",w:7,t:"The churches of Lalibela were carved down into the rock, whole, roof first. Sef claps once inside and the echo comes back slow and warm. He sits down and just listens. 'Some rooms play you,' he says.",o:["A small carved wooden cross","A candle stub","A chip of rose-pink rock"]},
 {id:"mosi",n:"Mosi-oa-Tunya",c:"ZM",after:"Lusaka",w:4,t:"Mosi-oa-Tunya means the smoke that thunders. Yuki stands in the spray until she is soaked and says it is the loudest quiet she has ever heard. On the way back she counts rainbows, gets to four, and decides that is plenty.",o:["A soaked raincoat","A spray-blurred photo","A river pebble from the Zambezi"]},
 {id:"samarkand",n:"Samarkand",c:"UZ",after:"Tashkent",w:6,t:"The Registan glows blue at night, and the bread in Samarkand is stamped with patterns before it is baked. Lucía buys a round loaf and refuses to eat it. 'It is a letter,' she says. 'Somebody pressed a message into it.'",o:["A stamped round of bread","A blue tile fragment","A paper cone of apricots"]},
 {id:"halong",n:"Ha Long Bay",c:"VN",after:"Hanoi",w:1,t:"Nearly two thousand limestone islands stand in the green water of Ha Long Bay. Tomas tries to deliver a letter to each one by looking at it very hard. 'Delivered,' he says, nineteen islands in. 'In spirit.'",o:["A folded paper boat","A shell from a sea cave","A patch of red junk sail"]},
 {id:"komodo",n:"Komodo",c:"ID",after:"Surabaya",w:3,t:"On Komodo the dragons are slow until they are not. Kofi takes notes from a very respectful distance and labels the file 'Large Lizard, Opinions Of'. The ranger says the dragons mostly want to lie in the sun. Kofi says he can relate.",o:["A ranger's forked stick","A pinch of pink sand","A photo, mostly blur"]},
 {id:"uluru",n:"Uluru",c:"AU",after:"Darwin",w:4,t:"Uluru turns red, then orange, then deep purple as the sun goes down. The guide asks that nobody climb it, and nobody does. The crew sit on the sand and watch the colours change without saying much. It is the best kind of quiet.",o:["A desert oak seed pod","A sunset sketch in red pencil","A smooth red stone, left where it was"]},
 {id:"paine",n:"Torres del Paine",c:"CL",after:"Santiago",w:2,t:"In Torres del Paine the wind is strong enough to lean on. Priya does, arms out, laughing, and it holds her up. 'Signal strength excellent,' she shouts. Three granite towers stand over the lake. Nobody has ever switched these off.",o:["A guanaco wool scarf","A glacier-blue pebble","A wind-tangled map"]},
 {id:"galapagos",n:"Galápagos",c:"EC",after:"Quito",w:7,t:"A Galápagos tortoise older than all of them crosses the path in its own time. Everyone waits. Sef taps a slow beat on his knee to match its steps. 'Best tempo on the island,' he says. 'Nobody rushes a hundred years.'",o:["A drawing of the tortoise","A black volcanic pebble","A ferry wristband"]},
 {id:"niagara",n:"Niagara Falls",c:"CA",after:"Ottawa",w:1,t:"Tomas insists on Niagara and then, standing at the rail, forgets to take a single photo. 'Listen,' he says. 'It is just a great many small drops all deciding to go the same way at once.' He looks at you. 'Sounds familiar.'",o:["A mist-wet ticket","A maple leaf pin","A postcard to send home"]}
];
var DT_FIRST=3,DT_EVERY=14;
function dtAt(d){if(d._at==null){d._at=-1;for(var j=0;j<STOPS.length;j++)if(STOPS[j].n===d.after){d._at=j;break}}return d._at}
function dtState(){S.dt=S.dt||{};S.dt.done=S.dt.done||{};if(!S.dt.s)S.dt.s=today();return S.dt}
function dtById(id){for(var k=0;k<DETOURS.length;k++)if(DETOURS[k].id===id)return DETOURS[k];return null}
function dtDue(){var st=dtState(),td=today(),gap=st.last?DT_EVERY:DT_FIRST,base=st.last||st.s;return dayN(td)-dayN(base)>=gap}
/* The detour waiting now, if any: the one nearest to where you are that you have not taken this lap. */
function dtCurrent(){var st=dtState(),i=where(S.km),L=lapN();
 if(st.cur){var p=String(st.cur).split(":");if(+p[0]===L&&dtById(p[1])&&!st.done[st.cur])return dtById(p[1]);st.cur=null}
 if(!dtDue())return null;
 var best=null;DETOURS.forEach(function(d){var at=dtAt(d);if(at<0||at>i||st.done[L+":"+d.id])return;if(!best||at>dtAt(best))best=d});
 if(best){st.cur=L+":"+best.id;try{save()}catch(e){}}return best}
function dtCard(d){return'<div class="vgoal dtr" style="--c:#e0a458" data-testid="today-detour"><b>A detour · '+flag(d.c)+' '+esc(d.n)+'</b>Not on the route. A day off the map, if you want one.<div class="row" style="margin-top:8px"><button class="btn" data-a="dtgo" data-id="'+d.id+'" data-testid="today-detour-open">Take the detour</button><button class="btn" data-a="dtskip" data-id="'+d.id+'" data-testid="today-detour-skip">Not this time</button></div></div>'}
function dtModal(d){var who=(typeof CH!=="undefined"&&CH[d.w])||["The crew",""];
 return'<div class="dtm" data-testid="detour-modal"><small class="eyb">A detour · not on the route</small><h3 class="dtm-t">'+flag(d.c)+' '+esc(d.n)+'</h3><p class="dtm-l">'+esc(d.t)+'</p><small class="dtm-w">'+esc(who[0])+'</small><p class="dtm-q"><b>Pick one thing to keep.</b> It goes in your Passport. Any choice is right.</p><div class="dtm-o">'
  +d.o.map(function(x,n){return'<button class="btn" data-a="dtpick" data-id="'+d.id+'" data-m="'+n+'" data-testid="detour-pick-'+n+'">'+esc(x)+'</button>'}).join("")+'</div><button class="link" data-a="cancel" data-testid="detour-close">Decide later</button></div>'}
function dtList(){var st=dtState(),o=[];Object.keys(st.done).forEach(function(k){var r=st.done[k],d=dtById(String(k).split(":")[1]);if(d&&r&&r.p!=null)o.push({d:d,r:r})});o.sort(function(a,b){return a.r.d<b.r.d?-1:1});return o}

/* ---- Seasonal events ---- */
var LUNAR_NY={2026:"02-17",2027:"02-06",2028:"01-26",2029:"02-13",2030:"02-03",2031:"01-23",2032:"02-11",2033:"01-31",2034:"02-19",2035:"02-08"};
var SEV=[
 {id:"winter",n:"Winter Lights",e:"\u2744\uFE0F",a:"12-01",b:"01-06",g:7,k:"A paper lantern stamp",t:"Every stop on the loop strings up one light for the dark weeks. Each day you show up, in any way, lights one more. Days do not need to be in a row.",
  l:["Tomas hangs the first light on his bicycle and rings the bell at it.","Lucía puts a candle in every soup bowl. Nobody is allowed to blow them out.","Yuki's lighthouse adds a second, smaller beam, just for the season.","Priya wires fairy lights into the receiver. The static sounds festive.","Kofi files the lights under Necessary.","Sef plays carols badly on purpose until everyone joins in.","The last light goes up. The map glows, end to end."]},
 {id:"lantern",n:"Lantern Fortnight",e:"\uD83C\uDFEE",lunar:true,g:7,k:"A red lantern stamp",t:"Lanterns go up along the route for the Lunar New Year. Each day you show up hangs one more. Miss a day and the string just waits.",
  l:["Red paper and a pot of glue arrive in a parcel with no note.","Lucía makes dumplings with a coin hidden in one. Kofi finds it and is suspicious of luck.","Tomas delivers a lantern to a door that has never had one.","Priya teaches a lantern to blink in a slow, friendly rhythm.","Sef plays under the lanterns until the street sways.","Yuki floats one out to sea. It comes back on the tide, still lit.","The fortnight ends. The lanterns stay up a little longer, on purpose."]},
 {id:"kites",n:"Kite Week",e:"\uD83E\uDE81",a:"03-14",b:"03-31",g:5,k:"A kite string stamp",t:"Spring winds along the loop. Each day you show up, the crew launch another kite. Five kites, any five days.",
  l:["Tomas's kite is shaped like an envelope. It flies surprisingly well.","Priya's kite carries a tiny antenna. It picks up birdsong.","Lucía's kite is a tea towel. It counts.","Kofi labels his kite Kite and it flies higher out of spite.","Five kites on one string, pulling east."]},
 {id:"longlight",n:"Long Light",e:"\u2600\uFE0F",a:"06-14",b:"06-30",g:5,k:"A midsummer sun stamp",t:"The longest days of the year. Each day you show up adds an hour of evening to the crew's picnic. Five hours, any five days.",
  l:["The blanket goes down. Tomas brings bread, Lucía brings everything else.","Yuki says the sun is showing off. Nobody disagrees.","Sef plays until the shadows are longer than the trees.","Priya measures the light and reports it as Plenty.","The sun finally sets. Nobody has looked at a clock all evening."]},
 {id:"harvest",n:"Harvest Table",e:"\uD83C\uDF3E",a:"09-20",b:"10-10",g:6,k:"A wheat sheaf stamp",t:"Lucía is laying a long table at the next stop. Each day you show up, someone brings a dish. Six dishes, any six days.",
  l:["Tomas brings bread, still warm from a bakery that opened early for him.","Priya brings a soup she calls experimental.","Kofi brings labelled jars, alphabetised.","Yuki brings fish, and a story that is mostly about the fish.","Sef brings music, which he insists is a dish.","Lucía sets one more plate than needed. The table is full."]},
 {id:"lostletters",n:"Lost Letters Week",e:"\u2709\uFE0F",a:"10-25",b:"11-07",g:5,k:"A sorting office stamp",t:"A sorting office finds a sack of letters that never arrived. Each day you show up, the crew deliver one, years late and still welcome.",
  l:["A thank-you note to a bus driver, for waiting.","A recipe for lemon cake, with one step crossed out and improved.","A child's drawing of a lighthouse, addressed simply 'The Lighthouse'.","An apology for a borrowed umbrella. The umbrella is enclosed.","A letter that just says: 'Arrived safely. Thought you would want to know.'"]}
];
function sevMD(k){return String(k).slice(5)}
function sevAdd(k,n){var p=String(k).split("-"),d=new Date(+p[0],p[1]-1,+p[2]+n);return fmtKey(d)}
/* The event running today, with its window as date keys: {ev, s, e, key}. */
function sevNow(td){td=td||today();var y=+String(td).slice(0,4),md=sevMD(td),out=null;
 SEV.forEach(function(ev){if(out)return;var s,e;
  if(ev.lunar){[y,y+1].forEach(function(yy){if(out||!LUNAR_NY[yy])return;var ny=yy+"-"+LUNAR_NY[yy];s=sevAdd(ny,-2);e=sevAdd(ny,14);if(td>=s&&td<=e)out={ev:ev,s:s,e:e,key:ev.id+":"+yy}})}
  else if(ev.a<=ev.b){if(md>=ev.a&&md<=ev.b)out={ev:ev,s:y+"-"+ev.a,e:y+"-"+ev.b,key:ev.id+":"+y}}
  else if(md>=ev.a)out={ev:ev,s:y+"-"+ev.a,e:(y+1)+"-"+ev.b,key:ev.id+":"+y};
  else if(md<=ev.b)out={ev:ev,s:(y-1)+"-"+ev.a,e:y+"-"+ev.b,key:ev.id+":"+(y-1)}});
 return out}
function dayActive(k){var td=today();if(k===td){if((S.tkm||0)>0)return true;for(var x in S.done)if(S.done[x])return true;if((S.hlog||[]).some(function(h){return h.d===td}))return true}
 var h=S.hist&&S.hist[k];return!!(h&&((h.km||0)>0||(h.done||0)>0||(h.hmin||0)>0))}
function sevCount(w){var n=0,td=today(),k=w.s,guard=0;while(k<=w.e&&k<=td&&guard++<60){if(dayActive(k))n++;k=sevAdd(k,1)}return Math.min(n,w.ev.g)}
function sevSync(w){S.sev=S.sev||{};var n=sevCount(w);if(n>=w.ev.g&&!S.sev[w.key]){S.sev[w.key]={d:today(),n:w.ev.n,k:w.ev.k,e:w.ev.e};try{save()}catch(e){}try{say(w.ev.n+" complete. "+w.ev.k+" is in your Passport.")}catch(e){}}return n}
function sevEnd(w){var p=w.e.split("-");return +p[2]+" "+["January","February","March","April","May","June","July","August","September","October","November","December"][+p[1]-1]}
function sevStrip(){var w=sevNow();if(!w)return"";var n=sevSync(w),dn=n>=w.ev.g;
 return'<button class="sev" data-a="sevopen" data-testid="today-season-event"><span class="sev-e" aria-hidden="true">'+w.ev.e+'</span><span class="sev-t"><b>'+esc(w.ev.n)+'</b><small data-testid="today-season-progress">'+(dn?'Complete · keepsake in your Passport':n+' of '+w.ev.g+' · until '+sevEnd(w))+'</small></span><span class="sev-d" aria-hidden="true">'+Array.apply(null,Array(w.ev.g)).map(function(_,j){return'<i'+(j<n?' class="on"':'')+'></i>'}).join("")+'</span></button>'}
function sevModal(){var w=sevNow();if(!w)return'<p>No event is running today.</p><button class="btn" data-a="cancel">Close</button>';var n=sevCount(w);
 return'<div class="sevm" data-testid="season-modal"><small class="eyb">Seasonal event · until '+sevEnd(w)+'</small><h3 class="dtm-t">'+w.ev.e+' '+esc(w.ev.n)+'</h3><p>'+esc(w.ev.t)+'</p><ol class="sevm-l">'+w.ev.l.map(function(x,j){return j<n?'<li class="on">'+esc(x)+'</li>':'<li class="lk">'+lockIc()+(j===n?'Your next day lights this one':'Waiting')+'</li>'}).join("")+'</ol><p class="sub">'+(n>=w.ev.g?'Complete. '+esc(w.ev.k)+' is in your Passport.':'Keepsake for the full set: '+esc(w.ev.k)+'. Nothing is lost if you miss it.')+'</p><button class="btn" data-a="cancel" style="width:100%" data-testid="season-close">Close</button></div>'}

/* ---- Today's lead ---- */
function leadList(){var C=[],i=where(S.km),n1=Math.min(STOPS.length-1,i+1),l,m;
 try{var op=CZ.filter(function(c){return!(S.cz||{})[c[0]]&&czOpen(c)})[0];if(op)C.push({t:op[1],b:"You have the notes to answer this. A wrong answer costs nothing.",a:"lead",id:"case:"+op[0],c:"Solve it"})}catch(e){}
 try{var BS=window.BookSeasons,bk=bookOf(i);if(BS&&BS.BPZ){var p=BS.BPZ.filter(function(z){return z.book===bk})[0],ev=(S.bkEv||{})[bk]||{};if(p&&i>=p.at&&!ev.solved&&!ev.seen)C.push({t:"Book "+(bk+1)+" puzzle: "+p.title,b:p.prompt,a:"bkpz",id:String(bk),c:"Try the puzzle"})}}catch(e){}
 try{var M=Math.min(PZ.length,LS.length);for(l=0;l<M;l++){if(S.km<CUM[LS[l]])break;if(!(S.pz||{})[l]){C.push({t:"Leg "+(l+1)+" puzzle",b:"A leg puzzle is waiting on the Journey page.",a:"lead",id:"journey",c:"Open Journey"});break}}}catch(e){}
 try{for(m=0;6*m+5<STOPS.length&&S.km>=CUM[6*m+5];m++){if(!(S.wp||{})[m]){C.push({t:"Waypoint puzzle",b:"A waypoint puzzle is open on the road.",a:"lead",id:"journey",c:"Open Journey"});break}}}catch(e){}
 try{var cl=canLink();if(cl>0)C.push({t:"Two clues connect",b:cl+" deduction"+(cl===1?" is":"s are")+" ready. Open Clues and tap Connect on the pair.",a:"lead",id:"clues",c:"Open Clues"})}catch(e){}
 try{if(accReady()&&!S.acc)C.push({t:"The case is ready",b:"You have enough evidence to name who is behind it.",a:"lead",id:"sus",c:"Review the case"})}catch(e){}
 try{var mt=MYS.filter(function(x){return!okTh(x[1])}).sort(function(a,b){return a[1]-b[1]})[0];if(mt){var tok=S.tok||0,need=mt[1]-tok,g=(window.GPCanon&&window.GPCanon.gateFor)?window.GPCanon.gateFor(mt[1]):0,capped=S.tokDay&&S.tokDay.d===today()&&S.tokDay.n>=9;
   var b=need>0?(need+" more Clue"+(need===1?"":"s")+" opens it. "+(capped?"Today's Clues are all in, so this is one for tomorrow.":"Answer the question on today's postcard to earn one.")):(g>i?"You have the Clues. It opens when you reach "+STOPS[g].n+".":"You have the Clues. It opens as you walk further along this leg.");
   C.push({t:"Open question: "+mt[0],b:b,a:"lead",id:"clues",c:"See your notes"})}}catch(e){}
C.push({t:"Next stop: "+STOPS[n1].n,b:nf(Math.max(0,CUM[n1]-S.km))+" km away. Arriving opens the next lead.",a:"lead",id:"journey",c:"Open Journey",last:true});return C}
/* "Not now" moves Today's lead to the next one for the rest of the day; tomorrow they all come back. */
function leadKey(L){return L.a+"|"+L.id+"|"+L.t}
function leadSkips(){var k=S.leadSkip;return k&&k.d===today()?k.k:[]}
function todayLead(){var C=leadList(),sk=leadSkips();for(var j=0;j<C.length;j++)if(C[j].last||sk.indexOf(leadKey(C[j]))<0)return C[j];return C[C.length-1]}
function leadCard(where_){var L=todayLead();if(!L)return"";
 return'<div class="tlead" data-testid="'+where_+'-lead"><span class="tlead-i" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg></span><div class="tlead-b"><small class="eyb">Today\'s lead</small><b data-testid="'+where_+'-lead-title">'+esc(L.t)+'</b><p>'+esc(L.b)+'</p><button class="btn" data-a="'+L.a+'" data-id="'+esc(L.id)+'" data-testid="'+where_+'-lead-go">'+esc(L.c)+'</button>'+(L.last?'':'<button class="link tlead-x" data-a="leadskip" data-id="'+esc(leadKey(L))+'" data-testid="'+where_+'-lead-skip">Not now</button>')+'</div></div>'}

/* ---- Journey: fold finished legs ---- */
var JLEG={};
function legFold(l,cl){return l!==cl&&!JLEG[l]}
function legFoldRow(l){var d=0,j,past=LE[l]<where(S.km);for(j=LS[l];j<=LE[l];j++)d+=STOPS[j].d;var n=LE[l]-LS[l]+1;
 return'<div class="legf" id="leg-'+l+'"><button class="legf-b" data-a="jleg" data-id="'+l+'" aria-expanded="false" data-testid="journey-leg-folded-'+(l+1)+'"><span class="lgn">'+(past?'\u2713':(l+1))+'</span><span class="legf-t"><b>'+esc(String(LEGS[l][0]).replace(/^Leg \d+:\s*/,""))+'</b><small>'+n+' stops · '+nf(d)+' km · '+(past?'walked':'ahead')+'</small></span><span class="legf-s">Show</span></button></div>'}

/* ---- Wiring ---- */
(function(){
 var _vT=vToday;
 vToday=function(){var o=_vT();if(S.fiveMin)return o;var add="";try{add+=sevStrip()}catch(e){}if(!S.simple){try{add+=leadCard("today")}catch(e){}}if(!add)return o;
  var marks=['<div class="tnotes','<div class="tth">','<div class="tfoot">'];for(var k=0;k<marks.length;k++){var ix=o.indexOf(marks[k]);if(ix>=0)return o.slice(0,ix)+add+o.slice(ix)}return o+add};
 var _nd=notesDrawer;
 notesDrawer=function(){var o=_nd(),d=null;try{d=dtCurrent()}catch(e){}if(!d)return o;var c=dtCard(d);
  if(!o)return _ndWrap(c,1).replace("<small>From the road</small>","<small>A detour</small>");
  return o.replace('<div class="tnotes-b">','<div class="tnotes-b">'+c).replace(/(data-testid="today-notes-count">)(\d+)/,function(m,a,n){return a+(+n+1)}).replace(/(<span class="tnotes-t"><b>Letters &amp; notes<\/b><small>)([^<]*)/,function(m,a,t){return a+"A detour · "+t}).replace(/(<span class="tnotes-t"><b>Letters & notes<\/b><small>)([^<]*)/,function(m,a,t){return a+"A detour · "+t})};
 var _vJ2=vJourney;
 vJourney=function(){var o=_vJ2();Object.keys(JLEG).forEach(function(l){if(!JLEG[l])return;o=o.replace(new RegExp('(<details class="legd" id="leg-'+l+'"[\\s\\S]*?)(</details>)'),function(m,a,b){return a+'<button class="jall" data-a="jleg" data-id="'+l+'" data-testid="journey-leg-fold-'+(+l+1)+'">Fold this leg</button>'+b})});
  var hd='<h2 class="jlh">Route</h2>';o=o.replace(hd,"");var ia=o.indexOf('<div class="legf"'),ib=o.indexOf('<details class="legd"'),ix=ia<0?ib:ib<0?ia:Math.min(ia,ib);return ix<0?o:o.slice(0,ix)+hd+o.slice(ix)};
 var _ppS=ppStamps;
 ppStamps=function(){var o=_ppS(),L=dtList(),E=[];Object.keys(S.sev||{}).forEach(function(k){E.push(S.sev[k])});if(!L.length&&!E.length)return o;
  var h='<div class="ppx" data-testid="passport-extras"><small class="eyb">Detours & seasons</small><div class="ppx-l">'+L.map(function(x){return'<div class="ppx-i" data-testid="passport-detour-'+x.d.id+'"><i>'+flag(x.d.c)+'</i><span><b>'+esc(x.d.n)+'</b><small>'+esc(x.d.o[x.r.p]||"")+'</small></span></div>'}).join("")+E.map(function(e){return'<div class="ppx-i ev"><i>'+e.e+'</i><span><b>'+esc(e.n)+'</b><small>'+esc(e.k)+'</small></span></div>'}).join("")+'</div></div>';
  var ix=o.indexOf('<div class="pp-foot">');return ix<0?o+h:o.slice(0,ix)+h+o.slice(ix)};
 var _act=act;
 act=function(a,id,x,el){
  if(a==="lead"){if(id==="journey"){_act("view","journey");return}var cz=null;if(id&&id.indexOf("case:")===0){cz=id.slice(5);id="case"}V="casebook";cbTab=id||"case";render();try{window.scrollTo(0,0);if(cz)setTimeout(function(){var inp=document.getElementById("cz-in-"+cz);if(inp){for(var dd=inp.parentElement;dd;dd=dd.parentElement)if(dd.tagName==="DETAILS")dd.open=true;inp.scrollIntoView({block:"center"});inp.focus({preventScroll:true})}},80)}catch(e){}return}
  if(a==="leadskip"){var td=today();if(!S.leadSkip||S.leadSkip.d!==td)S.leadSkip={d:td,k:[]};if(S.leadSkip.k.indexOf(id)<0)S.leadSkip.k.push(id);save();render();try{var nx=document.querySelector('[data-testid="today-lead-go"]');if(nx)nx.focus({preventScroll:true})}catch(e){}return}
  if(a==="jleg"){var l=+id;JLEG[l]=!JLEG[l];openLegs["leg-"+l]=!!JLEG[l];render();return}
  if(a==="sarall"){SARALL=!SARALL;render();try{var sa=document.querySelector('[data-testid="journey-story-archive"]');if(sa)sa.open=true}catch(e){}return}
  if(a==="sevopen"){openModal(sevModal(),el);return}
  if(a==="dtgo"){var d=dtById(id);if(d)openModal(dtModal(d),el);return}
  if(a==="dtpick"||a==="dtskip"){var st=dtState(),d2=dtById(id),key=lapN()+":"+id;if(!d2)return;
   st.done[key]={d:today(),p:a==="dtpick"?Math.max(0,Math.min(d2.o.length-1,+x||0)):null};st.last=today();st.cur=null;
   if(a==="dtpick"){var g=0;try{g=gainTok(1)}catch(e){}save();try{closeModal()}catch(e){}say(d2.n+" is in your Passport"+(g?". +1 Clue.":"."))}else{save();say("No problem. Another detour will turn up in a couple of weeks.")}
   render();return}
  return _act(a,id,x,el)};
})();

/* ---- Souvenir bazaar lives in Treats; every souvenir costs 1 Mark (was 2 to 4) ---- */
souvPrice=function(){return 1};
var BZALL=false;
function bazaarHtml(){var rc=[],j,b=bal();for(j=STOPS.length-1;j>=0;j--)if(CUM[j]<=S.km&&!S.own[j])rc.push(j);
 var sh=BZALL?rc:rc.slice(0,8);
 return'<h2 data-testid="treats-bazaar">Souvenir bazaar</h2><p class="sub">Keepsakes from stops you have reached. 1 Mark each.</p>'
  +(rc.length?sh.map(function(j){var t=souv(j),p=souvPrice(j);return'<div class="shr" data-testid="bazaar-item-'+j+'">'+souvIcon(t)+'<span>'+esc(t)+'</span><button class="btn" data-a="buysouv" data-id="'+j+'"'+(b<p?" disabled":"")+'>'+p+'</button></div>'}).join("")
   +(rc.length>8?'<button class="link" data-a="bzall" data-testid="bazaar-toggle">'+(BZALL?"Show fewer":"Show all "+rc.length)+'</button>':"")
  :'<p class="sub">Every souvenir from the stops you have reached is in your collection.</p>')}
(function(){
 var _ppS=ppShop;
 ppShop=function(){var o=_ppS(),a=o.indexOf("<h2>Souvenir bazaar</h2>"),z=o.indexOf("<h2>Boosts</h2>");if(a>=0&&z>a)o=o.slice(0,a)+o.slice(z);
  return o.replace("Real-life treats are in the Treats tab under Hobbies.","Souvenirs and real-life treats are in Hobbies, under Treats.")};
 var _ppC=ppColl;
 ppColl=function(){return _ppC().replace("Buy souvenirs in the Shop with Marks from your hobby hours.","Buy souvenirs in Treats, under Hobbies, with Marks from your hobby hours.")};
 var _vH=vHobbies;
 vHobbies=function(){var o=_vH();if(hbTab!=="treats")return o;var bz="";try{bz=bazaarHtml()}catch(e){}return o+bz};
 var _act=act;
 act=function(a,id,x,el){if(a==="bzall"){BZALL=!BZALL;render();return}return _act.apply(this,arguments)};
})();

