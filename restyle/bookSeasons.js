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
  function seasonCardHtml(bi) {
    bi = typeof bi === "number" ? bi : bookIndex();
    var b = typeof BOOKS !== "undefined" ? BOOKS[bi] : null;
    var ev = eventFor(bi);
    var st = evState(bi);
    var sea = seasonOf(bi);
    var title = b ? b.t : "Book " + (bi + 1);
    var q = typeof BTH !== "undefined" && BTH[bi] && BTH[bi].q ? BTH[bi].q : "Keep walking. Notice what the road leaves for you.";
    var h = '<div class="season-card" data-testid="season-card" style="--season:' + sea.accent + ";background:linear-gradient(135deg," + sea.wash + "cc,var(--surf,#0f1a28));border:1px solid " + sea.accent + '33;border-radius:16px;padding:14px 16px;margin:12px 0">';
    h += '<small class="eyb" style="color:' + sea.accent + '">Book ' + (bi + 1) + " · " + sea.label + "</small>";
    h += '<b style="display:block;font-size:1.15rem;margin:4px 0 8px">' + E(title) + "</b>";
    try {
      if (typeof BOOKS !== "undefined" && BOOKS[bi]) {
        var bk = BOOKS[bi], left = "";
        if (typeof CUM !== "undefined") {
          var endKm = CUM[Math.min(bk.b + 1, CUM.length - 1)] || 0;
          var rem = Math.max(0, endKm - (S.km || 0));
          left = (typeof nf === "function" ? nf(rem) : rem) + " km left";
        }
        h += '<p class="sub" style="margin:0 0 6px">Book ' + (bi + 1) + " of " + BOOKS.length + (left ? " · " + left : "") + "</p>";
      }
    } catch (eProg) {}
    h += '<p class="sub" style="margin:0 0 10px">' + E(q) + "</p>";
    if (ev && !st.seen) h += '<button class="btn" style="width:100%;min-height:44px;margin-bottom:8px" data-a="bkev" data-id="' + bi + '" data-testid="season-event-cta">' + E(ev.cta) + "</button>";
    else if (ev && st.seen && !st.solved) h += '<button class="btn" style="width:100%;min-height:44px;margin-bottom:8px" data-a="bkpz" data-id="' + bi + '" data-testid="season-puzzle-cta">This book\'s puzzle</button>';
    h += '<button class="btn" style="width:100%;min-height:44px" data-a="view" data-id="casebook">Open Casebook</button></div>';
    return h;
  }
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
      try { return seasonCardHtml(); } catch (e) {
        try { return _bc.apply(this, arguments) || ""; } catch (e2) { return ""; }
      }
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
  /* Journey: replace cityscape scene with world map */
  function injectWorldMapOnJourney() {
    if (typeof vJourney !== "function" || vJourney._worldMapWrapped) return;
    var _vj = vJourney;
    vJourney = function () {
      var h = _vj.apply(this, arguments) || "";
      try {
        h = h.replace(/<svg class="scene"[\s\S]*?<\/svg>/, function () {
          try { return typeof mapCard === "function" ? mapCard("j") : ""; } catch (e) { return ""; }
        });
      } catch (e2) {}
      return h;
    };
    vJourney._worldMapWrapped = true;
  }
  window.BookSeasons = { SEASON: SEASON, BEV: BEV, BPZ: BPZ, bookIndex: bookIndex, seasonOf: seasonOf, seasonCardHtml: seasonCardHtml, applySeasonChrome: applySeasonChrome };
  wireActs();
  injectJourneyCard();
  injectWorldMapOnJourney();
  setTimeout(function () { try { injectJourneyCard(); injectWorldMapOnJourney(); applySeasonChrome(); } catch (e) {} }, 0);
})();
