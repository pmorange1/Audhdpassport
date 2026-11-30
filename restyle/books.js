/* ---- Leg Books: the loop told in 14 books of roughly 6–8 weeks each ---- */
var BOOKS=[
 {a:0,b:21,t:"The Envelope",e:"Lisbon's trams squeal downhill as the first book closes. You have a passport, a crew and a pigeon with opinions. Marlowe's first letter is folded inside your coat. The loop has begun, and it began because you started small."},
 {a:22,b:46,t:"Grey Ink",e:"Snow in Moscow. Somewhere behind you, someone keeps tidying away Marlowe's chalk arrows. You keep finding the one that is left. The towers flickered tonight. Priya says it is nothing. Priya is a very bad liar."},
 {a:47,b:68,t:"The Department",e:"In Sana'a a kinder letter arrives: 'You are not late. You are here.' The Department has a name now, and a tidy, left-leaning signature. You do not need to fight it. You only need to keep walking."},
 {a:69,b:80,t:"Salt and Wind",e:"Praia hums with morna as the crew rests. The desert taught you to carry water and go slowly. Sef's tune has a rhythm now. Kofi has filed the Sahara under Large, Respectfully."},
 {a:81,b:101,t:"The Lighthouse Stamp",e:"Across the river from Kinshasa, Brazzaville waves goodnight. Marlowe's envelope with the lighthouse stamp is open on the table. 'The loop only works if you rest,' she wrote. So tonight, everyone rests."},
 {a:102,b:115,t:"The Middle of the Map",e:"Jacaranda petals in Harare. You crossed the centre of the continent and Kofi marked it with a tiny star. A man with a briefcase marked A.V. keeps taking the same bus. He always gets off one stop early."},
 {a:116,b:127,t:"The Tower at the Cape",e:"Port Louis, the last island before Asia. Under Table Mountain a tower came back on, strong and steady. The crew wrote postcards to their future selves. Yours says: 'Whatever you finished was enough.'"},
 {a:128,b:139,t:"Signals Across the Sky",e:"Astana's lights glitter on the steppe. From Mumbai onwards the towers began answering one another, mountain to mountain. A grey seal on a notice says the Department was here first. It does not matter. You are here now."},
 {a:140,b:149,t:"The Padlocked Door",e:"A slow evening in Phnom Penh. In Beijing you found one of Marlowe's towers dark, padlocked from the outside. Kofi's new notebook is already full. Seoul had the missing note, briefly. It will come back."},
 {a:150,b:161,t:"Mostly Sky",e:"Sunset over Manila Bay. 'Being slow is not the same as being stuck,' Marlowe wrote from Kathmandu, and you believed her. Ahead lies the Pacific, which she says is mostly sky."},
 {a:162,b:179,t:"Islands and Stone Faces",e:"On Easter Island the stone faces look out to sea, and nobody speaks for an hour. A child on Tarawa hummed the missing note. Sef wrote a lullaby with every note in it. The towers are stepping stones now."},
 {a:180,b:186,t:"The Long Way Home",e:"An opera house in the jungle at Manaus. 'The Americas are the long way home,' Tomas said in Santiago, and smiled. Kofi danced in Buenos Aires. Very carefully, but he danced."},
 {a:187,b:201,t:"A Left-Leaning Apology",e:"Cool water in a Mérida cenote. In Caracas a grey envelope came with an apology inside, the handwriting leaning left. Only a few towers are still dark. Light, Yuki says, finds its way in everywhere."},
 {a:202,b:221,t:"Home Was Never the Point",e:"A kettle, a pigeon, a crew. London again. Every tower is lit, and Marlowe's map is complete because you walked it, one small day at a time. Home was never the point. You were."}
];
/* ---- Book covers: self-contained SVG illustrations ---- */
var BCOV=[
 ["#1b2f4a","#0b1728","#f2703f",'<rect x="170" y="52" width="110" height="74" rx="6"/><path d="M170 58l55 38 55-38M170 126l40-34M280 126l-40-34"/><circle cx="225" cy="98" r="11" class="cf"/>'],
 ["#2a2f3d","#121521","#c9ccd4",'<path d="M200 70h36v18l10 14v32h-56v-32l10-14z"/><path d="M214 60h8v10h-8z"/><path d="M262 116q6 -16 0 -26q-6 10 0 26z" class="cf"/><path d="M120 140h50M160 132l10 8-10 8"/>'],
 ["#3a2a1f","#140f0b","#e6b04a",'<circle cx="225" cy="90" r="38"/><circle cx="225" cy="90" r="30"/><path d="M212 104l13-30 13 30M217 94h16"/><path d="M120 128h70M126 118h70M132 108h70"/>'],
 ["#4a3420","#1a120b","#f2c46b",'<circle cx="250" cy="64" r="18" class="cf"/><path d="M110 150q50 -40 100 -10t120 -20M110 136q60 -30 120 -4t110 -16"/>'],
 ["#123a46","#0a1a22","#f2d98a",'<path d="M218 140l8 -72h12l8 72z"/><path d="M222 68h20v-10h-20z"/><path d="M242 62l46 -18M242 66l46 10M222 62l-46 -18M222 66l-46 10" class="fb"/><rect x="168" y="36" width="128" height="116" rx="4" stroke-dasharray="3 4"/>'],
 ["#2c3f2a","#0f170e","#9ad08a",'<circle cx="225" cy="92" r="40"/><path d="M225 46v92M179 92h92"/><path d="M225 56l8 36-8 36-8-36z" class="cf"/><path d="M262 50l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" class="cf"/>'],
 ["#1e3550","#0a1626","#7fd3c4",'<path d="M120 150l40 -46h120l40 46z"/><path d="M234 104v-40"/><path d="M226 64h16"/><path d="M220 56q14 -14 28 0M212 48q22 -22 44 0M204 40q30 -30 60 0" class="fb"/>'],
 ["#2b2350","#100c22","#b9a6ff",'<path d="M110 150l40 -60 30 40 40 -70 40 60 30 -30 30 60"/><path d="M150 90v-18M220 60v-18M280 90v-18"/><path d="M150 70q35 -40 70 -10M220 42q30 -10 60 30" class="fb" stroke-dasharray="4 4"/>'],
 ["#3d1f2a","#150a0e","#f08a8a",'<path d="M190 150v-62a35 35 0 0 1 70 0v62"/><rect x="208" y="104" width="34" height="28" rx="5" class="cf"/><path d="M214 104v-10a11 11 0 0 1 22 0v10"/>'],
 ["#22405e","#0b1828","#cfe3ff",'<path d="M140 120a16 16 0 0 1 28 -12a20 20 0 0 1 38 6a14 14 0 0 1 -2 28h-56a12 12 0 0 1 -8 -22z"/><circle cx="260" cy="54" r="2.5" class="cf"/><circle cx="290" cy="80" r="2" class="cf"/><circle cx="236" cy="40" r="1.8" class="cf"/><path d="M240 150q20 -14 40 0"/>'],
 ["#1f3b3b","#0b1616","#e7c9a0",'<path d="M206 150v-62q0 -24 20 -24t20 24v62"/><path d="M216 92h8M232 92h8M220 112h16"/><path d="M110 150q30 -8 60 0t60 0t60 0t60 0" class="fb"/>'],
 ["#1d3b26","#0a160d","#f2c46b",'<path d="M200 130h60v-24a30 30 0 0 0 -60 0z"/><path d="M230 76v-10"/><path d="M120 150q20 -60 50 -70M130 150q10 -40 40 -46M330 150q-20 -60 -50 -70" class="fb"/>'],
 ["#2e2a44","#110f1c","#f2a38a",'<rect x="160" y="54" width="90" height="100" rx="4" transform="rotate(-6 205 104)"/><path d="M176 80l58 -6M178 96l58 -6M180 112l46 -5" class="fb"/><circle cx="282" cy="70" r="22"/><path d="M282 48v44" class="fb"/>'],
 ["#3b2a1d","#160f0a","#f2703f",'<path d="M190 140h70l-6 -40h-58z"/><path d="M196 100q30 -14 58 0"/><path d="M260 112q16 0 16 12t-16 12"/><path d="M214 84q-8 -10 0 -20t0 -20M232 84q-8 -10 0 -20t0 -20" class="fb"/>']
];
function coverSvg(k,big){var c=BCOV[k%BCOV.length],id="bcv"+k+(big?"b":"");
 return'<svg class="bcov'+(big?" big":"")+'" viewBox="100 20 260 150" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Cover of Book '+(k+1)+'" data-testid="book-cover-'+k+'" style="--ca:'+c[2]+'"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c[0]+'"/><stop offset="1" stop-color="'+c[1]+'"/></linearGradient></defs><rect x="100" y="20" width="260" height="150" fill="url(#'+id+')"/>'
 +'<g class="bcov-st">'+[0,1,2,3,4,5,6,7].map(function(n){return'<circle cx="'+(110+((n*53+k*17)%240))+'" cy="'+(28+((n*37+k*11)%60))+'" r="'+(0.8+(n%3)*0.4)+'"/>'}).join("")+'</g>'
 +'<g class="bcov-m">'+c[3]+'</g><rect x="108" y="28" width="244" height="134" rx="6" class="bcov-f"/><text x="118" y="156" class="bcov-n">'+(k+1<10?"0":"")+(k+1)+'</text></svg>'}
