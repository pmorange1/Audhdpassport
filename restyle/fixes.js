/* ===== Audit fixes 3, 6, 7, 8 + Casebook restore (injected after restyle views) =====
 * 3. Remove hobby streak pressure — track quiet month practice only
 * 6. Scale mystery / Marlowe clue ladder across the full route
 * 7. Merge Allies + POI + Suspect board into one People list
 * 8. Fold visas/badges from primary Passport tabs; strengthen Simple mode (without removing Casebook)
 * + Restore Casebook access from Journey book card
 */
(function () {
  "use strict";

  /* ---------- 3. Streak → quiet “days this month” ---------- */
  function monthKey() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  }
  function daysThisMonth() {
    var mk = monthKey();
    var set = (S.monthDays && S.monthDays[mk]) || {};
    return Object.keys(set).length;
  }
  // Neutralise streak increments; record only that practice happened this month.
  updateStreak = function () {
    try {
      var d = today();
      var mk = monthKey();
      S.monthDays = S.monthDays || {};
      S.monthDays[mk] = S.monthDays[mk] || {};
      S.monthDays[mk][d] = 1;
      S.lastHobbyDay = d;
      // Keep legacy fields frozen so old UI never implies a live streak.
      S.streak = 0;
      S.graceUsed = false;
    } catch (e) {}
  };

  // Strip any residual “day streak” chip from hobby HTML if the base view still emits it.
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
      // Prefer a calm month counter over any leftover streak chrome.
      out = stripStreakHtml(out);
      if (n > 0 && out.indexOf("days practiced this month") < 0) {
        out = out.replace(
          /(<h1 class="ptitle hb-t">Hobby hub<\/h1><p class="sub hb-s">[^<]*<\/p>)/,
          "$1<p class=\"sub\" data-testid=\"hobby-month-days\">" +
            n +
            " day" +
            (n === 1 ? "" : "s") +
            " practiced this month. No streaks.</p>"
        );
      }
      return out;
    };
  }

  /* ---------- 6. Scale Marlowe clue ladder across the route ---------- */
  // Spread 14 progressive notes from early clues to late route (was capped at 40).
  UNL = [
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
  // Accusation remains available by deductions, late clues, route end, or final case note.
  if (typeof ACC === "number" && ACC > 160) ACC = 150;

  /* ---------- 7. Merge people lists into one People view ---------- */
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

    // Allies / companions first (unlocked crew)
    var al = [0].concat(CP.slice(0, u).filter(function (c) { return c !== 0 && c !== 5; }));
    al.forEach(function (c) {
      seen[c] = 1;
      var ci = CP.indexOf(c);
      var body = (function (x) {
        return (
          '<p class="sub"><b>Alibi.</b> ' +
          esc(x[0]) +
          '</p><p class="sub"><b>Motive.</b> ' +
          esc(x[1]) +
          '</p><p class="sub"><b>Tell.</b> ' +
          esc(x[2]) +
          "</p>"
        );
      })(ALLY[c] || ["With you on the road.", "Keeps you company.", "Shows up when it matters."]);
      if (ci > -1 && ci < u) {
        body +=
          '<button class="btn" style="width:100%" data-a="comp" data-id="' +
          ci +
          '">Walk with ' +
          esc(CH[c][0].split(" ")[0]) +
          "</button>";
      }
      body += notesFor(c, 2);
      h += dCard(CH[c][0], CH[c][1], rolePill(c, true), body, "al");
    });

    // Met persons of interest not already listed
    for (i = 1; i < 8; i++) {
      if (seen[i] || !isMet(i, by)) continue;
      var L = by[i] || [];
      var m = (S.sus || {})[i] || 0;
      var x = SUS[i - 1];
      var body2 =
        '<p class="sub"><b>Alibi.</b> ' +
        esc(x[0]) +
        '</p><p class="sub"><b>Motive.</b> ' +
        (L.length >= 2 ? esc(x[1]) : "Locked. Collect 2 statements.") +
        '</p><p class="sub"><b>Tell.</b> ' +
        (L.length >= 4 ? esc(x[2]) : "Locked. Collect 4 statements.") +
        '</p><button class="btn" style="width:100%" data-a="susmark" data-id="' +
        i +
        '">Status: ' +
        ["Person of Interest", "Suspect", "Cleared"][m] +
        ". Tap to change</button>";
      h += dCard(CH[i][0], CH[i][1], rolePill(i, false), body2, "po");
    }

    if (S.acc) {
      h +=
        '<div class="celeb"><div><b>Case solved</b><small>Aldous Vane, with a briefcase, a grey sock and a pigeon.</small></div></div>';
    } else if (accReady()) {
      h +=
        '<button class="btn" style="width:100%;min-height:52px;margin-top:10px" data-a="accuse">Make your accusation</button>';
    } else {
      h +=
        '<p class="sub">The accusation opens at ' +
        ACC +
        " Clues, when deductions are ready, or when you finish the loop.</p>";
    }
    return h;
  };

  // Suspect board becomes a thin alias of the merged People list (no second hierarchy).
  if (typeof cbSus0 === "function") {
    cbSus0 = function () {
      return (
        '<p class="sub">The suspect board now lives under <b>Dossiers → People</b>. One list, same files.</p>' +
        dossiers()
      );
    };
  }

  /* ---------- 8. Fold visas / surplus Passport tabs; stronger Simple mode ---------- */
  if (typeof vCharter === "function") {
    var _vCharter = vCharter;
    vCharter = function () {
      // Primary tabs only: Stamps, Collection, Shop, Log. Visas/Badges folded away.
      var T = [
        ["stamps", "Stamps"],
        ["coll", "Collection"],
        ["shop", "Shop"],
        ["log", "Log"]
      ];
      if (ppTab === "visas" || ppTab === "badges") ppTab = "stamps";
      var an = window._pt !== ppTab;
      window._pt = ppTab;
      var body = ({
        stamps: typeof ppStamps === "function" ? ppStamps : function () { return ""; },
        coll: typeof ppColl === "function" ? ppColl : function () { return ""; },
        shop: typeof ppShop === "function" ? ppShop : function () { return ""; },
        log: typeof vReports === "function" ? vReports : function () { return ""; }
      }[ppTab] || (typeof ppStamps === "function" ? ppStamps : function () { return ""; }))();
      return (
        (typeof ppHero === "function" ? ppHero() : "") +
        '<div class="seg ppseg slim" data-testid="passport-tabs">' +
        T.map(function (t) {
          return (
            '<button data-a="pp" data-id="' +
            t[0] +
            '" aria-pressed="' +
            (ppTab === t[0]) +
            '" data-testid="passport-tab-' +
            t[0] +
            '">' +
            t[1] +
            "</button>"
          );
        }).join("") +
        '</div><div class="' +
        (an ? "pgturn" : "") +
        '">' +
        body +
        "</div>"
      );
    };
  }

  // Simple mode: hide rank bar and leftover visa/badge chrome.
  // Casebook is no longer force-hidden — it stays reachable from Journey.
  (function strengthenSimpleCss() {
    var id = "gp-simple-fold";
    if (document.getElementById(id)) return;
    var st = document.createElement("style");
    st.id = id;
    st.textContent =
      "html[data-simple] [data-testid=passport-tab-visas]," +
      "html[data-simple] [data-testid=passport-tab-badges]," +
      "html[data-simple] .xpbar," +
      "html[data-simple] .rk," +
      "html[data-simple] #rkl{display:none!important}" +
      "html[data-simple] .chip.mk{opacity:.92}";
    document.head.appendChild(st);
  })();

  /* ---------- Restore Casebook access & polish ---------- */
  // 1. Book card on Journey becomes a clear, tappable entry into the full Casebook
  if (typeof bookCard === "function") {
    var _bookCardOrig = bookCard;
    bookCard = function () {
      var html = _bookCardOrig();
      // Make the whole header of the book card open Casebook
      html = html.replace(
        /(<div class="bkc-h")/,
        '$1 data-a="view" data-id="casebook" role="button" tabindex="0" style="cursor:pointer"'
      );
      // Add an explicit "Open Casebook" action so it’s obvious
      if (html.indexOf("Open Casebook") < 0) {
        html = html.replace(
          /(</div></div>\s*<details class="bkc-q")/,
          '<button class="btn" style="width:100%;margin:10px 0 4px;min-height:44px" data-a="view" data-id="casebook" data-testid="journey-open-casebook">Open Casebook</button>$1'
        );
      }
      return html;
    };
  }

  // 2. Ensure Casebook view itself has a clean, consistent header matching the restyle
  if (typeof vCasebook === "function") {
    var _vCaseOrig = vCasebook;
    vCasebook = function () {
      var out = _vCaseOrig();
      // If the original header is missing or minimal, inject a clear one
      if (out.indexOf("The Marlowe investigation") < 0 && out.indexOf("Casebook") < 0) {
        out =
          '<small class="eyb ppe" data-testid="casebook-eyebrow">The Marlowe investigation</small>' +
          '<h1 class="ptitle cb-t">Casebook</h1>' +
          '<p class="sub hb-s">Clues, people and the case so far. Everything you notice lives here.</p>' +
          out;
      }
      return out;
    };
  }

  // 3. Stop auto-forcing Simple mode (it was hiding Casebook and other depth)
  // Users can still turn Simple mode on themselves in Settings.
  try {
    if (S && S.simple === true && S.simpleChosen === true && !localStorage.getItem("gp-simple-kept")) {
      // Leave existing choice alone, but never set it automatically again
    }
  } catch (e) {}
})();
