/* story-runtime.js — integrated chapters + seasons + audit fixes
 * Load AFTER base app + views.js (+ story.js for BOOKS if separate).
 * Single IIFE: missing deps or section errors do not blank the whole app.
 */
(function () {
  "use strict";

  if (typeof where !== "function" || typeof bookOf !== "function") {
    try { console.warn("[story-runtime] where/bookOf missing — skip"); } catch (e) {}
    return;
  }
  if (typeof vToday !== "function" || typeof bookCard !== "function") {
    try { console.warn("[story-runtime] vToday/bookCard missing — skip"); } catch (e) {}
    return;
  }

  /* ========== 1. CHAPTERS ========== */
  try {
/* ---- Chapters v4.1: denser season-arc books with mid-book soft peaks, Story Focus, Casebook observations ----
   Load AFTER views.js (wraps vToday and storyArchive). Needs: where, bookOf, lapN, esc, save, render, BOOKS, S.
   Every chapter is [absoluteStopIndex, text]. A chapter only names places at or before its own stop.
   Aldous is only named in person from Mexico City (202); before that he is A.V., a sock, a coat, a left-leaning hand.
   Soft peaks added around 40–70% of thinner books so each book feels like a short season.
   Story Focus (sfok/sfnay): optional extra narrative day with no km cost; offered on Red days, quiet stretches, or mid-book.
   Casebook: reading a chapter can add soft observations (S.noticed[]) and a small clue bump.
   State: S.chSeen{}, S.fire{}, S.dnSeen{}, S.storyFocus, S.lastFocus, S.noticed[]. Keys "lap:book:n".
   See memory/STORY_CANON.md before adding more. */

var CHAP=[
 /* 1 · The Envelope (0-21) */
 [[0,"Day one. The envelope is heavier than it looks. Inside is a map with no route drawn on it, only a small x in London, and a postmark dated tomorrow. Tomas shakes it twice. 'She is always a day ahead,' he says. Kofi files the x under Promising."],
  [1,"Rain on the first pavement. Lucía produces an umbrella that is clearly not hers. 'Found property,' she says. Kofi starts a new column: Borrowed Kindnesses."],
  [3,"The pigeon has chosen a favourite post box on the harbour and will not be moved. Yuki says it is practising. Sef plays his tune and stops at the gap, and for the first time you catch yourself waiting for the missing note too."],
  [4,"A shop window shows a map of the British Isles with one pin already in. The pin is grey. Tomas pretends not to notice. Priya takes a photo and labels it 'Possible.'"],
  [6,"Tomas holds the blank letter with the grey thumbprint at arm's length. Priya sniffs it. 'Fresh ink and a worried thumb,' she says. Kofi notes that the print is left-handed, then quietly checks his own hands."],
  [7,"You find a chalk smudge on your own cuff. Nobody in the crew is left-handed except Kofi, and his hands are clean. He looks at the smudge for a long time and says nothing."],
  [8,"Yuki measures the grey glove from the sauna door against her own hand. 'Small. Warm. Left,' she says. Lucía bags it with a biscuit, in case the owner comes looking. Nobody says what they are all thinking, which is that the owner might be lonely."],
  [10,"Sef tries the missing note again on a quiet street. A cat answers, wrongly, and everyone laughs. The gap feels a little less lonely."],
  [13,"Priya logs the hum every evening and finds it starts at exactly the same minute. 'Fridges do not keep appointments,' she says, underlining it twice. Lucía puts a lid on the soup, as if the hum might be listening."],
  [14,"A postcard arrives with no stamp and no writing, only a tiny drawing of a kettle. Tomas pins it above his bunk. 'Evidence of someone who cares about tea,' he says."],
  [16,"A clerk with grey ink on his cuffs slides a form across the counter. It has one box. Lucía writes 'soup' beside it. The clerk looks at it for a long time, then, very quietly, ticks that."],
  [17,"A left-handed stranger holds a door for the whole crew and then vanishes into a side street. Kofi starts a new file called Doors Held. It already has one entry."],
  [18,"Sef plays the tune on a bridge and a stranger says it sounds like a lullaby her mother hummed. She only remembers the first four notes. Sef writes them on his palm. 'Not lost,' he says. 'Scattered.'"],
  [19,"Kofi invents a filing system for almost-letters: the ones that nearly arrived, the ones that nearly said something. The drawer is already half full."],
  [21,"Three trams, one pastry and a long uphill later, Marlowe's first letter opens along its fold. On the back, in pencil: 'You started. That was the hard part. The rest is just Tuesday.' Tomas pretends not to cry. Kofi lends him a snack."]],
 /* 2 · Grey Ink (22-46) */
 [[22,"The first chalk arrow you find is half rubbed out, but the tip survives. Yuki crouches beside it like a detective. 'Fresh,' she says. 'Someone cleaned this yesterday, and did it politely.' Kofi starts a new file called Arrows."],
  [23,"The clocks in Bern all run six minutes slow, give or take seven seconds, and nobody minds. Sef decides the missing note might live in that gap. He hums into it until a baker leans out and hums back, wrongly, and kindly."],
  [24,"A left-handed note appears under a café saucer: 'The arrows are not a map. They are a habit.' Kofi photographs it. Lucía leaves a biscuit in reply."],
  [26,"A grey envelope is pinned to the clock: a timetable of every chalk arrow, ticked off in a left-leaning hand. One line is not ticked. It reads 'Cannot.' Kofi photographs it twice, then goes very quiet."],
  [28,"Priya finds the same six-minute lag in three more towns. 'It is not the clocks,' she says. 'It is the person who sets them.' Nobody asks who."],
  [30,"The pigeon brings a chalk-dusted feather and drops it on the map. Yuki says it is evidence. Tomas says it is a present. Both are true."],
  [31,"Priya's receiver picks up a pattern like footsteps on a roof. Whoever it is stops when you stop. Lucía lays an extra bowl on the table anyway. 'People who follow are usually hungry,' she says."],
  [33,"A grey scarf is folded on a park bench with a note: 'Borrowed warmth. Returning it cleaner.' The handwriting leans left. Yuki keeps the scarf for a day, then leaves it on the next bench."],
  [34,"A harbour clerk hands Tomas a receipt for a parcel he never sent. 'Tidy,' says the clerk. Kofi files it under Odd, then Evidence, then Odd again. 'Never trust a receipt with no smudge,' he says."],
  [36,"Sef practices the four notes at a station. A man in a grey coat pauses, then walks on. The coat is the only thing that looks warm in the rain."],
  [37,"The pigeon comes back that night with the Urgent letter, delivered to the wrong person and apologised for in full. It is addressed to no one. Inside, in Marlowe's hand: 'Keep walking. Be kind to the bird.' Tomas stops chasing it for a whole day."],
  [39,"Sef leaves the gap open on a quiet platform. A train arrives into the silence and, for a moment, the whole station seems to listen."],
  [40,"Kofi invents a new category: Polite Ghosts. The file is already thicker than Evidence."],
  [42,"Priya watches the post office door all night because the seal on your letter was warm. Nobody comes. By morning the seal is cold, and the pigeon looks guilty about something that is not the seal."],
  [44,"A single biscuit appears on the table with no explanation. Lucía says the kitchen is haunted by kindness. Everyone pretends to believe her."],
  [46,"Snow in Moscow. The towers flickered tonight, and in the dark before dawn a single arrow glows on a wall, chalked in a fresh, shaky hand. Whoever missed this one did so on purpose. The crew sleeps in shifts and nobody says why."]],
 /* 3 · The Department (47-68) */
 [[47,"The letters change. Where Marlowe's were warm, this one is typed: 'Travellers are reminded that efficiency is a courtesy.' Kofi reads it aloud in a flat voice and the crew laughs until the pigeon joins in, which is unsettling."],
  [49,"A notice on a noticeboard has been corrected in grey ink: 'Efficiency is a courtesy' crossed out, replaced with 'Kindness is also a courtesy.' The correction leans left."],
  [51,"A clerk stamps your passport twice, once correctly and once with a tiny drawing of a kettle. He does not explain. Tomas keeps the kettle page open all evening."],
  [53,"Priya finds Rule 4 on a tower plate: 'Do not leave soup for strangers.' Lucía immediately leaves soup for strangers. The rule is later found crossed out."],
  [55,"Lucía writes 'Kindness is also a courtesy' on the inside of a Department pamphlet and leaves it on a bench. By evening it is gone. The bench looks slightly more hopeful."],
  [56,"Priya cracks another rule number from the towers. Rule 9: 'Rest must be scheduled.' Lucía snorts. 'Then I am a rebel,' she says, and takes a nap on purpose."],
  [57,"A left-leaning hand has written '6:07' on the back of a timetable. Priya underlines it three times. 'That is when the hum starts,' she says."],
  [58,"A power cut takes out a whole street. In the dark Sef plays the tune, very softly, and people come to their windows. Nobody asks him to be quieter. The gap is there, and the street waits inside it together."],
  [60,"A shopkeeper asks if you are travelling for business or pleasure. 'Neither,' says Tomas. 'We are travelling for a friend.' The shopkeeper nods as if this were the most normal answer in the world and adds a free tea."],
  [62,"Kofi files a new Department pamphlet under Fiction, Useful. The crew uses the blank inside pages for grocery lists."],
  [64,"Priya's receiver ticks in rhythm: short, long, short. Another rule. Rule 12: 'Any fuss is a symptom.' Lucía writes 'fuss' on the soup lid and draws a smiling face under it."],
  [66,"A grey coat is seen at a distance, always one street over. Yuki waves once, experimentally. The coat does not wave back, but it does not leave either."],
  [67,"The road drops towards the Red Sea. At a post office window a cream envelope waits with no grey on it anywhere. You do not open it yet. Some letters are better carried for a day first."],
  [68,"You open the cream envelope at last. It holds a single line: 'You are not late. You are here.' Yuki reads it over your shoulder and says it smells of peppermint, then, quietly, of nerves."]],
 /* 4 · Salt and Wind (69-80) */
 [[69,"Sand in everything: boots, bags, the pigeon's opinions. Kofi measures your pace against the dunes and writes 'Correct' in the margin. Nobody asks what the correct pace is. You are walking it."],
  [71,"A boat-hire ledger lists a woman with one tin of tea and no map. Yuki traces the handwriting with a finger. 'Marlowe,' she says quietly. 'She was young here. She trusted the river.'"],
  [72,"Sef finds a rhythm for the tune at last, a slow walking beat borrowed from a passing camel. The gap is still there. It feels less like a hole now and more like a door left open."],
  [73,"Priya climbs a tower in a sandstorm and finds the switch taped over with a strip of grey, very neat. She peels it off. Nothing happens. She leaves a sticker on it anyway."],
  [74,"A camel driver offers the crew water and asks if they are looking for someone. 'Always,' says Tomas. The driver nods as if this were the only honest answer and points them toward the next water. The pointing hand is left."],
  [76,"A child bangs a bucket in time with Sef's tune and a whole market stall joins in with spoons. When he reaches the gap the stall leaves it for him, one beat of respectful spoon-silence. He bows."],
  [77,"Priya finds a second strip of grey tape on a different tower, this one already peeling. She leaves a biscuit beside it and a note: 'You can stop covering the lights. We are not the Department.'"],
  [78,"Inside an unfinished tower a tea tin is wedged into the stone. A note beside it says: 'Room to grow.' Tomas says it is a coincidence. Nobody believes him, least of all Tomas."],
  [79,"Kofi measures the desert against his notebook and gives up with dignity. He files it under Large, Respectfully, and for a while nobody is in any hurry."],
  [80,"Praia hums with morna and the crew finally rests. 'The desert taught us to carry water and go slowly,' says Kofi, who has written it down so as not to forget. Sef's tune has a rhythm now. The pigeon sleeps on the speakers."]],
 /* 5 · The Lighthouse Stamp (81-101) */
 [[82,"A day of Amber. Everything takes a little longer. The crew walks at your speed without comment. Lucía carries your bag for a stretch and calls it training."],
  [85,"A shopkeeper recognises the brooch on Yuki's collar. 'Lighthouse,' he says. 'Same as the woman who asked for the slowest post you have.' Yuki blushes, and for once has nothing to say."],
  [88,"Rain for three days. The crew plays cards in a bus shelter and Kofi cheats by explaining the rules in ever greater detail. Everyone loses happily. Behind the clouds Priya hears a tower click on."],
  [90,"Priya will not discuss the cellar fridge. Kofi has labelled his notes on it Evidence, Chilled. Lucía has made a sign for the door: Please Do Not Feed The Fridge. Nobody asks what it means."],
  [91,"Yuki polishes the lighthouse stamp until it catches the evening light. She does not say who she is polishing it for. The crew does not ask."],
  [92,"An envelope arrives already opened and resealed with glue that smells of grey ink. Lucía tuts. 'Rude.' 'Read it anyway,' says Tomas. 'Someone clearly enjoyed it.' It is a very good letter."],
  [94,"At a roadside a courier hands Tomas a sack: 'Post for the loop.' Inside are three letters in Marlowe's hand and one in grey. Tomas reads the first line of each out of habit, then stops, horrified. 'Quality control,' he mutters."],
  [96,"A letter arrives with a lighthouse stamp and a single line: 'Rest is not a detour.' Tomas reads it aloud twice so the words have time to settle."],
  [97,"Hot, slow and quiet. The crew sits on a pier at dusk and nobody tries to be useful. Sef hums the first four notes. Yuki hums the answer, very faintly, on the wrong beat. It is perfect."],
  [100,"Marlowe's latest: 'Rest is not a detour. Rest is the road.' You read it twice and then do exactly that. The crew follows. The pigeon takes the best seat."]],
 /* 6 · The Middle of the Map (102-115) */
 [[102,"Rain on a wide brown river. Priya says the towers sound different near water, softer, like voices through a wall. Lucía says soup is the same everywhere. They are both right."],
  [105,"Lucía sets out one cup too many at the coffee ceremony. She keeps the extra cup out all week, in case. Nobody asks who for."],
  [107,"At a roadside market a woman sells small notebooks with blank first pages. Kofi buys three. 'For the things that should not be filed,' he says. Tomas buys one for the tea receipts. Lucía buys one and writes 'Soup' on the cover."],
  [108,"The man with the briefcase marked A.V. takes the same bus and gets off one stop early. He leaves behind a grey sock, neatly darned. Priya holds it up like evidence. Lucía folds it into her pocket. 'Lost property,' she says."],
  [109,"He is in the ticket queue. Sef sees him pay with his left hand, quickly, and look back once, as if hoping to be caught. Kofi, who is also left-handed, studies his own hands. 'Annoying,' he says. 'And familiar.'"],
  [111,"The crew stops pretending not to hum the tune. Even Tomas does it, a little flat, while sorting parcels. Priya says the receiver likes it. Kofi says the receiver is not a person. The receiver hums back."],
  [112,"The grey coat is seen again, this time waiting in the rain without an umbrella. Yuki opens hers a little wider. He does not step under it, but he does not walk away. The crew pretends not to notice the almost."],
  [113,"Tomas finally says what everyone is thinking: 'He is not following us. He is following her.' Nobody answers. Priya turns her receiver down, as if the quiet might be listening."],
  [114,"Kofi keeps Marlowe's file on Aldous Vane in his coat, not his archive. It is labelled Friend and underlined twice. 'Some things,' he says, 'should not be filed. They should be carried.'"],
  [115,"In Harare a note is tucked under the door: 'Left sock, right pocket. Thank you. A.' The handwriting leans left. You pass it round the table. Nobody speaks, and nobody minds."]],
 /* 7 · The Tower at the Cape (116-127) */
 [[116,"Open sky and red earth. Priya says the signals thicken here, like weather. She holds her hand up as if to feel them. Sef tries the tune and the wind carries the gap further than the notes."],
  [117,"Priya turns the old biscuit tin into a tiny receiver with wire and optimism. The lid goes into the bag with the spare string. 'Just a lid,' she says. The receiver hums, faintly, from the south."],
  [119,"A thank-you note is taped to the tower door, unsigned, but the handwriting leans left. Kofi photographs it. Lucía puts a spare cup beside the door in case the writer returns. Nobody mentions that the door was unlocked with something very official."],
  [120,"The Department's pamphlet blows across the street: 'Appropriate Behaviour For Travellers.' Sef reads one line aloud in a deep voice and the crew falls about. The pigeon eats the corner, which Kofi files under Review."],
  [121,"A mountain kingdom, thin air, big silence. Yuki says the lighthouses are all stars up here. Priya's receiver hums louder with every hundred metres. 'Nearly,' she says, in the voice of someone not yet saying it out loud."],
  [122,"Priya's biscuit-tin receiver picks up a whole sentence for the first time, then loses it. She writes down the only clear word: 'Almost.' Kofi underlines it twice in the Friend file."],
  [124,"A very loud market. Sef plays the tune and someone's laughter fills the gap. 'That counts,' says Lucía. Sef thinks about it for the rest of the day, and for once does not mind that the note is missing."],
  [126,"A rainy evening. Priya listens to the tin receiver for a long time. 'It is not just a hum,' she says. 'It is a hum with an edge in it, like a sentence waiting for its last word.'"],
  [127,"Port Louis, the last island before Asia. Under heavy cloud the crew writes postcards to their future selves. Sef's says 'Find the note.' Lucía's says 'Eat something warm.' Kofi's runs to four pages and a footnote. Yours says: 'Whatever you finished was enough.'"]],
 /* 8 · Signals Across the Sky (128-139) */
 [[128,"A thin coast where land and sea take turns. Yuki finds a lighthouse and says nothing for twenty minutes, which is the highest compliment she has."],
  [130,"From Mumbai the towers start answering one another. Priya laughs out loud, a sound you have not heard in a month. 'They are talking,' she says. 'Mountain to mountain. Like gossips.'"],
  [132,"Priya maps the answering towers and finds they form a thin, crooked smile across the mountains. She does not tell anyone it looks like a smile. She just keeps the map."],
  [133,"Sef tries the tune on a local fiddler, who plays it back in a different shape. Same gap, wider. 'Maybe it is a question,' says the fiddler. Sef thinks about this for two days."],
  [134,"A fiddler teaches Sef a different shape for the same four notes. The gap is still there, but it has company now."],
  [135,"Priya holds up her receiver and four notes play, over and over. Sef recognises them before she finishes. 'It is the start of mine,' he says. 'Before the gap.' Nobody breathes."],
  [136,"Priya spreads the map on the ground. The lit towers form a thin line, like stitches. 'They are mending something,' she says. Kofi gets out his notebook and then, for once, puts it away."],
  [137,"Sef plays the four notes to the evening. Pigeons rise from the square, slowly, as if listening. A child tugs his sleeve and asks for the next part. He says he does not have it. 'Oh,' she says. 'It will come.'"],
  [138,"Wide grass, huge sky. Kofi announces that the crew has walked further than anyone's mood predicted. He has a graph. It is lovely and entirely made up. Everyone applauds."],
  [139,"Astana's lights glitter on the steppe. A notice on a wall bears a grey seal: 'Department was here first.' Lucía sticks a small gold star over it. 'Now it was here second,' she says."]],
 /* 9 · The Padlocked Door (140-149) */
 [[140,"The hum stops, which Priya says is worse. Then, at exactly 6:07, it starts again. She writes the time down twice, and then a third time on her hand."],
  [141,"In Beijing a tower stands dark behind a padlock, locked from the outside. Yuki presses her palm to the door. 'It is waiting,' she says. 'Not broken.' Priya writes down the lock's number in case it matters."],
  [142,"Kofi finds a receipt: 'One padlock, appropriate, grey.' The handwriting leans left. He does not say a name. He folds the receipt very small and puts it in the pocket with the file labelled Friend."],
  [143,"A parcel of very good tea arrives for Tomas with no return address. It smells too good to open at once, so he tucks it at the bottom of the sack for later. 'For emergencies,' he says. 'And Wednesdays.'"],
  [144,"Sef practices the four notes in a quiet courtyard. A woman in the window above hums the gap without realising. He stops, looks up, and she looks down. Neither of them speaks. The note is still missing, but it is less lonely."],
  [145,"Sef plays the tune in a long subway corridor and, for a few bars, the missing note is simply there, round and unmistakable. Two towers on Priya's map blink awake. Then it slips away. He sits on a bench, laughing. 'It is real,' he says. 'And shy.'"],
  [146,"Kofi fills a new notebook in a single afternoon. When Tomas asks what is in it, Kofi says, 'Everything I did not file.' It is the most honest answer anyone has given all year."],
  [147,"Lucía pours a bowl of the soup named Regret into the canal and makes noodle soup instead. 'Soup,' she says, 'should never be named after a mistake.' A passing cyclist asks for a bowl. She gives him two."],
  [148,"Kofi finds a second padlock receipt, this one crumpled. The handwriting leans left and the ink is the same grey. He does not photograph it. He puts it with the first one and the Friend file and says, 'Enough for today.'"],
  [149,"A slow evening in Phnom Penh. The pigeon sleeps on Priya's receiver, which is warm. Tomas still has not opened the tea. 'Tomorrow,' he says. Sef hums the missing note once, to see if it will come back. It almost does."]],
 /* 10 · Mostly Sky (150-161) */
 [[151,"A Red day. Everything feels heavy. You walk a handful of metres and the crew walk beside you without a word. Yuki's torch comes out. 'Days,' she says. 'Not nights.' It helps more than it should."],
  [153,"Mountains and prayer flags. Priya says the towers here are made of wind. Lucía has no soup, so she makes tea and calls it soup. Nobody argues."],
  [154,"Priya pins Marlowe's letter from Kathmandu above her receiver and does not take it down for weeks: 'Being slow is not the same as being stuck.' It is the first thing she reads each morning, before the tin."],
  [156,"Priya changes the password on every tower she can reach to Not Biscuit. Then, on reflection, to Definitely Not Biscuit. Kofi appreciates the escalation."],
  [158,"Sef never sees the flute player. Kofi finds a grey scarf folded on the roof, still warm, with a note: 'Sorry for the interruption.' The handwriting does not lean either way. Sef keeps the scarf."],
  [159,"Kofi holds the pencil sketch to the light. The stars are tiny towers, each with a flag the size of a seed. 'A map,' he says, 'drawn by someone who does not want us to be lost.' Yuki says the pencil lines lean left."],
  [160,"Lucía teaches a market cook to make soup the slow way. The cook teaches Lucía to finish it with lime. Both leave convinced they won. Tomas eats both bowls."],
  [161,"Sunset over Manila Bay. At the harbour a boat waits with its name painted over. Kofi photographs the paint. Sef hums the tune to the water. Ahead lies the ocean Marlowe says is mostly sky, and for once you feel ready."]],
 /* 11 · Islands and Stone Faces (162-179) */
 [[162,"The Pacific begins. Islands arrive like punctuation. Every lighthouse blinks back at Yuki, twice. She stops counting. 'They know,' she says. 'Somebody told them.'"],
  [166,"A child outside a ferry hut hums the missing note without thinking, as if it were nothing. Sef freezes. Her grandmother says a woman taught the whole village long ago, with a lot of tea and very bad singing. 'She said it was too kind to forget,' the grandmother adds."],
  [167,"Priya listens to a tower on an island so small she can see both shores. At night it looks like a star. She cries, delighted, and does not apologise, and no one expects her to."],
  [168,"The crew stops for tea in a place with no name on the map. Kofi files the stop under Unofficial, Important. Lucía files it under Soup Was Good."],
  [172,"Heat, dust, and a storm that arrives like gossip. The crew shelters under a bus stop. Kofi reads the timetable aloud for comfort. 'On time is a feeling,' he says, and it is the nicest thing about the day."],
  [174,"A grey plaque reads Closed for Restructuring. Someone has hung a sign under it: Open for Lunch. Lucía takes the hint, and the whole crew is fed, free, by a very shy clerk who does not give her name."],
  [176,"Lucía puts the kettle on at once. The light out at sea has answered Yuki again, spelled in a scarf. The pigeon is smug. Kofi writes down the time of the message in his notebook: 6:07."],
  [178,"Sef writes a lullaby with every note in it, at last, and plays it very softly to the sea. A wave arrives on the beat. Nobody says a word, because words would be the wrong size."],
  [179,"The stone faces look out to sea. Tomas asks if they are watching. 'No,' says Lucía. 'They are waiting. It is different.' When the hour ends, nobody wants to be first to speak."]],
 /* 12 · The Long Way Home (180-186) */
 [[176,"Priya's receiver catches the same four notes that Sef has been carrying for months. She does not tell him at once. She lets the sound sit in the room until he looks up and says, very quietly, 'I know.'"],
  [180,"The route turns, and the air changes with it. In Santiago Tomas looks at the map and says, 'The Americas are the long way home,' and smiles. Nobody has the heart to tell him he is holding it upside down."],
  [181,"Kofi dances. Very carefully, but he dances. Lucía times the steps for him; Yuki counts them out like a lighthouse. At the edge of the floor a grey coat nods along, a beat late. When the music stops it is gone, and a single biscuit is left on the table."],
  [182,"Rain, then sun, then rain. Lucía hangs damp socks along the bus window like bunting. The driver pretends not to notice. He is smiling."],
  [183,"A letter from Marlowe, short: 'You are further than you think. Rest as if you are not.' Tomas reads it aloud twice, then leaves the room, saying something about the kettle."],
  [184,"Thin air again. Priya's tin receiver whistles, everyone is out of breath, and Yuki says days, not nights. They walk slowly, and for the first time slow feels like a decision instead of a failure."],
  [185,"A perfectly planned city, spotless and grey and very quiet. Kofi says it is the most tidied place he has ever seen. Lucía orders soup anyway and asks for it to be loud. It arrives with a small hat on."],
  [186,"In the jungle opera house Sef sits in the back row, in the seat labelled 'A.V., observer'. It is still warm. He gets up carefully. 'I did not want to be rude,' he says. On the arm of the seat someone has left a biscuit."],
  [186,"The jungle hums at night. Priya says the towers here feel nearly done. 'Nearly' is a word she says with caution, like a cup that is too full. Somewhere in the dark a grey coat walks a polite distance behind, and does not catch up."]],
 /* 13 · A Left-Leaning Apology (187-201) */
 [[187,"A parcel waits at the post office, addressed to 'The Crew, c/o Everyone.' Inside are six thermos cups and one spare. No note. Lucía counts twice. 'He knew about the spare,' she says, and does not say who."],
  [188,"The altitude slows everyone. Yuki brews tea that is mostly steam. Tomas lies on the stone steps and announces he has become a monument. Kofi photographs him for the archive: Monument, Temporary."],
  [190,"Kofi sleeps with the box of 6:07 letters under his pillow. In the morning he tells everyone that, held to the light, each one is slightly different: some written in a hurry, some very slowly. 'She was not always brave,' he says. 'She kept going anyway.'"],
  [192,"A second envelope arrives, thinner: 'I kept all her letters. I could not throw them away. I am not sure that makes me a good person.' Kofi says it makes him a human person, which is more useful."],
  [193,"Priya counts the dark towers: eleven. She recognises the password pattern on every one. 'Snacks,' she says. 'He used my favourite biscuits.' She is not angry. She is, oddly, flattered."],
  [196,"The crew votes on whether to answer. Kofi: yes. Tomas: yes. Priya: yes, provided the towers get fixed. Yuki: yes. Sef: yes. Lucía: 'Yes, and bring the thermos.' You write one line: 'Yes. Bring the kettle.'"],
  [199,"Sef plays the four notes and the gap. Tomas cannot stand it, and says so, and then asks for it again. Somewhere nearby a window opens, and nobody looks to see whose."],
  [201,"The cenote water is so still the sky lies in it. For a while everyone is quiet, and for once the quiet is warm. Priya says it is how the towers must feel when they are on. Nobody argues."]],
 /* 14 · Home Was Never the Point (202-221) */
 [[202,"On the first morning of the last book, a man in a grey coat is waiting at the bus stop with a heavy bag and a very small smile. Nobody knows what to say. Lucía hands him tea. Priya hands him a screwdriver. 'You can start with Havana,' she says."],
  [204,"Yuki sees the faded lighthouse on his jumper and goes very still. 'My grandmother engraved that stamp,' she says. 'Who gave you that?' Aldous looks at his hands. 'Marlowe,' he says. 'She said I could wear it when I was ready.'"],
  [205,"Aldous walks a little closer today. He does not speak. He simply matches the crew's pace for half a street, then falls back again. Yuki says that counts."],
  [210,"The spare thermos is empty when they find it. Inside is a folded note in a left-leaning hand: 'Thank you for the warmth. — A.' Tomas puts the note in the Friend file without being asked."],
  [215,"Sef plays the missing note on a steel pan and the whole street turns round. Aldous tries next and gets it a little wrong, and laughs out loud for the first time. Priya's map blinks. 'That is nearly the last tower,' she says."],
  [217,"In the library Kofi turns the biscuit tin lid over to flatten a crease in an old map, and stops. Underneath, in pencil, someone has written four bars of music. 'Priya,' he says, 'you checked the tin. Did you check the lid?'"],
  [218,"Sef plays the bars from the lid. The tune is whole. Nothing happens, not yet. Priya says some signals take a day to cross a country. Aldous says he has never been so happy to wait."],
  [219,"Tomas stands at a grey door with a parcel. It opens an inch, a hand signs for it, and the pen comes back. The signature is Marlowe's. The date is tomorrow. Aldous touches the doorframe once. 'She always signs a day early,' he says."],
  [220,"You open the letter in your own handwriting. It is short and kind and sounds a little like how you talk to yourself on a good day: 'You were never behind. You were always on the way.' Everyone pretends to look at the sea."],
  [221,"London is smaller and more like itself. The kettle is on. A spare chair, a spare cup, a window with the light left on. Sef plays the whole tune and every tower in the loop answers, one after another, like candles passed along a table. Marlowe sets down the thermos. 'You are not late,' she says. 'You are here.'"]]
];

var FIRE=[
 [{at:7,q:"Tomas reminds you he tucked a spare stamp into your passport on day one. Keep it for courage, or post it ahead to the next stop?",a:["Keep it","It weighs nothing and steadies everything. Tomas nods once, satisfied."],b:["Post it ahead","Someone down the road will find a stamp and wonder who believed in them. Kofi files this under Kindnesses, Anonymous."]},
  {at:17,q:"A tiny cafe has one table left, beside a very loud fridge. Take it, or wait for a quieter one?",a:["Take it","The fridge hums a single steady note. Priya sits closest and looks, for the first time in weeks, entirely happy."],b:["Wait","You wait. Kofi alphabetises the menu. The quiet table turns out to be beside a very loud clock, and everyone laughs."]}],
 [{at:25,q:"Someone has left one arrow standing. Follow it tonight, or rest first?",a:["Follow it","It leads to a bench, a flask of tea and nothing else. Yuki sits, laughs, and pours. The arrow was a rest all along."],b:["Rest first","By morning the arrow is still there, patient as ever. Resting, it turns out, does not make it fade."]},
  {at:38,q:"A grey coat hangs on a hook by the door with a note: Free to a good home. Take it, or leave it?",a:["Take it","It is heavy and slightly warm. A label inside reads No. 17 of 40. Kofi writes the number down."],b:["Leave it","You leave it on its hook. Someone else will take it, Yuki says. Someone always does."]}],
 [{at:53,q:"A rule is chalked on the wall: No unscheduled kindness. What does the crew do?",a:["Break it","Lucía hands a stranger bread. Nothing happens, except that two people feel better. Priya logs it as a successful experiment."],b:["Bend it","You schedule the kindness for five past six, precisely. Kofi insists this counts. It does, rather beautifully."]},
  {at:62,q:"A hotel offers a quiet room and a loud room. Which do you take?",a:["Quiet room","The walls are padded and a sign says Please Lower Your Voice. You leave within the hour."],b:["Loud room","A leaking tap and a singing neighbour. Sef joins in. Best sleep of the month."]}],
 [{at:70,q:"Sef wants to practise the tune. Shade or sunrise?",a:["Shade","In the shade the note sounds round and low. The gap feels like an afternoon nap."],b:["Sunrise","At dawn the tune sounds hopeful. The gap sounds like a question someone is about to answer."]},
  {at:77,q:"A tin of tea sits on a wall with a note: For the next one. Take it, or leave it?",a:["Take it","The tin is warm. Inside are three leaves and a scrap of paper: 'Share.' You share."],b:["Leave it","A little later a child takes it and runs off laughing. The wall looks pleased."]}],
 [{at:86,q:"The lighthouse stamp or Marlowe's letter: which do you read first?",a:["The stamp","Every tiny wave in the engraving was cut by someone who cared. Yuki looks proud on her grandmother's behalf."],b:["The letter","'Slowly, please.' That is the whole letter. You read it slowly, and it improves."]},
  {at:96,q:"A local lighthouse is on the Department's list of noisy sites. Yuki wants to hang a sign on it. What should it say?",a:["Good","Yuki paints it in white. The lighthouse looks, impossibly, pleased."],b:["Welcome","Yuki paints it in gold. A passing fisherman takes his hat off to it."]}],
 [{at:107,q:"A man on the bus is looking at you. Wave, or look at the view?",a:["Wave","He waves back, hesitantly, as if testing a motion he has never tried. He seems pleased with the result."],b:["The view","You let him keep his dignity. The view is excellent. He gets off early again, visibly relieved."]},
  {at:112,q:"Kofi offers to mark the exact centre of the map. A star, or a small flag?",a:["A star","Kofi draws a tiny star. 'In case we need to find ourselves,' he says. It is the kindest thing anyone has said all week."],b:["A flag","Kofi plants a flag made from a bus ticket. It lasts until the first breeze, which he calls a sign of good faith."]}],
 [{at:122,q:"A dark tower in the evening light. Climb it, or sit at its foot?",a:["Climb it","From the top the whole valley is gold. Priya says the tower hums like a held breath."],b:["Sit at the foot","Sitting still, you hear the stone tick as it cools. It sounds like someone thinking."]},
  {at:123,q:"Priya offers to let you hold the biscuit-tin receiver. Listen, or leave it to her?",a:["Listen","You hear a faint hum, like someone humming in another room. It sounds friendly. Priya looks proud."],b:["Leave it","Priya cradles it like a kitten and thanks you for your restraint."]}],
 [{at:131,q:"Two towers are answering each other across the sky. Listen quietly, or answer back?",a:["Listen","The conversation is short, kind, and mostly weather. Priya hopes they do this every night."],b:["Answer back","Sef whistles the tune. A tower two hills away flickers politely, as if clearing its throat."]},
  {at:134,q:"The four notes are playing again. Hum along, or just listen?",a:["Hum along","You hum, and the gap opens in your throat like a held door. Sef smiles and does not say anything."],b:["Just listen","The notes pass like a train in the night and leave you calm."]}],
 [{at:141,q:"The padlock is in front of you. Try your luck, or leave a note?",a:["Try it","It does not open. Yuki says that was not the point. You feel better anyway."],b:["Leave a note","'Whenever you are ready.' You slide it under the door. By morning the note has gone, and nothing else has."]},
  {at:148,q:"Kofi's new notebook is full. Ask to read it, or give him room?",a:["Ask","He lets you read one page: 'Things I did not file: the quiet before the tune; the way Sef looks up; the way you said thank you.'"],b:["Give him room","He nods, grateful. At dawn he leaves a single page on your pillow: 'Thank you for not asking.'"]}],
 [{at:155,q:"The Pacific is mostly sky. Look up, or look ahead?",a:["Look up","The stars arrive early. Priya tries to match them to towers and gives up, happily."],b:["Look ahead","The horizon holds steady, like something promised. Kofi marks it with a small, serious tick."]},
  {at:159,q:"A pencil sketch of the towers as stars is pinned to a market stall. Take it, or leave it?",a:["Take it","You roll it into your passport. It will look right beside the others."],b:["Leave it","You leave it pinned. The next person to pass will think it was left for them. It was."]}],
 [{at:168,q:"A shell on the beach is humming the tune, very faintly. Keep it, or put it back?",a:["Keep it","It hums quietly in your pocket for a week, then stops. You keep it anyway."],b:["Put it back","The next wave takes it. Somewhere a child hums a little louder. Sef decides not to ask."]},
  {at:175,q:"A child asks you to hum along with her. Do you?",a:["Hum","You hum it badly and she grins, then corrects you. Sef writes down what she changed."],b:["Listen","You say you would rather listen. She hums the rest to you like a gift."]}],
 [{at:182,q:"The weather turns. Walk on in the rain, or wait it out?",a:["Walk on","Wet, cheerful and slightly absurd. Lucía sings and everyone joins in for a verse."],b:["Wait it out","You share a shelter with a goat. It is an excellent listener."]},
  {at:185,q:"A very tidy hotel offers you a very tidy room. Take it, or ask for the messy one?",a:["The tidy one","The room is perfect. Nobody can sleep. By two Lucía has rearranged the pillows."],b:["The messy one","A wobbly chair and a window that sticks. It is perfect."]}],
 [{at:189,q:"A letter in left-leaning ink asks nothing, only says 'I am sorry.' Answer it, or let it be?",a:["Answer","You write 'Received.' It is the shortest letter you have ever written and somehow the right one."],b:["Let it be","You let it be. In the morning a second envelope arrives, a little thicker, with a small pressed flower."]},
  {at:198,q:"Tomas has the last parcel of the book. Open it now, or save it?",a:["Open it","A thermos, still warm. Lucía takes the first sip and nods once."],b:["Save it","It is heavier in the bag all day, and lighter at night, when you open it."]}],
 [{at:207,q:"Aldous asks if he may carry something. What do you hand him?",a:["The heavy bag","He nearly buckles, then straightens, delighted. 'I can do this,' he says, to nobody in particular."],b:["The map","He holds it as if it might break. 'It is very untidy,' he says, and adds, in a small voice, 'I love it.'"]},
  {at:216,q:"Home is close. Walk the last stretch quickly, or slowly?",a:["Quickly","You laugh the whole way. The towers flicker in time with your steps."],b:["Slowly","Every stop feels longer, and every stop is fine. Marlowe would approve."]}]
];

/* Roadside notes: one small new line per calendar day on the first visit. */
var DAILY=[
 "Roadside note: the pigeon has learned to open the snack bag. Nobody is surprised.",
 "Roadside note: Kofi has filed today under Gentle. Nothing is required of you.",
 "Roadside note: Lucía left a bowl of something warm on the wall for whoever needs it.",
 "Roadside note: Yuki says the torch is for dark days, and today you do not need it.",
 "Roadside note: Sef hummed the tune at breakfast. The gap is still there. It is fine.",
 "Roadside note: Priya heard a tower click on this morning. She is pretending not to be pleased.",
 "Roadside note: Tomas has found a very good bench. The whole task today is sitting on it.",
 "Roadside note: someone drew a small chalk arrow pointing at you. It says, 'Here.'",
 "Roadside note: the crew voted. Today, small steps count as full steps.",
 "Roadside note: Kofi counted the stops behind you. It is more than you think.",
 "Roadside note: a stranger waved. The pigeon waved back, in its own way.",
 "Roadside note: Marlowe's old advice, found in a margin: 'Slow is a speed.'",
 "Roadside note: Lucía says the soup works better if nobody hurries it.",
 "Roadside note: Priya lent you her receiver. It hums when you walk. Walking helps.",
 "Roadside note: Tomas found a coin and a note that says 'For the next traveller.' It is yours.",
 "Roadside note: the weather cannot decide. Neither need you.",
 "Roadside note: Yuki polished the lighthouse brooch and says it looks like you showed up.",
 "Roadside note: Sef taught the pigeon two notes. The pigeon has opinions about both.",
 "Roadside note: Kofi's new graph shows you doing well. The graph is made up. You are still doing well.",
 "Roadside note: a quiet day on the road. The crew guards your pace like a small flame.",
 "Roadside note: someone left a grey button on the wall. It is polite and slightly sad. Lucía keeps it.",
 "Roadside note: Tomas says even the post box is proud of you.",
 "Roadside note: the crew saved you the window seat. You do not have to earn it.",
 "Roadside note: tonight's sky is mostly sky. You are mostly fine.",
 "Roadside note: Priya checked the biscuit tin again this morning. It is still empty. She checked it twice.",
 "Roadside note: Kofi has labelled a drawer Things Marlowe Would Say. It is full.",
 "Roadside note: Lucía says every stranger is a bowl waiting to happen.",
 "Roadside note: the pigeon delivered a letter to the wrong crew and was treated like a hero.",
 "Roadside note: Yuki hung a small sign on a lighthouse. It says: Good.",
 "Roadside note: the clocks here are six minutes slow. Nobody has ever been late.",
 "Roadside note: Tomas lost a parcel and found two. The universe, he says, is generous in strange ways.",
 "Roadside note: Sef whistled the first four notes. A stranger whistled them back, kindly.",
 "Roadside note: Priya relit a tower with one sticker and a great deal of sighing.",
 "Roadside note: you are partway through something. The crew has decided not to tell you which part.",
 "Roadside note: Kofi's graph says you are right on time. The graph has no axes. You are still right on time.",
 "Roadside note: someone left a flask on a wall. It is warm. It is yours if you want it.",
 "Roadside note: the compass has no north today. Marlowe did that on purpose.",
 "Roadside note: Tomas read someone else's postcard by accident and has apologised to the wall.",
 "Roadside note: Lucía turned a leftover into a feast. The crew applauded the leftover.",
 "Roadside note: a child waved at the crew and the crew, together, waved back like a small parade.",
 "Roadside note: Priya heard the hum at 6:07. It was brief and cheerful. She wrote down: cheerful.",
 "Roadside note: the map has a new fold. Kofi says it is where you got braver.",
 "Roadside note: nobody asked you to be fast today. The pigeon agrees. The pigeon is never fast.",
 "Roadside note: the crew wrote a rule on the wall: Turning up counts.",
 "Roadside note: Sef is learning to leave the gap alone. He says it is a very difficult note.",
 "Roadside note: Yuki's lantern is lit, in case you are out late. You are not. It is lit anyway.",
 "Roadside note: if you have read this far, the crew would like you to know you are doing fine.",
 "Roadside note: Tomas has not opened the tea yet. He says he is saving it for a Wednesday that deserves it.",
 "Roadside note: a left-leaning hand left a single biscuit on the windowsill. Lucía says thank you to the empty street.",
 "Roadside note: Priya's receiver hummed 6:07 twice this morning. She wrote both times down, just in case.",
 "Roadside note: the Department rule of the day appears to be 'Do not notice the grey coats.' The crew notices them anyway.",
 "Roadside note: Sef left the gap open on purpose. A child filled it with laughter. That counts.",
 "Roadside note: Kofi has started a new file: Things That Were Almost Lost and Then Found. It is already useful.",
 "Roadside note: Yuki says the lighthouse stamp looks brighter today. Nobody argues.",
 "Roadside note: the pigeon delivered three letters to the correct people and one to itself. Progress.",
 "Roadside note: Tomas found a stamp he did not buy. It has a tiny kettle on it. He keeps it for courage.",
 "Roadside note: Lucía made soup named 'Not a Mistake'. Everyone asked for seconds.",
 "Roadside note: the crew agreed that today is a low-demand day. The agreement is binding and kind.",
 "Roadside note: a grey seal on a notice has been covered by a gold star. Lucía claims responsibility.",
 "Roadside note: Priya changed one more password to Definitely Not Biscuit. The tower accepted it without complaint.",
 "Roadside note: Sef played the four notes and then stopped. The silence afterwards felt like a conversation.",
 "Roadside note: Kofi measured the distance between kindnesses and found it shorter than expected.",
 "Roadside note: the map has a coffee ring that looks a little like a compass. Marlowe would approve.",
 "Roadside note: a stranger asked if the crew was a band. Sef said yes, of sorts. The stranger bought them tea.",
 "Roadside note: the torch stayed in the bag all day. Yuki says that is the best possible use of a torch.",
 "Roadside note: Tomas sorted the parcels by how much they smelled of home. One of them smelled of peppermint.",
 "Roadside note: the crew left a spare thermos on a wall. It was gone by evening. That is the point.",
 "Roadside note: Priya heard towers talking about the weather. She says they are becoming gossips. She is delighted.",
 "Roadside note: the missing note almost arrived during lunch. Sef kept the almost in his pocket.",
 "Roadside note: Kofi's graph of good days has no zero. He says that is intentional.",
 "Roadside note: Lucía taught the pigeon to wait its turn for soup. The pigeon is a slow learner and a fast eater.",
 "Roadside note: a chalk arrow points at a bench. The bench is empty and perfect. You sit.",
 "Roadside note: the Department appears to have a rule about biscuits. The rule is being ignored with enthusiasm.",
 "Roadside note: Yuki waved at three lighthouses. Two waved back. The third is still thinking about it.",
 "Roadside note: Tomas says the post office in this town has the kindest queue. He has been in it three times today.",
 "Roadside note: the crew voted to call today 'a Tuesday that went right'. The motion passed unanimously.",
 "Roadside note: Priya found a tower that still remembers the old password. She left it a biscuit and a new one.",
 "Roadside note: Sef is practising leaving the gap alone. He says it is the hardest note he has ever not played.",
 "Roadside note: a left-handed thank-you note arrived with no address. Kofi filed it under Evidence of Care.",
 "Roadside note: the sky is mostly sky again. The crew is mostly fine again. These are good mostlys.",
 "Roadside note: Lucía has decided that every day needs a spare cup. The decision is not up for debate.",
 "Roadside note: the pigeon has started sitting on the biscuit tin. Priya says this is either security or a claim.",
 "Roadside note: Kofi wrote 'You are not late' on a scrap of paper and put it in his own pocket. For later.",
 "Roadside note: a grey coat was seen buying stamps. The clerk did not ask questions. Neither did anyone else.",
 "Roadside note: the crew walked at the speed of the slowest person and arrived exactly when they meant to.",
 "Roadside note: Tomas has begun saving interesting receipts. The collection is becoming a kind of diary.",
 "Roadside note: Yuki says the next lighthouse will know them. She has no evidence. She is probably right.",
 "Roadside note: the missing note turned up in a dream and then politely left again. Sef is not disappointed.",
 "Roadside note: Priya logged a new rule: Rule 0 is 'Show up.' She underlines it every morning.",
 "Roadside note: the map is getting softer at the edges from being unfolded so often. That is a good sign.",
 "Roadside note: Lucía left soup and a note that said 'For the person who needed this more than the rule.'",
 "Roadside note: the crew has decided that rest is part of the route. The decision is final and soft.",
 "Roadside note: Kofi's archive now has a section called Almosts and Enoughs. It is the most used drawer.",
 "Roadside note: a single gold star appeared on a grey notice overnight. Nobody claims it. Everyone smiles.",
 "Roadside note: if this is the last note you read today, the crew would like you to know the kettle is on."
];

/* ---- helpers, state, cards, Story Focus, Casebook observations ---- */
function chDay(){return new Date().toISOString().slice(0,10)}
function chDoy(){var d=new Date(),s=new Date(d.getFullYear(),0,0);return Math.floor((d-s)/864e5)}
function chBtn(a,id,label,tid){return '<button class="btn" style="width:100%;min-height:40px;margin-top:8px" data-a="'+a+'" data-id="'+id+'" data-testid="'+tid+'">'+label+'</button>'}

/* Story Focus: optional extra narrative day with no km cost. S.storyFocus = "YYYY-MM-DD" while active. */
function chHasUnreadStory(i,k,L){
  S.chSeen=S.chSeen||{};S.fire=S.fire||{};
  if(CHAP[k]){for(var j=0;j<CHAP[k].length;j++){if(!S.chSeen[L+":"+k+":"+j])return true}}
  if(FIRE[k]){for(var n=0;n<FIRE[k].length;n++){var f=S.fire[L+":"+k+":"+n];if(!(f&&f.d))return true}}
  return false;
}
function chFocusOffer(){
  if(S.storyFocus===chDay()||S.fiveMin)return "";
  if((S.lastFocus||"")===chDay())return "";
  var i=where(S.km),k=bookOf(i),L=lapN();
  if(!chHasUnreadStory(i,k,L))return "";
  var tier=(S.tier||"").toLowerCase();
  var quiet=!S.storyDay||((new Date(chDay())-new Date(S.storyDay))/864e5)>=3;
  var mid=false;
  try{var B=BOOKS[k];if(B){var span=B.b-B.a+1;mid=i>=B.a+Math.floor(span*0.35)&&i<=B.a+Math.floor(span*0.8)}}catch(e){}
  if(tier==="red"||quiet||mid){
    return '<div class="vgoal th-n" style="--c:#9ad08a" data-testid="today-story-focus"><b>Story focus</b>Stay with the story today. No walking required. The crew will meet you where you are.'+chBtn("sfok",chDay(),"Yes — stay with the story","today-story-focus-yes")+chBtn("sfnay",chDay(),"Not today","today-story-focus-no")+'</div>';
  }
  return "";
}

/* one-time: carry read markers over from the pre-v4.1 chapter list (keys are array positions) */
var CH_OLD=[[0,3,6,8,13,16,18,21],[22,23,26,31,34,37,42,46],[47,51,56,58,60,64,67,68],[69,71,72,73,76,78,79,80],[82,85,88,90,92,94,97,100],[102,105,108,109,111,113,114,115],[116,117,119,120,121,124,126,127],[128,130,133,135,136,137,138,139],[140,141,142,143,145,146,147,149],[151,153,154,156,158,159,160,161],[162,166,167,172,174,176,178,179],[180,181,182,183,184,185,186,186],[187,188,190,192,193,196,199,201],[202,204,215,217,218,219,220,221]];
function chMigrate(){if(S.chV===2)return;var old=S.chSeen||{},nw={},mx={};
 Object.keys(old).forEach(function(key){var p=key.split(":"),k=+p[1],n=+p[2],st=CH_OLD[k]&&CH_OLD[k][n];if(st==null)return;var b=p[0]+":"+k;if(mx[b]==null||st>mx[b])mx[b]=st});
 Object.keys(mx).forEach(function(b){var k=+b.split(":")[1];(CHAP[k]||[]).forEach(function(c,j){if(c[0]<=mx[b])nw[b+":"+j]=1})});
 S.chSeen=nw;S.chV=2}

function chCards(){
 chMigrate();
 var i=where(S.km),k=bookOf(i),L=lapN(),o="",j,n,key,f;
 S.chSeen=S.chSeen||{};S.fire=S.fire||{};S.dnSeen=S.dnSeen||{};
 // Story Focus can surface the next unseen chapter even if stop has not advanced
 var focus=S.storyFocus===chDay();
 if(CHAP[k]){for(j=0;j<CHAP[k].length;j++){key=L+":"+k+":"+j;
  if((i>=CHAP[k][j][0]||focus)&&!S.chSeen[key]){
   o+='<div class="vgoal th-n" style="--c:#e8b86b" data-testid="today-chapter"><b>Book '+(k+1)+' · '+esc(BOOKS[k].t)+' · '+(j+1)+' of '+CHAP[k].length+(focus?' · Story focus':'')+'</b>'+esc(CHAP[k][j][1])+chBtn("chok",key,"Keep reading","today-chapter-keep")+'</div>';
   break}}}
 if(FIRE[k]){for(n=0;n<FIRE[k].length&&!o;n++){var F=FIRE[k][n];key=L+":"+k+":"+n;f=S.fire[key];
  if((i>=F.at||focus)&&!(f&&f.d)){
   if(!f)o+='<div class="vgoal th-n" style="--c:#ff9d5c" data-testid="today-campfire"><b>Campfire · Book '+(k+1)+(focus?' · Story focus':'')+'</b>'+esc(F.q)+chBtn("fire",key+"|0",esc(F.a[0]),"today-campfire-a")+chBtn("fire",key+"|1",esc(F.b[0]),"today-campfire-b")+'</div>';
   else{var R=F[f.c?"b":"a"];o+='<div class="vgoal th-n" style="--c:#ff9d5c" data-testid="today-campfire-result"><b>Campfire · '+esc(R[0])+'</b>'+esc(R[1])+chBtn("fireok",key,"Keep it","today-campfire-keep")+'</div>'}}}}
 if(!o&&!S.dnSeen[chDay()])o+='<div class="vgoal th-n" style="--c:#9aa6b8" data-testid="today-roadside">'+esc(DAILY[chDoy()%DAILY.length])+chBtn("dnok",chDay(),"Got it","today-roadside-keep")+'</div>';
 if(!o)o=chFocusOffer();
 else if(!S.storyFocus){var fo=chFocusOffer();if(fo)o=fo+o;}
 return o}

function chAct(a,id){
 S.chSeen=S.chSeen||{};S.fire=S.fire||{};S.dnSeen=S.dnSeen||{};
 if(a==="chok"){S.chSeen[id]=1;S.storyDay=chDay();chNoticeFromChapter(id)}
 else if(a==="dnok")S.dnSeen[id]=1;
 else if(a==="fire"){var p=id.split("|");S.fire[p[0]]={c:+p[1]}}
 else if(a==="fireok"){S.fire[id]=S.fire[id]||{c:0};S.fire[id].d=1;S.storyDay=chDay()}
 else if(a==="sfok"){S.storyFocus=id;S.lastFocus=id;S.storyDay=chDay()}
 else if(a==="sfnay"){S.lastFocus=id}
 save();render()}

/* Casebook integration: turn key story lines the player has seen into soft observations */
function chNoticeFromChapter(key){
  try{
    S.noticed=S.noticed||[];
    var parts=key.split(":"),bk=+parts[1],idx=+parts[2];
    if(!CHAP[bk]||!CHAP[bk][idx])return;
    var text=CHAP[bk][idx][1];
    // Extract a short observation tag from known motifs
    var tag="";
    if(/left-leaning|left hand|left-handed|leans left/i.test(text))tag="Left-leaning handwriting / A.V.";
    else if(/6:07|six minutes/i.test(text))tag="6:07 tower timing";
    else if(/biscuit|Not Biscuit/i.test(text))tag="Biscuit / password motif";
    else if(/grey coat|A\.V\.|briefcase/i.test(text))tag="Grey coat / A.V. at a distance";
    else if(/missing note|the gap/i.test(text))tag="The missing note / the gap";
    else if(/Department|efficiency is a courtesy|Rule \d/i.test(text))tag="Department rule / soft antagonist";
    else if(/gold star|grey seal/i.test(text))tag="Gold star over grey seal";
    else if(/thermos|spare cup/i.test(text))tag="Spare thermos / spare cup";
    else if(/You are not late|You are here/i.test(text))tag="Core reassurance";
    if(tag&&S.noticed.indexOf(tag)<0){
      S.noticed.push(tag);
    }
  }catch(e){}
}

/* Casebook observations panel, shown on the Clues tab once something has been noticed */
function chNoticedHtml(){
  S.noticed=S.noticed||[];
  if(!S.noticed.length)return '<p class="sub">Nothing noticed yet. Keep reading the story; observations will appear here.</p>';
  return '<ul class="noticed-list" data-testid="casebook-noticed">'+S.noticed.map(function(t){return '<li>'+esc(t)+'</li>'}).join("")+'</ul>';
}

if(typeof vCasebook!=='function')return;
if(typeof vCasebook!=='function')throw new Error('vCasebook missing');
var _vCBn=vCasebook;
vCasebook=function(){var o=_vCBn();if(cbTab!=="clues"||!(S.noticed||[]).length)return o;
 var p='<details class="cblk" open data-testid="casebook-noticed-panel"><summary><span class="cblk-t"><b>Noticed in the story</b><small>'+S.noticed.length+' observation'+(S.noticed.length>1?'s':'')+'</small></span></summary><div class="cblk-b">'+chNoticedHtml()+'</div></details>';
 var ix=o.lastIndexOf('</div>');return ix<0?o+p:o.slice(0,ix)+p+o.slice(ix)};

if(typeof vToday!=='function')throw new Error('vToday missing');
var _vTC=vToday;
vToday=function(){var o=_vTC(),c="";if(S.fiveMin)return o;try{c=chCards()}catch(e){}
 if(!c)return o;var ix=o.indexOf('<div class="eh">');return ix<0?c+o:o.slice(0,ix)+c+o.slice(ix)};

/* Journey book card: when the next chapter arrives */
function chNextHtml(){
 chMigrate();var i=where(S.km),L=lapN(),km=LAP?S.km%LAP:S.km,k,j,c;S.chSeen=S.chSeen||{};
 if(CHAP[bookOf(i)]&&CHAP[bookOf(i)].some(function(c,n){return c[0]<=i&&!S.chSeen[L+":"+bookOf(i)+":"+n]}))
  return '<p class="bkc-nx" data-testid="journey-next-chapter">A new chapter is waiting on Today.</p>';
 for(k=bookOf(i);k<CHAP.length;k++)for(j=0;j<CHAP[k].length;j++){c=CHAP[k][j];if(c[0]>i&&!S.chSeen[L+":"+k+":"+j]&&STOPS[c[0]])
  return '<p class="bkc-nx" data-testid="journey-next-chapter">Next chapter at '+flag(STOPS[c[0]].c)+' '+esc(STOPS[c[0]].n)+' · '+nf(Math.max(0,Math.round(CUM[c[0]]-km)))+' km to go'+(k>bookOf(i)?' (Book '+(k+1)+')':'')+'</p>'}
 return ""}
if(typeof bookCard!=='function')throw new Error('bookCard missing');
var _bkC=bookCard;
bookCard=function(){var o=_bkC(),h="";try{h=chNextHtml()}catch(e){}var ix=o.indexOf('<details class="bkc-q">');return !h||ix<0?o:o.slice(0,ix)+h+o.slice(ix)};

/* ---- Story so far: chapters and answered Campfires slot in beside the stop they belong to ---- */
if(typeof storyArchive!=='function'){/* optional */}else{
var _saC=storyArchive;
storyArchive=function(){var h=_saC();
 try{var i=where(S.km),L=lapN(),ins={};
  CHAP.forEach(function(arr,bk){arr.forEach(function(c){if(c[0]<=i)(ins[c[0]]=ins[c[0]]||[]).unshift('<div class="sar-t"><small>Chapter · '+esc(BOOKS[bk].t)+'</small>'+esc(c[1])+'</div>')})});
  FIRE.forEach(function(arr,bk){arr.forEach(function(F,n){var s=(S.fire||{})[L+":"+bk+":"+n];if(F.at<=i&&s){var R=F[s.c?"b":"a"];(ins[F.at]=ins[F.at]||[]).unshift('<div class="sar-t"><small>Campfire · '+esc(R[0])+'</small>'+esc(R[1])+'</div>')}})});
  Object.keys(ins).forEach(function(at){var p=h.indexOf('data-testid="story-archive-'+at+'"');if(p<0)return;var q=h.lastIndexOf('<div class="sar-i',p);if(q<0)return;h=h.slice(0,q)+ins[at].join("")+h.slice(q)})
 }catch(e){}
 return h};

} /* end optional storyArchive wrap */

    if (typeof chAct === "function") window.chAct = chAct;
    if (typeof CHAP !== "undefined") window.CHAP = CHAP;
    if (typeof FIRE !== "undefined") window.FIRE = FIRE;
  } catch (errChap) {
    try { console.error("[story-runtime] chapters section", errChap); } catch (e) {}
  }

  /* ========== 2. BOOK SEASONS ========== */
  try {
var SEASON = [
    { id: "envelope", accent: "#f2703f", wash: "#1b2f4a", label: "First seal" },
    { id: "greyink", accent: "#c9ccd4", wash: "#2a2f3d", label: "Surviving arrow" },
    { id: "department", accent: "#e6b04a", wash: "#3a2a1f", label: "Rule of the day" },
    { id: "saltwind", accent: "#f2c46b", wash: "#4a3420", label: "Carry water" },
    { id: "lighthouse", accent: "#f2d98a", wash: "#123a46", label: "Slowest post" },
    { id: "middle", accent: "#9ad08a", wash: "#2c3f2a", label: "Extra cup" },
    { id: "cape", accent: "#7fd3c4", wash: "#1e3550", label: "Hum on the map" },
    { id: "signals", accent: "#b9a6ff", wash: "#2b2350", label: "Mountain gossip" },
    { id: "padlock", accent: "#f08a8a", wash: "#3d1f2a", label: "Padlock day" },
    { id: "sky", accent: "#cfe3ff", wash: "#22405e", label: "Night map" },
    { id: "islands", accent: "#e7c9a0", wash: "#1f3b3b", label: "Child's hum" },
    { id: "longway", accent: "#f2c46b", wash: "#1d3b26", label: "Empty seat" },
    { id: "apology", accent: "#f2a38a", wash: "#2e2a44", label: "Left-leaning letter" },
    { id: "home", accent: "#f2703f", wash: "#3b2a1d", label: "Spare chair" }
  ];
  function bookIndex() {
    try {
      if (typeof bookOf === "function") return bookOf(where(S.km));
      if (typeof BOOKS !== "undefined") {
        var j = typeof where === "function" ? where(S.km) : 0;
        for (var i = 0; i < BOOKS.length; i++) if (j >= BOOKS[i].a && j <= BOOKS[i].b) return i;
      }
    } catch (e) {}
    return 0;
  }
  function evState(bi) { S.bkEv = S.bkEv || {}; S.bkEv[bi] = S.bkEv[bi] || {}; return S.bkEv[bi]; }
  function notice(text) {
    S.noticed = S.noticed || [];
    if (S.noticed.indexOf(text) < 0) { S.noticed.push(text); if (S.noticed.length > 40) S.noticed = S.noticed.slice(-40); }
  }
  var BEV = [
    { title: "First seal", body: "The envelope is heavier than it looks. You do not have to open it on day one. When you are ready, the seal will still be warm.", cta: "Open when ready", skip: "Carry it closed" },
    { title: "The surviving arrow", body: "Every other chalk arrow was tidied away. This one was left on purpose, pointing east, in a slightly shaky left-leaning hand.", cta: "Follow it for a day", skip: "Leave it for the next walker" },
    { title: "Rule of the day", body: "A typed notice: 'Efficiency is a courtesy.' Someone has already crossed it out in grey ink and written: 'Kindness is also a courtesy.'", cta: "Keep the kinder version", skip: "Walk past the board" },
    { title: "Carry water", body: "The desert does not care how many tasks you finish. Today, short steps count. Water first. Route second.", cta: "Take the slow day", skip: "Keep ordinary pace" },
    { title: "Slowest post", body: "Marlowe asked for the slowest post they had. Rest is not a detour. Rest is the road.", cta: "Mark a rest day", skip: "Keep the ordinary day" },
    { title: "The extra cup", body: "Lucia sets out one cup too many and leaves it all week. Nobody asks who for. The table looks slightly more hopeful.", cta: "Leave room at the table", skip: "Stack the spare" },
    { title: "Hum on the map", body: "Priya's biscuit-tin receiver picks up a word from the south: Almost. The tower under the mountain is thinking about waking.", cta: "Listen with her", skip: "Not today" },
    { title: "Mountain gossip", body: "From Mumbai onwards the towers answer one another, mountain to mountain. Priya says they are gossiping. The gossip is four notes long.", cta: "Watch the map light up", skip: "Keep walking" },
    { title: "Padlock day", body: "One of Marlowe's towers is dark, padlocked from the outside. The receipt says 'appropriate, grey'. The sorry under the lock leans left.", cta: "Look for the key", skip: "Leave the lock for now" },
    { title: "Night map", body: "Across the Pacific the towers sit on islands so small that at night they look like stars. Marlowe mapped them as a constellation.", cta: "See the sky map", skip: "Stay with the day map" },
    { title: "Child's hum", body: "A child hums the missing note without thinking. Her grandmother says a woman taught it to the whole village long ago, like a game.", cta: "Learn it back", skip: "Listen only" },
    { title: "Empty seat", body: "At the edge of the music a seat is labelled A.V., observer. It is empty, but warm. The grey coat is learning how to stay.", cta: "Leave biscuits", skip: "Pretend not to notice" },
    { title: "The apology", body: "A grey envelope, no threat in it: 'I was told quiet was safe. It was only quiet.' The handwriting leans left, carefully.", cta: "Read it properly", skip: "Carry it unopened a day" },
    { title: "Spare chair", body: "London is close enough to smell tea. Marlowe's margin: 'Home was never the point. You were.' There is a spare chair by the kettle.", cta: "Keep a seat free", skip: "Just keep walking" }
  ];
  var BPZ = [
    { book: 0, title: "The blank map", prompt: "The map has one small x in London. Where else might kindness live? There is no wrong place.", choices: ["Near the sea", "Somewhere with soup", "Wherever the pigeon lands", "I will decide later"], ok: "Kofi files your mark under Promising." },
    { book: 1, title: "Six minutes slow", prompt: "Three clocks. One runs six minutes and seven seconds slow. Which keeps Department time?", choices: ["Station clock", "Cafe wall clock", "The one that does not mind being wrong"], ok: "Priya underlines 6:07 three times." },
    { book: 2, title: "Correct the notice", prompt: "The Department wrote: 'Efficiency is a courtesy.' How do you mend it?", choices: ["Kindness is also a courtesy", "Rest must be allowed", "Leave soup for strangers"], ok: "Your line joins the grey-ink corrections." },
    { book: 3, title: "Tea tin ledger", prompt: "Who sailed with one tin of tea and no map?", choices: ["I.M. — wherever the river suggests", "A.V. — on Department business", "Tomas — for the post"], ok: "Yuki traces the handwriting. Marlowe. She trusted the river." },
    { book: 4, title: "Warm seal", prompt: "Two seals on the same letter. Which was pressed recently?", choices: ["The grey one that still feels warm", "The ordinary postmark", "Neither — open it anyway"], ok: "Lucia tuts at the grey glue. Read it anyway." },
    { book: 5, title: "Lost property", prompt: "What belongs in the Friend file?", choices: ["Grey sock, neatly darned", "Department pamphlet", "Blank receipt with no smudge"], ok: "Lucia folds the sock into her pocket." },
    { book: 6, title: "Biscuit-tin receiver", prompt: "What completes Priya's receiver?", choices: ["Tin + wire + optimism", "Official Department kit", "Louder volume only"], ok: "The tin hums from the south. The clear word is Almost." },
    { book: 7, title: "Four notes and a gap", prompt: "How do you play the towers' tune?", choices: ["Four notes, leave the gap open", "Fill the gap with any sound", "Wait until the note arrives"], ok: "The gap is not a mistake." },
    { book: 8, title: "Key in the sack", prompt: "Where would a left-leaning clerk hide a key?", choices: ["Under the very good tea", "With the padlock receipt", "Inside a blank memo"], ok: "Tomas finds it under the tea." },
    { book: 9, title: "Constellation loop", prompt: "What shape did Marlowe draw in the island stars?", choices: ["A crooked smile you can see by looking up", "A straight Department line", "A closed circle with no door"], ok: "Yuki names one star after her grandmother's lighthouse." },
    { book: 10, title: "Teach it back", prompt: "How do you hold the missing note?", choices: ["Hum it badly and bravely", "Write it in a file and close the drawer", "Wait for a perfect performance"], ok: "Sef writes a lullaby with every note, including the wobbly ones." },
    { book: 11, title: "How the crew answers", prompt: "A grey coat at the edge of the music. What does the crew do?", choices: ["Leave biscuits", "Wave once", "Pretend not to notice (kindly)"], ok: "All three are correct. The coat learns that staying is allowed." },
    { book: 12, title: "What to do with an apology", prompt: "The letter says quiet was only quiet. What do you do?", choices: ["Accept it", "Carry it a day", "Reply: you can come in"], ok: "Lucia underlines only and writes: You can come in." },
    { book: 13, title: "Invite or accuse", prompt: "London. The case can close in more than one kind way.", choices: ["Invite him to sit by the kettle", "Make the formal accusation, then offer tea", "Leave the chair empty on purpose"], ok: "Marlowe to A.: Welcome back. There is always a spare chair." }
  ];
  function seasonOf(bi) { return SEASON[bi % SEASON.length]; }
  function eventFor(bi) { return BEV[bi] || null; }
  function puzzlesFor(bi) { return BPZ.filter(function (p) { return p.book === bi; }); }
  function E(s) { return typeof esc === "function" ? esc(s) : String(s); }
  function eventModalHtml(bi) {
    var ev = eventFor(bi); if (!ev) return "";
    return "<h3>" + E(ev.title) + "</h3><p class=\"sub\">" + E(ev.body) + "</p>" +
      '<button class="btn cta" data-a="bkevok" data-id="' + bi + '" style="width:100%;margin-top:10px">' + E(ev.cta) + "</button>" +
      '<button class="link" data-a="bkevskip" data-id="' + bi + '">' + E(ev.skip) + "</button>";
  }
  function puzzleModalHtml(bi) {
    var p = puzzlesFor(bi)[0];
    if (!p) return "<p class='sub'>No puzzle waiting in this book.</p>";
    var h = "<h3>" + E(p.title) + "</h3><p class=\"sub\">" + E(p.prompt) + "</p><div class='list' style='margin-top:10px'>";
    (p.choices || []).forEach(function (c, i) {
      h += '<button class="btn" style="width:100%;margin-bottom:8px;min-height:44px;text-align:left" data-a="bkpzok" data-id="' + bi + '" data-x="' + i + '">' + E(c) + "</button>";
    });
    return h + '</div><button class="link" data-a="bkpzskip" data-id="' + bi + '">Leave for later</button>';
  }
  function wireActs() {
    if (typeof act !== "function") return;
    var _act = act;
    act = function (a, id, x, el) {
      if (a === "bkev") { if (typeof openModal === "function") openModal(eventModalHtml(+id)); return; }
      if (a === "bkevok" || a === "bkevskip") {
        var st = evState(+id); st.seen = 1;
        if (a === "bkevok") { var ev = eventFor(+id); if (ev) notice("Book " + (+id + 1) + ": " + ev.title); }
        if (typeof save === "function") save();
        if (typeof closeModal === "function") closeModal();
        if (typeof render === "function") render();
        return;
      }
      if (a === "bkpz") { if (typeof openModal === "function") openModal(puzzleModalHtml(+id)); return; }
      if (a === "bkpzok" || a === "bkpzskip") {
        var st4 = evState(+id); var pz = puzzlesFor(+id)[0];
        if (a === "bkpzok" && pz) { st4.solved = 1; st4.choice = (pz.choices && pz.choices[+x]) || ""; notice(pz.ok); if (typeof say === "function") say(pz.ok); }
        else st4.seen = 1;
        if (typeof save === "function") save();
        if (typeof closeModal === "function") closeModal();
        if (typeof render === "function") render();
        return;
      }
      return _act(a, id, x, el);
    };
  }
  function injectJourneyCard() {
    if (typeof bookCard !== "function" || bookCard._seasonWrapped) return;
    var _bc = bookCard;
    bookCard = function () {
      var html = "";
      try { html = _bc.apply(this, arguments) || ""; } catch (e) { html = ""; }
      try {
        var bi = bookIndex();
        var sea = seasonOf(bi);
        var ev = eventFor(bi);
        var st = evState(bi);
        // Add data-testid="season-card" and season styling to .bkc if present
        if (html.indexOf('data-testid="season-card"') < 0) {
          html = html.replace('class="bkc"', 'class="bkc season-card" data-testid="season-card" style="--season:' + sea.accent + '"');
        }
        // Enhance header with season badge
        var eybMarker = '<small class="eyb">';
        if (html.indexOf(eybMarker) > -1 && html.indexOf(sea.label) < 0) {
          html = html.replace(eybMarker, '<small class="eyb" style="color:' + sea.accent + '">');
          html = html.replace(/(Book \d+ of \d+)/, '$1 · ' + E(sea.label));
        }
        // Inject season event / puzzle button before clues toggle
        var cta = "";
        if (ev && !st.seen) {
          cta = '<button class="btn" style="width:100%;min-height:44px;margin:8px 0" data-a="bkev" data-id="' + bi + '" data-testid="season-event-cta">' + E(ev.cta) + '</button>';
        } else if (ev && st.seen && !st.solved) {
          cta = '<button class="btn" style="width:100%;min-height:44px;margin:8px 0" data-a="bkpz" data-id="' + bi + '" data-testid="season-puzzle-cta">This book\'s puzzle</button>';
        }
        if (cta && html.indexOf('data-testid="season-event-cta"') < 0 && html.indexOf('data-testid="season-puzzle-cta"') < 0) {
          var marker = '<details class="bkc-q"';
          var ix = html.indexOf(marker);
          if (ix > 0) html = html.slice(0, ix) + cta + html.slice(ix);
          else html += cta;
        }
      } catch (e2) {}
      return html;
    };
    bookCard._seasonWrapped = true;
  }
  function applySeasonChrome() {
    try {
      var sea = seasonOf(bookIndex());
      document.documentElement.style.setProperty("--season", sea.accent);
      document.documentElement.setAttribute("data-season", sea.id);
    } catch (e) {}
  }
  window.BookSeasons = { SEASON: SEASON, BEV: BEV, BPZ: BPZ, bookIndex: bookIndex, seasonOf: seasonOf, applySeasonChrome: applySeasonChrome };
  wireActs();
  injectJourneyCard();
  if (typeof setTimeout === 'function') setTimeout(function () { try { injectJourneyCard(); applySeasonChrome(); } catch (e) {} }, 0);

  } catch (errSea) {
    try { console.error("[story-runtime] seasons section", errSea); } catch (e) {}
  }

  /* ========== 3. AUDIT FIXES ========== */
  try {
function monthKey() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  }
  function daysThisMonth() {
    var mk = monthKey();
    var set = (S.monthDays && S.monthDays[mk]) || {};
    return Object.keys(set).length;
  }
  window.updateStreak = function () {
    try {
      var d = today();
      var mk = monthKey();
      S.monthDays = S.monthDays || {};
      S.monthDays[mk] = S.monthDays[mk] || {};
      S.monthDays[mk][d] = 1;
      S.lastHobbyDay = d;
      S.streak = 0;
      S.graceUsed = false;
    } catch (e) {}
  };

  function stripStreakHtml(html) {
    if (!html) return html;
    return String(html)
      .replace(/<span><b[^>]*>\d+<\/b>\s*day streak(?:[^<]*)?<\/span>\s*(?:<span>·<\/span>)?/gi, "")
      .replace(/\b\d+\s*day streak(?:\s*·\s*grace)?/gi, "");
  }
  if (typeof vHobbies === "function") {
    var _vHobFix = vHobbies;
    vHobbies = function () {
      var out = _vHobFix();
      var n = daysThisMonth();
      out = stripStreakHtml(out);
      if (n > 0 && out.indexOf("days practiced this month") < 0) {
        var needle = '<h1 class="ptitle hb-t">Hobby hub</h1>';
        var pos = out.indexOf(needle);
        if (pos >= 0) {
          var insertAt = out.indexOf("</p>", pos);
          if (insertAt > 0) {
            out =
              out.slice(0, insertAt + 4) +
              '<p class="sub" data-testid="hobby-month-days">' +
              n +
              " day" +
              (n === 1 ? "" : "s") +
              " practiced this month. No streaks.</p>" +
              out.slice(insertAt + 4);
          }
        }
      }
      return out;
    };
  }

  window.UNL = [
    [3, "Marlowe's note: 'Clue one. The grey seal is pressed by a left hand. Check who writes with it.'"],
    [8, "Marlowe's note: 'Clue two. The missing compass point was cut by someone who needed it for a map.'"],
    [14, "Marlowe's note: 'Clue three. A.V. is not hiding. A.V. is lost. Be kind, then be firm.'"],
    [22, "Marlowe's note: 'Clue four. The quiet he wants is the quiet I could never find. We both asked the wrong person.'"],
    [32, "Marlowe's note: 'Clue five. Look in the biscuit tin. Yes, really.' Priya already looked. It was empty."],
    [42, "Marlowe's note: 'Clue six. The padlock receipt is left-leaning. So is every Department form.'"],
    [52, "Marlowe's note: 'Clue seven. Forty grey coats were made. Twelve came back. Count the ones still walking.'"],
    [64, "Marlowe's note: 'Clue eight. The missing hour is 6:07. Bern clocks run that far slow on purpose.'"],
    [76, "Marlowe's note: 'Clue nine. Tomas still has the tea parcel. He will not open it early.'"],
    [90, "Marlowe's note: 'Clue ten. The lid, not the tin. Priya built the receiver from the tin. The last bar is under the lid.'"],
    [104, "Marlowe's note: 'Clue eleven. Sef's tune has a gap the shape of a compass point. Listen twice.'"],
    [118, "Marlowe's note: 'Clue twelve. Letters from me are postmarked tomorrow. I stay one stop ahead until London.'"],
    [132, "Marlowe's note: 'Clue thirteen. He arrives in person only when the loop is almost closed. Until then, margins.'"],
    [148, "Marlowe's note: 'Clue fourteen. When you are ready: accuse the man who wanted quiet, not the people who gave him company.'"]
  ];
  if (typeof ACC === "number" && ACC > 160) ACC = 150;

  dossiers = function () {
    var u = unl();
    var by = sBy();
    var h =
      '<h2>People</h2><p class="sub">Companions, allies and persons of interest in one place. ' +
      lastTok() +
      " Clues. Question people on postcards to fill a file.</p>";
    var seen = {};
    var i;
    function rolePill(i, isAlly) {
      var m = (S.sus || {})[i] || 0;
      if (m === 2) return pill("c", "Cleared");
      if (m === 1) return pill("s", "Suspect");
      if (isAlly) return pill("a", "Ally");
      return pill("", "Person of Interest");
    }
    var al = [0].concat(CP.slice(0, u).filter(function (c) { return c !== 0 && c !== 5; }));
    al.forEach(function (c) {
      seen[c] = 1;
      var ci = CP.indexOf(c);
      var body = (function (x) {
        return (
          '<p class="sub"><b>Alibi.</b> ' + esc(x[0]) +
          '</p><p class="sub"><b>Motive.</b> ' + esc(x[1]) +
          '</p><p class="sub"><b>Tell.</b> ' + esc(x[2]) + "</p>"
        );
      })(ALLY[c] || ["With you on the road.", "Keeps you company.", "Shows up when it matters."]);
      if (ci > -1 && ci < u) {
        body += '<button class="btn" style="width:100%" data-a="comp" data-id="' + ci + '">Walk with ' + esc(CH[c][0].split(" ")[0]) + "</button>";
      }
      body += notesFor(c, 2);
      h += dCard(CH[c][0], CH[c][1], rolePill(c, true), body, "al");
    });
    for (i = 1; i < 8; i++) {
      if (seen[i] || !isMet(i, by)) continue;
      var L = by[i] || [];
      var m = (S.sus || {})[i] || 0;
      var x = SUS[i - 1];
      var body2 =
        '<p class="sub"><b>Alibi.</b> ' + esc(x[0]) +
        '</p><p class="sub"><b>Motive.</b> ' + (L.length >= 2 ? esc(x[1]) : "Locked. Collect 2 statements.") +
        '</p><p class="sub"><b>Tell.</b> ' + (L.length >= 4 ? esc(x[2]) : "Locked. Collect 4 statements.") +
        '</p><button class="btn" style="width:100%" data-a="susmark" data-id="' + i + '">Status: ' +
        ["Person of Interest", "Suspect", "Cleared"][m] + ". Tap to change</button>";
      h += dCard(CH[i][0], CH[i][1], rolePill(i, false), body2, "po");
    }
    if (S.acc) {
      h += '<div class="celeb"><div><b>Case solved</b><small>Aldous Vane, with a briefcase, a grey sock and a pigeon.</small></div></div>';
    } else if (accReady()) {
      h += '<button class="btn" style="width:100%;min-height:52px;margin-top:10px" data-a="accuse">Make your accusation</button>';
    } else {
      h += '<p class="sub">The accusation opens at ' + ACC + " Clues, when deductions are ready, or when you finish the loop.</p>";
    }
    return h;
  };

  if (typeof cbSus0 === "function") {
    cbSus0 = function () {
      return '<p class="sub">The suspect board now lives under <b>Dossiers → People</b>. One list, same files.</p>' + dossiers();
    };
  }

  if (typeof vCharter === "function") {
    var _vCharter = vCharter;
    vCharter = function () {
      var T = [["stamps", "Stamps"], ["coll", "Collection"], ["shop", "Shop"], ["log", "Log"]];
      if (ppTab === "visas" || ppTab === "badges") ppTab = "stamps";
      var an = window._pt !== ppTab;
      window._pt = ppTab;
      var body = ({
        stamps: typeof ppStamps === "function" ? ppStamps : function () { return ""; },
        coll: typeof ppColl === "function" ? ppColl : function () { return ""; },
        shop: typeof ppShop === "function" ? ppShop : function () { return ""; },
        log: typeof vReports === "function" ? vReports : function () { return ""; }
      }[ppTab] || (typeof ppStamps === "function" ? ppStamps : function () { return ""; }))();
      return (typeof ppHero === "function" ? ppHero() : "") +
        '<div class="seg ppseg slim" data-testid="passport-tabs">' +
        T.map(function (t) {
          return '<button data-a="pp" data-id="' + t[0] + '" aria-pressed="' + (ppTab === t[0]) + '" data-testid="passport-tab-' + t[0] + '">' + t[1] + "</button>";
        }).join("") +
        '</div><div class="' + (an ? "pgturn" : "") + '">' + body + "</div>";
    };
  }

  (function strengthenSimpleCss() {
    var id = "gp-simple-fold";
    var existing = document.getElementById(id);
    if (existing) if (existing.parentNode) existing.parentNode.removeChild(existing); else if (existing.remove) existing.remove();
    var st = document.createElement("style");
    st.id = id;
    st.textContent =
      "html[data-simple] [data-testid=passport-tab-visas]," +
      "html[data-simple] [data-testid=passport-tab-badges]," +
      "html[data-simple] .xpbar," +
      "html[data-simple] .rk," +
      "html[data-simple] #rkl{display:none!important}" +
      "html[data-simple] .chip.mk{opacity:.92}" +
      "html[data-simple] nav [data-id=casebook]," +
      "html[data-simple] nav button[data-id=casebook]," +
      "nav [data-id=casebook]," +
      "nav button[data-id=casebook]{display:grid!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important}";
    document.head.appendChild(st);
    try {
      for (var s = 0; s < document.styleSheets.length; s++) {
        var sheet = document.styleSheets[s];
        try {
          var rules = sheet.cssRules || sheet.rules;
          if (!rules) continue;
          for (var r = rules.length - 1; r >= 0; r--) {
            var txt = rules[r].cssText || "";
            if (/casebook/i.test(txt) && /display\s*:\s*none/i.test(txt)) {
              sheet.deleteRule(r);
            }
          }
        } catch (e1) {}
      }
    } catch (e2) {}
  })();

  if (typeof bookCard === "function") {
    var _bookCardOrig = bookCard;
    bookCard = function () {
      try {
        var html = _bookCardOrig();
        html = html.split('<div class="bkc-h"').join(
          '<div class="bkc-h" data-a="view" data-id="casebook" role="button" tabindex="0" style="cursor:pointer"'
        );
        if (html.indexOf("Open Casebook") < 0 && html.indexOf("journey-open-casebook") < 0) {
          var marker = '<details class="bkc-q"';
          var ix = html.indexOf(marker);
          if (ix > 0) {
            html =
              html.slice(0, ix) +
              '<button class="btn" style="width:100%;margin:10px 0 4px;min-height:44px" data-a="view" data-id="casebook" data-testid="journey-open-casebook">Open Casebook</button>' +
              html.slice(ix);
          }
        }
        return html;
      } catch (e) {
        return (
          '<div class="bkc" data-testid="journey-book-card">' +
          '<div class="bkc-h" data-a="view" data-id="casebook" role="button" tabindex="0">' +
          '<div class="bkc-in"><small class="eyb">The investigation</small><b class="bkc-t">Casebook</b></div></div>' +
          '<button class="btn" style="width:100%;margin-top:10px" data-a="view" data-id="casebook">Open Casebook</button></div>'
        );
      }
    };
  }

  if (typeof vCasebook === "function") {
    var _vCaseOrig = vCasebook;
    vCasebook = function () {
      try {
        var out = _vCaseOrig();
        if (!out || out.length < 40) throw new Error("empty casebook");
        if (out.indexOf("The Marlowe investigation") < 0 && out.indexOf("Casebook") < 0) {
          out =
            '<small class="eyb ppe" data-testid="casebook-eyebrow">The Marlowe investigation</small>' +
            '<h1 class="ptitle cb-t">Casebook</h1>' +
            '<p class="sub hb-s">Clues, people and the case so far.</p>' +
            out;
        }
        return out;
      } catch (err) {
        var sv = 0, ac = 0, city = "the road";
        try {
          sv = Object.keys(S.pz || {}).length;
          ac = typeof actionCount === "function" ? actionCount() : 0;
          var i0 = typeof where === "function" ? where(S.km) : 0;
          if (typeof STOPS !== "undefined" && STOPS[i0]) city = STOPS[i0].n;
        } catch (e2) {}
        return (
          '<small class="eyb ppe">The Marlowe investigation</small>' +
          '<h1 class="ptitle cb-t">Casebook</h1>' +
          '<p class="sub hb-s">Every stamp adds evidence. Every puzzle opens another margin.</p>' +
          '<div class="cbh" style="margin:12px 0;padding:16px;border-radius:16px;background:var(--surf);border:1px solid var(--line)">' +
          '<small class="eyb">Current chapter</small><b>' +
          (typeof flag === "function" && typeof STOPS !== "undefined" ? flag(STOPS[where(S.km)].c) + " " : "") +
          city + "</b>" +
          '<div style="margin-top:10px;display:flex;gap:12px;align-items:center">' +
          '<span class="hb-gem" data-n="' + sv + '">' + sv + "</span>" +
          "<span><b>" + sv + " puzzle" + (sv === 1 ? "" : "s") + " solved</b>" +
          '<small style="display:block;color:var(--mute)">' +
          (ac ? ac + " waiting for you" : "Nothing waiting right now") +
          "</small></span></div></div>" +
          '<div class="seg ppseg cbseg" style="margin-top:12px">' +
          '<button class="cbp" data-a="cb" data-id="case" aria-pressed="true">Case</button>' +
          '<button class="cbp" data-a="cb" data-id="clues">Clues</button>' +
          '<button class="cbp" data-a="cb" data-id="dos">People</button></div>' +
          '<div class="panel" style="margin-top:12px">' +
          '<p class="sub">The case files are still gathering. Keep stamping stops and solving puzzles on the road.</p></div>'
        );
      }
    };
  }

  if (typeof render === "function") {
    var _renderOrig = render;
    render = function () {
      try {
        return _renderOrig.apply(this, arguments);
      } catch (err) {
        console.error("Render error", err);
        try {
          var app = document.getElementById("app");
          if (app) {
            app.innerHTML =
              '<div class="panel" style="margin:16px"><h2>Something went quiet</h2>' +
              '<p class="sub">This page had a hiccup. Head back to Today or Journey and try again.</p>' +
              '<button class="btn" data-a="view" data-id="today" style="width:100%;margin-top:10px">Back to Today</button></div>';
          }
        } catch (e2) {}
      }
    };
  }

  } catch (errFix) {
    try { console.error("[story-runtime] fixes section", errFix); } catch (e) {}
  }

  try {
    window.StoryRuntime = { ok: true, version: "1.0" };
  } catch (e) {}
})();
