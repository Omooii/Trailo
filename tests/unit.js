/* Trailo — Node unit tests for data.js + logic.js (pure logic, no DOM).
   Run: node tests/unit.js — exits non-zero on any failure. */
var assert = require("assert");
var DATA = require("../data.js");
var LOGIC = require("../logic.js");

var passed = 0;
function check(name, fn) {
  try { fn(); passed++; console.log("PASS " + name); }
  catch (e) { console.log("FAIL " + name + " — " + e.message); process.exitCode = 1; }
}

var PLACES = ["park", "campsite", "garden", "beach"];
var AGES = ["5-8", "9-12", "teen", "mixed"];

check("all 16 place x age lists have exactly 12 unique items", function () {
  PLACES.forEach(function (p) {
    AGES.forEach(function (a) {
      var list = DATA.getHuntList(p, a);
      assert.strictEqual(list.length, 12, p + "/" + a + " length");
      var texts = list.map(function (it) { return it.text; });
      assert.strictEqual(new Set(texts).size, 12, p + "/" + a + " duplicates");
      list.forEach(function (it) {
        assert.ok(it.text && it.text.length > 3, "item text");
        assert.ok(it.hint && it.hint.length > 5, "item hint");
        assert.ok(it.id.indexOf(p + "-" + a + "-") === 0, "item id prefix");
      });
    });
  });
});

check("lists are deterministic (same input, same output)", function () {
  assert.deepStrictEqual(DATA.getHuntList("beach", "5-8"), DATA.getHuntList("beach", "5-8"));
  assert.deepStrictEqual(DATA.getHuntList("garden", "teen"), DATA.getHuntList("garden", "teen"));
});

check("lists differ across places and ages", function () {
  var a = JSON.stringify(DATA.getHuntList("park", "5-8"));
  var b = JSON.stringify(DATA.getHuntList("beach", "5-8"));
  var c = JSON.stringify(DATA.getHuntList("park", "teen"));
  assert.notStrictEqual(a, b, "park vs beach");
  assert.notStrictEqual(a, c, "5-8 vs teen");
});

check("every age group has at least 12 candidates per place", function () {
  PLACES.forEach(function (p) {
    AGES.forEach(function (a) {
      var pool = DATA.PLACES[p].items.filter(function (it) { return it.ages.indexOf(a) !== -1; });
      assert.ok(pool.length >= 12, p + "/" + a + " pool=" + pool.length);
    });
  });
});

check("5-8 lists only use age-suitable items (no teen-only content)", function () {
  PLACES.forEach(function (p) {
    var list = DATA.getHuntList(p, "5-8");
    list.forEach(function (it) {
      var src = DATA.PLACES[p].items.filter(function (x) { return x.text === it.text; })[0];
      assert.ok(src.ages.indexOf("5-8") !== -1, p + ": " + it.text);
    });
  });
});

function mkItem(found, photo, disputed, foundAt) {
  return { id: "x", found: !!found, photo: photo || null, foundAt: foundAt || null, disputed: !!disputed };
}

check("itemStatus: photo + no dispute = accepted", function () {
  assert.strictEqual(LOGIC.itemStatus(mkItem(true, "data:image/jpeg;base64,AAA"), null), "accepted");
});
check("itemStatus: found without photo = pending", function () {
  assert.strictEqual(LOGIC.itemStatus(mkItem(true, null), null), "pending");
});
check("itemStatus: not found = not-found", function () {
  assert.strictEqual(LOGIC.itemStatus(mkItem(false, null), null), "not-found");
});
check("itemStatus: disputed yes>no = accepted", function () {
  assert.strictEqual(LOGIC.itemStatus(mkItem(true, null, true), { yes: 2, no: 1 }), "accepted");
});
check("itemStatus: disputed no>yes = rejected", function () {
  assert.strictEqual(LOGIC.itemStatus(mkItem(true, "data:x", true), { yes: 1, no: 2 }), "rejected");
});
check("itemStatus: disputed tie with photo = accepted", function () {
  assert.strictEqual(LOGIC.itemStatus(mkItem(true, "data:x", true), { yes: 1, no: 1 }), "accepted");
});
check("itemStatus: disputed tie without photo = rejected", function () {
  assert.strictEqual(LOGIC.itemStatus(mkItem(true, null, true), { yes: 1, no: 1 }), "rejected");
});
check("itemStatus: disputed with no votes = pending", function () {
  assert.strictEqual(LOGIC.itemStatus(mkItem(true, "data:x", true), { yes: 0, no: 0 }), "pending");
});
check("itemStatus: no photo + yes majority (undisputed) = accepted", function () {
  assert.strictEqual(LOGIC.itemStatus(mkItem(true, null, false), { yes: 2, no: 0 }), "accepted");
});
check("itemStatus: no photo + no majority (undisputed) = rejected", function () {
  assert.strictEqual(LOGIC.itemStatus(mkItem(true, null, false), { yes: 0, no: 2 }), "rejected");
});

check("teamScore counts only accepted items", function () {
  var items = [
    { id: "a", found: true, photo: "data:x", disputed: false },
    { id: "b", found: true, photo: null, disputed: false },
    { id: "c", found: true, photo: null, disputed: true },
    { id: "d", found: false, photo: null, disputed: false }
  ];
  var votes = { c: { yes: 3, no: 1 } };
  assert.strictEqual(LOGIC.teamScore(items, votes), 2); // a + c
});

check("rankTeams: higher score wins; tie broken by earliest finish", function () {
  var mk = function (score, lastFind) {
    var items = [];
    for (var i = 0; i < score; i++) items.push({ id: "i" + i, found: true, photo: "data:x", disputed: false, foundAt: lastFind });
    return { name: "T", items: items };
  };
  var rows = LOGIC.rankTeams([mk(5, 1000), mk(5, 500), mk(7, 2000)], {});
  assert.strictEqual(rows[0].score, 7);
  assert.strictEqual(rows[1].lastFind, 500);
  assert.strictEqual(rows[2].lastFind, 1000);
});

check("pendingItems returns only pending finds", function () {
  var items = [
    { id: "a", found: true, photo: "data:x", disputed: false },
    { id: "b", found: true, photo: null, disputed: false },
    { id: "c", found: false, photo: null, disputed: false }
  ];
  assert.strictEqual(LOGIC.pendingItems(items, {}).length, 1);
  assert.strictEqual(LOGIC.pendingItems(items, {})[0].id, "b");
});

check("zoomCropRect: zoom 1 (or less) returns the whole frame", function () {
  assert.deepStrictEqual(LOGIC.zoomCropRect(640, 480, 1), { sx: 0, sy: 0, sw: 640, sh: 480 });
  assert.deepStrictEqual(LOGIC.zoomCropRect(640, 480, 0.5), { sx: 0, sy: 0, sw: 640, sh: 480 });
  assert.deepStrictEqual(LOGIC.zoomCropRect(640, 480, 0), { sx: 0, sy: 0, sw: 640, sh: 480 });
});

check("zoomCropRect: 2x on 640x480 crops the centre half", function () {
  assert.deepStrictEqual(LOGIC.zoomCropRect(640, 480, 2), { sx: 160, sy: 120, sw: 320, sh: 240 });
});

check("zoomCropRect: 4x on 640x480 crops the centre quarter", function () {
  assert.deepStrictEqual(LOGIC.zoomCropRect(640, 480, 4), { sx: 240, sy: 180, sw: 160, sh: 120 });
});

check("zoomCropRect: 2.5x on 1280x720 crops the centre", function () {
  assert.deepStrictEqual(LOGIC.zoomCropRect(1280, 720, 2.5), { sx: 384, sy: 216, sw: 512, sh: 288 });
});

check("zoomCropRect: crop always stays inside the frame", function () {
  [[640, 480], [641, 481], [320, 240], [1920, 1080], [101, 77]].forEach(function (dims) {
    [1.1, 1.5, 2, 3, 4, 10].forEach(function (z) {
      var r = LOGIC.zoomCropRect(dims[0], dims[1], z);
      assert.ok(r.sw >= 1 && r.sh >= 1, "min size " + dims + " z=" + z);
      assert.ok(r.sx >= 0 && r.sy >= 0, "non-negative origin");
      assert.ok(r.sx + r.sw <= dims[0], "inside width");
      assert.ok(r.sy + r.sh <= dims[1], "inside height");
    });
  });
});

/* ---- i18n (tests/i18n) ---- */
var I18N = require("../i18n.js");
var LANGS = ["en", "id", "pt", "es"];

check("i18n: every UI string exists in all 4 languages and is non-empty", function () {
  var keys = Object.keys(I18N.STRINGS);
  assert.ok(keys.length >= 80, "string count=" + keys.length);
  keys.forEach(function (k) {
    LANGS.forEach(function (l) {
      var s = I18N.STRINGS[k][l];
      assert.ok(typeof s === "string" && s.trim().length > 0, k + "/" + l + " empty");
    });
  });
});

check("i18n: {placeholders} in translations match English", function () {
  var vars = function (s) { return (s.match(/\{\w+\}/g) || []).sort().join(","); };
  Object.keys(I18N.STRINGS).forEach(function (k) {
    LANGS.forEach(function (l) {
      assert.strictEqual(vars(I18N.STRINGS[k][l]), vars(I18N.STRINGS[k].en), k + "/" + l);
    });
  });
});

check("i18n: every hunt item (90) has text + hint in all 4 languages, non-empty", function () {
  var keys = Object.keys(I18N.ITEMS);
  assert.strictEqual(keys.length, 90, "item count=" + keys.length);
  keys.forEach(function (k) {
    ["text", "hint"].forEach(function (field) {
      LANGS.forEach(function (l) {
        var s = I18N.ITEMS[k][field][l];
        assert.ok(typeof s === "string" && s.trim().length > 0, k + "." + field + "/" + l + " empty");
      });
    });
  });
});

check("i18n: every hunt-list item key resolves in the dictionary (all 16 lists)", function () {
  PLACES.forEach(function (p) {
    AGES.forEach(function (a) {
      DATA.getHuntList(p, a).forEach(function (it) {
        assert.ok(it.key, p + "/" + a + " item missing key: " + it.id);
        assert.ok(I18N.ITEMS[it.key], p + "/" + a + " key not in dictionary: " + it.key);
      });
    });
  });
});

check("i18n: places, ages, colors, durations complete in all 4 languages", function () {
  Object.keys(I18N.PLACES).forEach(function (k) {
    LANGS.forEach(function (l) {
      assert.ok(I18N.PLACES[k].name[l] && I18N.PLACES[k].desc[l], "place " + k + "/" + l);
    });
  });
  Object.keys(I18N.AGES).forEach(function (k) {
    LANGS.forEach(function (l) {
      assert.ok(I18N.AGES[k].label[l] && I18N.AGES[k].desc[l], "age " + k + "/" + l);
    });
  });
  Object.keys(I18N.COLORS).forEach(function (k) {
    LANGS.forEach(function (l) {
      assert.ok(I18N.COLORS[k][l], "color " + k + "/" + l);
    });
  });
  Object.keys(I18N.DURATIONS).forEach(function (k) {
    LANGS.forEach(function (l) {
      assert.ok(I18N.DURATIONS[k].sub[l], "duration " + k + "/" + l);
    });
  });
});

check("i18n: fallback — unknown language gives English, unknown key gives the key", function () {
  assert.strictEqual(I18N.t("home.start", "xx"), "Start a hunt");
  assert.strictEqual(I18N.t("home.start", "pt-BR"), "Start a hunt"); // locale variants are not codes
  assert.strictEqual(I18N.t("no.such.key", "pt"), "no.such.key");
  assert.strictEqual(I18N.t("home.start", "id"), "Mulai berburu");
  assert.strictEqual(I18N.normalizeLang("pt"), "pt");
  assert.strictEqual(I18N.normalizeLang("xx"), "en");
  assert.strictEqual(I18N.getLang(), "en"); // no localStorage in Node
  assert.strictEqual(I18N.setLang("xx"), "en");
  assert.strictEqual(I18N.setLang("es"), "es");
});

check("i18n: itemText/itemHint fall back to stored English text when the key is unknown", function () {
  // Pre-i18n saves have no key — the stored English text must render.
  assert.strictEqual(I18N.itemText("no-such-key", "pt", "A red leaf"), "A red leaf");
  assert.strictEqual(I18N.itemHint("no-such-key", "es", "Look under trees."), "Look under trees.");
  assert.strictEqual(I18N.itemText("park-feather", "pt"), "Uma pena");
  assert.strictEqual(I18N.itemHint("beach-jellyfish", "es"), "Solo mira — nunca toques.");
  assert.strictEqual(I18N.placeName("beach", "id", "Beach"), "Pantai");
  assert.strictEqual(I18N.placeName("no-such-place", "id", "Beach"), "Beach");
});

check("i18n: translations are real — no item text/hint is just copied English", function () {
  ["id", "pt", "es"].forEach(function (l) {
    Object.keys(I18N.ITEMS).forEach(function (k) {
      assert.notStrictEqual(I18N.ITEMS[k].text[l], I18N.ITEMS[k].text.en, k + " text/" + l);
      assert.notStrictEqual(I18N.ITEMS[k].hint[l], I18N.ITEMS[k].hint.en, k + " hint/" + l);
    });
    // Only two UI strings are legitimately identical across languages:
    // "🔍 Zoom" (same word everywhere) and "#" (punctuation).
    var identical = Object.keys(I18N.STRINGS).filter(function (k) {
      return I18N.STRINGS[k][l] === I18N.STRINGS[k].en;
    });
    assert.deepStrictEqual(identical.sort(), ["camera.zoom", "results.thRank"], l + " identical=" + identical);
  });
});

console.log("\n" + passed + " checks passed.");
