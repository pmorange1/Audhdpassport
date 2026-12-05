/* ---- Story canon layer (loads last) -------------------------------------------
   The base app tells the story twice: the chapters (chapters.js) and the courier
   letters on each postcard (BEAT, built up in original-index.html). This file makes
   the older layer follow memory/STORY_CANON.md:
     - letters that revealed Aldous early, opened the tin lid early or finished the
       tune early are rewritten (CANON_LETTERS)
     - mystery cards and Marlowe's clue notes unlock by where you are on the route,
       not only by clue count (canonGate), so a card cannot spoil a later book
     - the leg-3 reveal no longer names Aldous before Lusaka
     - the riddles are about the story instead of towels and combs
   scripts/check_story.cjs loads the built page and fails the build if any of this
   regresses. */
var CANON_LETTERS={
 "Istanbul":[3,"Kofi follows a trail of grey postcards across two continents in one ferry ride. 'Efficient,' he mutters, 'and rude.' At the end, a very small tea glass is engraved with two initials: A.V."],
 "Tbilisi":[3,"The visitor book gives only initials, A.V., in left-leaning ink. Kofi copies them into a fresh file and leaves the name line blank. 'Not yet,' he says. 'A name should be earned, not guessed.'"],
 "Yerevan":[0,"Marlowe's handwriting, smaller than usual: 'I am writing this on a mountain, which is the worst place to write. The ink freezes and the letters shiver. I think about an old friend. He would have hated the cold and loved the quiet.'"],
 "Beirut":[2,"Priya decodes the Department's letters. They are copied from Marlowe's drafts, trimmed so every kind sentence sounds like an order. 'Whoever signs A.V. is not inventing anything,' she says. 'Just editing out the joy.'"],
 "Sana'a":[5,"Under the cream envelope is a second note, unsigned, in left-leaning ink: 'I am not your enemy. I was exhausted for thirty years and decided nobody else should be.' It is the first honest sentence the Department has sent. Kofi files it under 'Complicated'."],
 "Cairo":[6,"Lucía sits you down with soup and an old photograph: Marlowe and a young man, laughing, both in identical grey coats. His face is half folded out of the picture. 'He was not always grey,' she says. 'He just got tired of being the only colour in the room.'"],
 "Dakar":[3,"Kofi finally understands. Marlowe's route was never meant to stop A.V. Every stop is a conversation she did not get to finish. 'It is an invitation,' he says, 'not a trap. And the postage is outrageous.'"],
 "Port Louis":[7,"Sef plays the four notes and leaves the gap open. A gull lands on the empty beat. 'Best drummer I have had,' he says. 'Also the worst.'"],
 "Mumbai":[4,"Yuki calls from a lighthouse with news. Marlowe and Aldous built the Signal Towers together, years ago, to broadcast one message: 'You are allowed.' The Department has been switching them off, one by one."],
 "Islamabad":[2,"Now that she knows who built the towers, Priya cannot stop apologising to them. 'Sorry about the passwords,' she tells one. 'I did not know you could hear me.' The tower hums back. She decides to count that as a reply."],
 "Montevideo":[7,"Sef hears his four notes from an open window, and then, very faintly, something in the gap. He knocks. The room is empty and the kettle is warm."],
 "Havana":[7,"A train is waiting in the Americas. There is a ticket in Marlowe's handwriting and a note: 'He walks with you now. Offer him tea. Do not offer him advice.' Aldous reads it over Sef's shoulder and pours the tea himself. Sef offers the train a song. The train does not reply. Trains rarely do."],
 "Santo Domingo":[0,"Nearly there, I am told, by a pigeon who is never wrong about distance and always wrong about timing. Now that Aldous walks with you, do not argue the quiet out of him. Ask what it cost. Listening is the only map he has not read. A bag of biscuits waits at the door, no note. The pigeon has eaten the evidence."],
 "Kingstown":[7,"Sef plays the tune from the first note to the gap, and stops there, and waits. Somewhere a kettle clicks off. The gap holds. 'Nearly,' he says, and for once it sounds like good news."],
 "Bridgetown":[2,"Priya takes the biscuit-tin receiver apart to clean it and puts it back together with one piece left over: the lid. 'Never needed it,' she says. Kofi borrows it as a ruler for his maps. Nobody thinks about it again, which is exactly what Marlowe was counting on."],
 "Port of Spain":[6,"Aldous carries Lucía's pot all the way up the hill and will not hear of help. At the top he sets it down and stands very still. 'It has been a long time,' he says, 'since anyone let me carry something.'"],
 "Washington, D.C.":[6,"Lucía has made soup for fifty, and the grey coats come, one by one: twelve of them, the ones who came back. Aldous serves. 'I did not come to stop anyone,' says the first. 'I came because nobody ever asked what I needed.' Lucía hands her the biggest bowl."],
 "Halifax":[5,"Aldous unfolds a letter he has kept for years: Marlowe's reply to his resignation. 'Aldous, I loved the quiet in you. I only wished you would let it speak.' He reads it aloud, and for the first time the grey seal on his coat looks like a very small, very tired badge."]
};
var CANON_RID=[
 ["I travel the whole loop from the corner of an envelope. What am I?","A stamp."],
 ["I have a spout and a whistle, and the crew will not start a day without me. What am I?","A kettle."],
 ["I have four points, but the copy on Marlowe's watermark is missing one. What am I?","A compass."],
 ["I carry Marlowe's post, I am never in a hurry, and I refuse to discuss it. What am I?","A pigeon."],
 ["I am dated tomorrow and delivered today. What am I?","A postmark."],
 ["I am pressed in grey wax on letters that were kinder before. What am I?","A seal."],
 ["I hum in a cellar, keep appointments, and was mistaken for a tower. What am I?","A fridge."],
 ["I blink three long, two short, and it means: come in out of the wind. What am I?","A lighthouse."],
 ["I am the part of Sef's tune that is not there yet. What am I?","A gap."],
 ["I hold soup for strangers, and Lucía has one with its own postcode. What am I?","A pot."],
 ["I am chalked on walls, mostly rubbed out, and the one left always points east. What am I?","An arrow."],
 ["I am round, I once held biscuits, and Priya ate what was inside in year two. What am I?","A tin."],
 ["Forty of me were made to make everyone look the same. What am I?","A coat."],
 ["The Department's form has exactly one box. What word is beside it?","Normal."],
 ["In Bern I run six minutes and seven seconds behind, and nobody minds. What am I?","A clock."],
 ["I stand on a hill and hum, and Priya apologises to me. What am I?","A tower."],
 ["You arrive and are still on the way. What shape is the route?","A loop."],
 ["I have no route drawn on me, only a small x in London. What am I?","A map."],
 ["Kofi keeps me in a drawer and labels me Borrowed Kindnesses. What am I?","A file."],
 ["Tomas says there is always one more parcel. Which number is it?","The tenth."]
];
/* Early mystery cards rewritten so they can open in their own book without naming
   Aldous; later cards keep their full answers behind canonGate. */
var CANON_MYS={
 "The Grey Seal":"Pressed by someone who signs A.V., left-handed and always in a hurry. Kofi is also left-handed, which is why Kofi is annoyed.",
 "The Dark Towers":"Switched off by a careful, left-handed visitor who knew Priya's passwords. They were all snack names. Priya is mortified. Why it matters: someone's idea of quiet, and the reason Marlowe built the loop.",
 "The Hum":"Part fridge, part echo. The fridge holds a supply of grey ink. The echo is Yuki's lighthouse answering three long, two short. Why it matters: The grey ink writes Rule 1. Marlowe's answer is Rule Zero.",
 "The Postmark Dated Tomorrow":"Not an error. It is Marlowe's promise: she is always coming home tomorrow. She has been saying it for six years. Why it matters: a promise, written as a date, to someone she never stopped writing to.",
 "The Pigeon":"Marlowe's messenger, never a spy. It has delivered more post than Tomas and refuses to discuss it. Why it matters: It carries Marlowe's letters to whoever needs them most. Rule Zero, by post.",
 "The Biscuit Tin":"Empty, because Priya ate the biscuits in year two. Marlowe's note says only: 'Check the tin.' Priya has checked the tin. Twice. Why it matters: Marlowe never wastes a container.",
 "The Department of Appropriate Behaviour":"A tiny office with no door. Its forms have one box: Normal. Nobody has been seen leaving with an empty form. Its most junior clerk signs A.V. and is its most loyal customer. Why it matters: It enforces Rule 1.",
 "The Informant":"Someone has been copying Marlowe's letters. It is Tomas, by accident: he reads every parcel for quality control. The Department read them over his shoulder. Why it matters: It is how the Department learned where Marlowe was going.",
 "The Grey Coats":"Not a cult. A bulk discount. Someone at the Department bought forty coats and lent them out. Several people have forgotten they are wearing one. Why it matters: Rule 1, made wearable: everyone the same, nobody noticed.",
 "The Thermos":"A warm thermos at stops, labelled For the Next One. The pigeon refills it. The tea is not Marlowe's blend, and nobody knows whose it is. Why it matters: two people who never stopped sharing tea.",
 "The Early Bird":"This walker is always exactly one day ahead of you. It is why stops feel just missed, and why the parcels are already delivered. Why it matters: someone one day ahead, keeping the loop kind.",
 "The Wrong Direction":"The loop runs eastbound. The counter-walker runs west, checking that every candle on the road is still lit. Why it matters: someone walking backwards so nobody is ever left behind."
};
/* The stop a piece of text may be read at, from the canon's hard dates. */
function canonGate(t){
 t=String(t||"");var g=0;
 if(/Aldous|\bVane\b/.test(t))g=Math.max(g,114);                                /* named at Lusaka */
 if(/key under|under the (?:very good )?tea|found the key|padlock key/i.test(t))g=Math.max(g,150); /* tea opened after Book 9 */
 if(/\blid\b|last bar|final bar|last line of the tune/i.test(t))g=Math.max(g,217); /* the lid, Washington, D.C. */
 if(/in person|at the grey door|walks with you/i.test(t))g=Math.max(g,202);      /* Aldous walks along from Mexico City */
 return g;
}
function canonStop(){try{return where(S.km)}catch(e){return 0}}
(function(){
 if(typeof BEAT!=="undefined")Object.keys(CANON_LETTERS).forEach(function(n){BEAT[n]=CANON_LETTERS[n]});
 if(typeof MYS!=="undefined")MYS.forEach(function(m){if(CANON_MYS[m[0]])m[2]=CANON_MYS[m[0]]});
 if(typeof RV!=="undefined"&&RV[2]){
  RV[2].t="The Department is not a building. It is a person who signs only A.V., in a careful left-leaning hand. He believes quiet sameness is kindness, because masking nearly broke him. He is not trying to hurt anyone. He is trying to spare them.";
 }
 if(typeof UNL!=="undefined")UNL.forEach(function(u){
  if(/Clue ten\./.test(u[1]))u[1]="Marlowe's note: 'Clue ten. Priya will build something out of the biscuit tin. Ask her to keep every piece, even the ones she does not need.'";
 });
 if(typeof RID!=="undefined"){RID.length=0;CANON_RID.forEach(function(r){RID.push(r)})}
 /* Mystery cards (MYS) and clue notes (UNL) share thresholds; a threshold opens only
    once the walker has reached the latest canon stop of every entry that uses it. */
 function gateFor(t){var g=0;
  if(typeof MYS!=="undefined")MYS.forEach(function(m){if(m[1]===t)g=Math.max(g,canonGate(m[0]+" "+m[2]))});
  if(typeof UNL!=="undefined")UNL.forEach(function(u){if(u[0]===t)g=Math.max(g,canonGate(u[1]))});
  return g}
 if(typeof okTh==="function"&&!okTh._canon){var _ok=okTh;okTh=function(t){return _ok(t)&&canonStop()>=gateFor(t)};okTh._canon=1}
 if(typeof unlReady==="function"&&!unlReady._canon){var _ur=unlReady;unlReady=function(t){return _ur(t)&&canonStop()>=gateFor(t)};unlReady._canon=1}
 window.GPCanon={letters:CANON_LETTERS,gate:canonGate,gateFor:gateFor};
})();
