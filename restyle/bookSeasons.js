/* Book Seasons v1 — events, puzzles, Journey season card */
(function () {
  "use strict";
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
  /* One puzzle per book. Each is answered from clues the chapters have already
     shown by stop `at` (the button stays locked until then); `a` is the right
     choice and `no` points back to where the clue is, without giving it away. */
  var BPZ = [
    { book: 0, at: 8, title: "Three left things", prompt: "A grey thumbprint in Oslo. A chalk smudge on your cuff in Stockholm. A small glove on a sauna door in Helsinki. What do all three have in common?", choices: ["They are all left-handed", "They are all grey", "They all smell of tea"], a: 0, ok: "Left, left, left. Kofi, the only left-hander in the crew, starts a file and leaves the name line blank.", no: "Look again at the thumbprint, the cuff and the glove. Which hand?" },
    { book: 1, at: 28, title: "Six minutes slow", prompt: "The Bern clocks run six minutes and seven seconds slow, and Priya says it is the person who sets them. One of their clocks reads 6:00:53 when the hum starts. When does the hum really start?", choices: ["6:07", "6:00", "5:53"], a: 0, ok: "6:07. Priya underlines it three times. Every clock that hand has touched is exactly that far behind.", no: "Add the six minutes and seven seconds back on." },
    { book: 2, at: 64, title: "The tower rules", prompt: "The towers carry the Department's rules. Rule 4: 'Do not leave soup for strangers.' Rule 9: 'Rest must be scheduled.' Rule 12: 'Any fuss is a symptom.' Which one did Lucía break first?", choices: ["Rule 4", "Rule 9", "Rule 12"], a: 0, ok: "Rule 4, the same afternoon in Nicosia. The soup was excellent.", no: "Think back to Nicosia, and what Lucía did immediately." },
    { book: 3, at: 71, title: "Tea tin ledger", prompt: "A boat-hire ledger lists a woman with one tin of tea and no map. The hand leans right, not left, and the ink is young. Who wrote it?", choices: ["Marlowe, years before the loop", "A.V., on Department business", "Tomas, delivering a parcel"], a: 0, ok: "Yuki traces the handwriting. Marlowe. She was young here, and she trusted the river.", no: "The grey hand always leans left. This one does not." },
    { book: 4, at: 100, title: "Two halves of a letter", prompt: "In Yaoundé a lighthouse-stamped letter said: 'Rest is not a detour.' In Brazzaville Marlowe finished the thought. What did she add?", choices: ["Rest is the road.", "Rest is a reward.", "Rest when you arrive."], a: 0, ok: "Rest is the road. You read it twice, and then you do exactly that.", no: "Brazzaville's letter. You read it twice." },
    { book: 5, at: 114, title: "The Friend file", prompt: "A darned grey sock in Kampala. A left-handed ticket in Kigali. A briefcase marked A.V. Kofi carries Marlowe's file on him in his coat. What is it labelled?", choices: ["Friend", "Suspect", "Department"], a: 0, ok: "Friend, underlined twice. Lucía folds the sock into her pocket to give back.", no: "Kofi keeps it in his coat, not his archive. Lusaka." },
    { book: 6, at: 117, title: "Biscuit-tin receiver", prompt: "Priya builds a receiver out of the old biscuit tin, wire and optimism. Which piece of the tin does she not use?", choices: ["The lid", "The base", "The rim"], a: 0, ok: "'Just a lid,' she says, and drops it in the bag with the spare string. Kofi writes that down anyway.", no: "Windhoek. Something went into the bag." },
    { book: 7, at: 135, title: "Four notes and then", prompt: "In Tashkent Priya's receiver plays four notes, over and over, and Sef knows them at once. What comes after the fourth?", choices: ["The gap", "A fifth note", "The tune starts again"], a: 0, ok: "The gap. The towers are playing his tune, right up to the part nobody has yet.", no: "Sef has carried that tune since London. What has it always had?" },
    { book: 8, at: 148, title: "Where is the key?", prompt: "A tower in Beijing, padlocked from outside. Two receipts for 'one padlock, appropriate, grey', in a left-leaning hand. A parcel of very good tea for Tomas, no return address, set aside for later. Where is the key most likely to be?", choices: ["In the tea parcel", "With the receipts", "Inside the tower"], a: 0, ok: "Kofi thinks so too. Tomas holds the sack a little tighter and says the tea is for later. Later is coming.", no: "Who sends a padlock and an apology? Then: what arrived with no return address?" },
    { book: 9, at: 159, title: "Constellation loop", prompt: "The pencil sketch maps the island towers as stars. In Islamabad Priya mapped the answering towers and kept quiet about the shape they made. What shape was it?", choices: ["A crooked smile", "A straight line", "A closed circle"], a: 0, ok: "A crooked smile. Look up tonight: it is drawn in the stars as well.", no: "Islamabad. She did not tell anyone what it looked like." },
    { book: 10, at: 176, title: "One stop ahead", prompt: "The light at sea answers Yuki, spelled in a scarf. Kofi writes down the time: 6:07. Marlowe's letters have always been postmarked tomorrow. Who is one stop ahead of you?", choices: ["Marlowe", "The Department", "Nobody, it is an echo"], a: 0, ok: "Marlowe. Not missing, not lost. Leading.", no: "Who posts at 6:07, and dates her letters tomorrow?" },
    { book: 11, at: 186, title: "The warm seat", prompt: "In Buenos Aires a grey coat nods a beat late and leaves a biscuit. In Manaus a seat is labelled 'A.V., observer', empty but warm, a biscuit on the arm. What is he doing?", choices: ["Learning how to stay", "Reporting back to the Department", "Trying to scare you off"], a: 0, ok: "Learning how to stay. The crew leaves the biscuits where they are.", no: "Look at what he leaves behind each time." },
    { book: 12, at: 192, title: "The spare cup", prompt: "Six thermos cups and one spare arrive in Lima. In Georgetown a thin envelope says: 'I kept all her letters.' Who is the spare cup for?", choices: ["The one who writes in left-leaning ink", "Marlowe", "The pigeon"], a: 0, ok: "Lucía already knew. She has kept a spare cup out since Addis Ababa.", no: "Whose envelopes are thin, careful and lean left?" },
    { book: 13, at: 217, title: "Under the lid", prompt: "In Washington, D.C., Kofi turns the biscuit-tin lid over and finds four bars in pencil. Who should play them first?", choices: ["Sef, on the steel pan", "Aldous, alone", "Nobody, until London"], a: 0, ok: "Sef, in New York, with the whole crew listening. The gap was never empty. It was waiting.", no: "Whose tune has had a gap in it since London?" }
  ];
  function seasonOf(bi) { return SEASON[bi % SEASON.length]; }
  function eventFor(bi) { return BEV[bi] || null; }
  function puzzlesFor(bi) { return BPZ.filter(function (p) { return p.book === bi; }); }
  /* The stop name the book's puzzle waits for, or "" once its clues have been seen. */
  function puzzleLocked(bi) {
    var p = puzzlesFor(bi)[0]; if (!p || p.at == null) return "";
    var here = 0; try { here = where(S.km); } catch (e) {}
    return here >= p.at ? "" : ((STOPS[p.at] && STOPS[p.at].n) || "a later stop");
  }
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
    var st = evState(bi);
    var h = "<h3>" + E(p.title) + "</h3><p class=\"sub\">" + E(p.prompt) + "</p>";
    if (st.miss && p.no) h += '<p class="sub" role="status" data-testid="season-puzzle-hint" style="margin-top:8px"><b>Not quite.</b> ' + E(p.no) + "</p>";
    h += "<div class='list' style='margin-top:10px'>";
    (p.choices || []).forEach(function (c, i) {
      h += '<button class="btn" style="width:100%;margin-bottom:8px;min-height:44px;text-align:left" data-a="bkpzok" data-id="' + bi + '" data-m="' + i + '">' + E(c) + "</button>";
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
        if (a === "bkpzok" && pz && pz.a != null && +x !== pz.a) {
          st4.miss = (st4.miss || 0) + 1;
          if (typeof save === "function") save();
          if (typeof openModal === "function") openModal(puzzleModalHtml(+id));
          return;
        }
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
        } else if (ev && st.seen && !st.solved && puzzleLocked(bi)) {
          cta = '<p class="sub" style="margin:8px 0" data-testid="season-puzzle-locked">This book\'s puzzle opens at ' + E(puzzleLocked(bi)) + '.</p>';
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
  setTimeout(function () { try { injectJourneyCard(); applySeasonChrome(); } catch (e) {} }, 0);
})();
