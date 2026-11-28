/* Trailo — app logic. Vanilla JS, no build step, no server.
   State lives in localStorage ("trailo-save-v1") so a hunt survives a
   reload and works fully offline. Photos are downscaled JPEG data URLs.
   Languages: English (default), Bahasa Indonesia, Português (Brasil),
   Español. The language is stored in localStorage ("trailo-lang") and
   applies to every screen. Hunt items are stored by key and resolved
   through TRAILO_I18N at render time, so switching language mid-hunt
   re-renders the list; the stored English text/hint is the fallback
   (saves made before languages existed have no key and render English). */
(function () {
  "use strict";
  var SAVE_KEY = "trailo-save-v1";
  var MAX_PHOTO_PX = 640;
  var JPEG_QUALITY = 0.72;
  var I18N = TRAILO_I18N;

  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // ---------- language ----------
  var lang = I18N.getLang();
  function t(key, vars) { return I18N.t(key, lang, vars); }
  function itemText(it) { return I18N.itemText(it.key, lang, it.text); }
  function itemHint(it) { return I18N.itemHint(it.key, lang, it.hint); }
  function placeName(k) { return I18N.placeName(k, lang, TRAILO_DATA.PLACES[k].name); }
  function placeDesc(k) { return I18N.placeDesc(k, lang, TRAILO_DATA.PLACES[k].desc); }
  function ageLabel(k) { return I18N.ageLabel(k, lang, TRAILO_DATA.AGE_GROUPS[k].label); }
  function ageDesc(k) { return I18N.ageDesc(k, lang, TRAILO_DATA.AGE_GROUPS[k].desc); }
  function colorName(n) { return I18N.colorName(n, lang, n); }
  function durationSub(m) { return I18N.durationSub(m, lang, ""); }

  function applyStaticI18n() {
    document.documentElement.lang = lang;
    document.title = t("app.title");
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", t("app.description"));
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (node) {
      node.textContent = t(node.getAttribute("data-i18n"));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-html]"), function (node) {
      node.innerHTML = t(node.getAttribute("data-i18n-html"));
    });
  }
  function renderLangBar() {
    var bar = $("lang-bar");
    if (!bar) return;
    bar.innerHTML = "";
    var globe = el("span", "lang-globe", "🌐");
    globe.setAttribute("aria-hidden", "true");
    bar.appendChild(globe);
    I18N.SUPPORTED.forEach(function (code) {
      var b = el("button", "lang-btn" + (lang === code ? " selected" : ""), I18N.LANGS[code].native);
      b.type = "button";
      b.setAttribute("data-lang", code);
      b.setAttribute("aria-label", I18N.LANGS[code].label);
      b.setAttribute("aria-pressed", lang === code ? "true" : "false");
      b.onclick = function () { setLang(code); };
      bar.appendChild(b);
    });
  }
  function setLang(l) {
    lang = I18N.setLang(l);
    applyStaticI18n();
    renderLangBar();
    // Re-render the current screen so every string (including an
    // in-progress hunt list) switches language.
    if (state) {
      if (state.phase === "hunt") renderHunt();
      else if (state.phase === "vote") renderVote();
      else if (state.phase === "results") renderResults();
      else renderSetup();
    } else if (draft) {
      renderSetup();
    } else {
      renderHome();
    }
  }

  // ---------- state ----------
  var state = null;      // saved game state, or null
  var draft = null;      // setup selections (not yet a game)
  var activeTeam = 0;    // team tab selected during the hunt
  var cameraStream = null;
  var cameraTarget = null; // {team, item}
  var zoomLevel = 1;       // current zoom (1 = no zoom)
  var zoomMode = null;     // "native" (camera hardware zoom) | "digital" (CSS + crop) | null
  var zoomTrack = null;    // video track when native zoom is available
  var timerHandle = null;
  var toastHandle = null;

  function defaultDraft() {
    return {
      place: "park", age: "mixed", durationMin: 20,
      teams: [
        { name: t("team.red"), color: TRAILO_DATA.TEAM_COLORS[0].hex },
        { name: t("team.blue"), color: TRAILO_DATA.TEAM_COLORS[1].hex }
      ]
    };
  }

  function newGameFromDraft(d) {
    var list = TRAILO_DATA.getHuntList(d.place, d.age);
    var teams = d.teams.map(function (t) {
      return {
        name: t.name, color: t.color,
        items: list.map(function (it) {
          return { id: it.id, key: it.key, text: it.text, hint: it.hint, found: false, photo: null, foundAt: null, disputed: false };
        })
      };
    });
    return {
      version: 1, phase: "hunt",
      place: d.place, age: d.age, durationMin: d.durationMin,
      teams: teams, votes: {},
      deadline: Date.now() + d.durationMin * 60000,
      remainingMs: null, paused: false, startedAt: Date.now()
    };
  }

  // ---------- persistence ----------
  function persist() {
    if (!state) return true;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      // Quota: drop the oldest photos and retry once.
      try {
        var photos = [];
        state.teams.forEach(function (t, ti) {
          t.items.forEach(function (it, ii) {
            if (it.photo) photos.push({ ti: ti, ii: ii, at: it.foundAt || 0 });
          });
        });
        photos.sort(function (a, b) { return a.at - b.at; });
        var drop = photos.slice(0, Math.max(1, Math.ceil(photos.length / 2)));
        drop.forEach(function (p) { state.teams[p.ti].items[p.ii].photo = null; });
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
        toast(t("storage.full"));
        return true;
      } catch (e2) {
        toast(t("storage.saveFail"));
        return false;
      }
    }
  }
  function loadSaved() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || s.version !== 1 || !Array.isArray(s.teams)) return null;
      return s;
    } catch (e) { return null; }
  }
  function clearSaved() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
  }

  // ---------- helpers ----------
  function toast(msg) {
    var tEl = $("toast");
    tEl.textContent = msg;
    tEl.classList.remove("hidden");
    if (toastHandle) clearTimeout(toastHandle);
    toastHandle = setTimeout(function () { tEl.classList.add("hidden"); }, 3200);
  }
  function fmtTime(ms) {
    if (ms < 0) ms = 0;
    var s = Math.ceil(ms / 1000);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" + m : m) + ":" + (r < 10 ? "0" + r : r);
  }
  function beep() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      [0, 0.25, 0.5].forEach(function (delay) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.frequency.value = 880;
        g.gain.setValueAtTime(0.15, ctx.currentTime + delay);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.2);
        o.start(ctx.currentTime + delay);
        o.stop(ctx.currentTime + delay + 0.22);
      });
    } catch (e) { /* sound is best-effort */ }
  }
  function voteKey(teamIdx, itemId) { return teamIdx + ":" + itemId; }
  function teamVotes(teamIdx) {
    var out = {};
    var prefix = teamIdx + ":";
    Object.keys(state.votes).forEach(function (k) {
      if (k.indexOf(prefix) === 0) out[k.slice(prefix.length)] = state.votes[k];
    });
    return out;
  }
  function teamScore(teamIdx) {
    return TRAILO_LOGIC.teamScore(state.teams[teamIdx].items, teamVotes(teamIdx));
  }
  function foundCount(teamIdx) {
    var n = 0;
    state.teams[teamIdx].items.forEach(function (it) { if (it.found) n++; });
    return n;
  }

  // ---------- screens ----------
  function show(id) {
    ["screen-home", "screen-setup", "screen-hunt", "screen-vote", "screen-results"].forEach(function (s) {
      $(s).classList.add("hidden");
    });
    $(id).classList.remove("hidden");
    window.scrollTo(0, 0);
  }

  // ---------- home / setup ----------
  function renderHome() {
    var saved = loadSaved();
    $("btn-resume").classList.toggle("hidden", !(saved && saved.phase !== "home"));
    show("screen-home");
  }
  function renderSetup() {
    if (!draft) draft = defaultDraft();
    var places = TRAILO_DATA.PLACES;
    var po = $("place-options"); po.innerHTML = "";
    Object.keys(places).forEach(function (k) {
      var b = el("button", "opt" + (draft.place === k ? " selected" : ""));
      b.innerHTML = '<span class="big">' + places[k].icon + '</span><strong>' + esc(placeName(k)) + '</strong><span class="sub">' + esc(placeDesc(k)) + '</span>';
      b.onclick = function () { draft.place = k; renderSetup(); };
      po.appendChild(b);
    });
    var ao = $("age-options"); ao.innerHTML = "";
    Object.keys(TRAILO_DATA.AGE_GROUPS).forEach(function (k) {
      var b = el("button", "opt" + (draft.age === k ? " selected" : ""));
      b.innerHTML = '<strong>' + esc(ageLabel(k)) + '</strong><span class="sub">' + esc(ageDesc(k)) + '</span>';
      b.onclick = function () { draft.age = k; renderSetup(); };
      ao.appendChild(b);
    });
    var ts = $("team-setup"); ts.innerHTML = "";
    draft.teams.forEach(function (team, i) {
      var row = el("div", "team-row");
      var input = el("input"); input.type = "text"; input.value = team.name;
      input.maxLength = 24; input.setAttribute("aria-label", t("setup.teamName", { n: i + 1 }));
      input.oninput = function () { team.name = input.value.trim() || t("team.number", { n: i + 1 }); };
      row.appendChild(input);
      var sw = el("div", "swatches");
      TRAILO_DATA.TEAM_COLORS.forEach(function (c) {
        var s = el("button", "swatch" + (team.color === c.hex ? " selected" : ""));
        s.style.background = c.hex; s.title = colorName(c.name); s.setAttribute("aria-label", colorName(c.name));
        s.onclick = function () { team.color = c.hex; renderSetup(); };
        sw.appendChild(s);
      });
      row.appendChild(sw);
      if (draft.teams.length > 2) {
        var rm = el("button", "mini-btn", "✕");
        rm.title = t("setup.removeTeam");
        rm.onclick = function () { draft.teams.splice(i, 1); renderSetup(); };
        row.appendChild(rm);
      }
      ts.appendChild(row);
    });
    $("btn-add-team").disabled = draft.teams.length >= 4;
    var doEl = $("duration-options"); doEl.innerHTML = "";
    TRAILO_DATA.DURATIONS.forEach(function (mins) {
      var b = el("button", "opt" + (draft.durationMin === mins ? " selected" : ""));
      b.innerHTML = '<strong>' + mins + ' min</strong><span class="sub">' + esc(durationSub(mins)) + '</span>';
      b.onclick = function () { draft.durationMin = mins; renderSetup(); };
      doEl.appendChild(b);
    });
    show("screen-setup");
  }

  // ---------- hunt ----------
  function renderHunt() {
    stopTimerTick();
    $("hunt-meta").textContent = t("hunt.meta", {
      place: TRAILO_DATA.PLACES[state.place].icon + " " + placeName(state.place),
      age: ageLabel(state.age),
      minutes: state.durationMin,
      teams: state.teams.length
    });
    var tabs = $("team-tabs"); tabs.innerHTML = "";
    state.teams.forEach(function (tm, i) {
      var b = el("button", "teamtab" + (activeTeam === i ? " selected" : ""));
      b.innerHTML = '<span class="dot" style="background:' + tm.color + '"></span>' + esc(tm.name) +
        '<span class="score">' + esc(t("hunt.found", { n: foundCount(i) })) + '</span>';
      b.onclick = function () { activeTeam = i; renderHunt(); };
      tabs.appendChild(b);
    });
    var list = $("hunt-list"); list.innerHTML = "";
    var team = state.teams[activeTeam];
    team.items.forEach(function (it, idx) {
      var text = itemText(it);
      var card = el("div", "item" + (it.found ? " found" : ""));
      var check = el("button", "check", it.found ? "✓" : "");
      check.title = it.found ? t("hunt.markNotFound") : t("hunt.markFound");
      check.setAttribute("aria-label", it.found ? t("hunt.unmarkAria", { item: text }) : t("hunt.markAria", { item: text }));
      check.onclick = function () { toggleFound(activeTeam, idx); };
      card.appendChild(check);
      var body = el("div", "body");
      var txt = el("div", "text", (idx + 1) + ". " + text);
      body.appendChild(txt);
      body.appendChild(el("div", "hint", itemHint(it)));
      if (it.photo) {
        var img = el("img", "thumb"); img.src = it.photo; img.alt = t("hunt.photoAlt", { item: text });
        body.appendChild(img);
      } else if (it.found) {
        body.appendChild(el("span", "badge warn", t("hunt.noPhoto")));
      }
      if (it.found) {
        var acts = el("div", "actions");
        var photoBtn = el("button", "mini-btn primary", it.photo ? t("hunt.retakePhoto") : t("hunt.addPhoto"));
        photoBtn.onclick = function () { openCamera(activeTeam, idx); };
        acts.appendChild(photoBtn);
        if (it.photo) {
          var rm = el("button", "mini-btn", t("hunt.removePhoto"));
          rm.onclick = function () {
            it.photo = null; persist(); renderHunt();
          };
          acts.appendChild(rm);
        }
        body.appendChild(acts);
      }
      card.appendChild(body);
      list.appendChild(card);
    });
    $("btn-pause").textContent = state.paused ? t("hunt.resume") : t("hunt.pause");
    show("screen-hunt");
    startTimerTick();
  }

  function toggleFound(teamIdx, itemIdx) {
    var it = state.teams[teamIdx].items[itemIdx];
    it.found = !it.found;
    it.foundAt = it.found ? Date.now() : null;
    if (!it.found) { it.photo = null; it.disputed = false; }
    persist();
    renderHunt();
    if (it.found) openCamera(teamIdx, itemIdx); // photo is the evidence — offer it right away
  }

  // ---------- timer ----------
  function remainingMs() {
    if (state.paused) return state.remainingMs != null ? state.remainingMs : 0;
    if (state.deadline == null) return 0;
    return Math.max(0, state.deadline - Date.now());
  }
  function startTimerTick() {
    stopTimerTick();
    tickTimer();
    timerHandle = setInterval(tickTimer, 500);
  }
  function stopTimerTick() {
    if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
  }
  function tickTimer() {
    if (!state || state.phase !== "hunt") { stopTimerTick(); return; }
    var rem = remainingMs();
    var total = state.durationMin * 60000;
    var timerEl = $("timer");
    timerEl.textContent = fmtTime(rem) + (state.paused ? " ⏸" : "");
    timerEl.classList.toggle("low", rem <= 60000 && !state.paused);
    var bar = $("timer-progress");
    bar.classList.toggle("low", rem <= 60000);
    bar.firstElementChild.style.width = Math.max(0, (rem / total) * 100) + "%";
    if (rem <= 0 && !state.paused) timeUp();
  }
  function timeUp() {
    stopTimerTick();
    state.phase = "vote";
    state.deadline = null;
    persist();
    beep();
    toast(t("hunt.timesUp"));
    renderVote();
  }

  // ---------- camera ----------
  function downscaleToDataURL(source, sourceW, sourceH, done, crop) {
    var scale = Math.min(1, MAX_PHOTO_PX / Math.max(sourceW, sourceH));
    var canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(sourceW * scale));
    canvas.height = Math.max(1, Math.round(sourceH * scale));
    var ctx = canvas.getContext("2d");
    if (crop) ctx.drawImage(source, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, canvas.width, canvas.height);
    else ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    done(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
  }

  // ---------- camera zoom ----------
  // Slider range for the current mode, or null when zoom is not useful.
  // Native zoom is capped at 4x (the slider's range); digital zoom is 1–4x.
  function zoomRange() {
    if (zoomMode === "native" && zoomTrack) {
      var caps = null;
      try { caps = zoomTrack.getCapabilities(); } catch (e) { caps = null; }
      if (caps && caps.zoom) {
        var min = Math.max(1, caps.zoom.min || 1);
        var max = Math.min(4, caps.zoom.max || 1);
        if (max > min) return { min: min, max: max, step: caps.zoom.step || 0.1 };
      }
      return null;
    }
    if (zoomMode === "digital") return { min: 1, max: 4, step: 0.1 };
    return null;
  }
  function setupZoomSlider() {
    var row = $("zoom-row");
    var range = zoomRange();
    if (!range && zoomMode === "native") {
      // Native zoom turned out unusable — fall back to digital.
      zoomMode = "digital"; zoomTrack = null;
      range = zoomRange();
    }
    if (!range) { row.classList.add("hidden"); return; }
    var slider = $("zoom-slider");
    slider.min = String(range.min);
    slider.max = String(range.max);
    slider.step = String(range.step);
    if (zoomLevel < range.min) zoomLevel = range.min;
    if (zoomLevel > range.max) zoomLevel = range.max;
    slider.value = String(zoomLevel);
    $("zoom-label").textContent = zoomLevel.toFixed(1) + "×";
    row.classList.remove("hidden");
  }
  function applyZoom(level) {
    zoomLevel = level;
    $("zoom-label").textContent = level.toFixed(1) + "×";
    var slider = $("zoom-slider");
    if (slider && parseFloat(slider.value) !== level) slider.value = String(level);
    var video = $("camera-video");
    if (zoomMode === "native" && zoomTrack) {
      video.style.transform = "";
      zoomTrack.applyConstraints({ advanced: [{ zoom: level }] }).catch(function () {
        // Native zoom refused at runtime — fall back to digital zoom.
        zoomMode = "digital"; zoomTrack = null;
        setupZoomSlider();
        applyZoom(level);
        toast(t("camera.zoomFallback"));
      });
    } else if (zoomMode === "digital") {
      video.style.transform = level > 1 ? "scale(" + level + ")" : "";
      video.style.transformOrigin = "center center";
    }
  }
  function resetZoom() {
    zoomLevel = 1;
    zoomMode = null;
    zoomTrack = null;
    var video = $("camera-video");
    video.style.transform = "";
    var slider = $("zoom-slider");
    if (slider) slider.value = "1";
    var label = $("zoom-label");
    if (label) label.textContent = "1.0×";
    $("zoom-row").classList.add("hidden");
  }
  function attachPhoto(dataURL) {
    if (!cameraTarget) return;
    var it = state.teams[cameraTarget.team].items[cameraTarget.item];
    it.photo = dataURL;
    if (!it.found) { it.found = true; it.foundAt = Date.now(); }
    persist();
    closeCamera();
    toast(t("camera.saved"));
    if (state.phase === "hunt") renderHunt();
  }
  function openCamera(teamIdx, itemIdx) {
    cameraTarget = { team: teamIdx, item: itemIdx };
    var it = state.teams[teamIdx].items[itemIdx];
    $("camera-title").textContent = t("camera.title", { item: itemText(it) });
    $("camera-error").classList.add("hidden");
    $("btn-snap").disabled = true;
    $("camera-video").classList.remove("hidden");
    $("btn-snap").classList.remove("hidden");
    resetZoom();
    $("camera-modal").classList.remove("hidden");
    var video = $("camera-video");
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false })
        .then(function (stream) {
          cameraStream = stream;
          video.srcObject = stream;
          $("btn-snap").disabled = false;
          // Zoom: prefer the camera's own zoom when the track offers it
          // (the photo is then already zoomed); otherwise digital zoom
          // (preview scaled + centre crop at capture time).
          var track = stream.getVideoTracks()[0];
          zoomTrack = null; zoomMode = null;
          if (track && track.getCapabilities) {
            var caps = null;
            try { caps = track.getCapabilities(); } catch (e) { caps = null; }
            if (caps && caps.zoom && caps.zoom.max > 1) { zoomMode = "native"; zoomTrack = track; }
            else zoomMode = "digital";
          } else {
            zoomMode = "digital";
          }
          setupZoomSlider();
        })
        .catch(function (err) {
          var msg = t("camera.unavailable", { err: (err && err.name ? err.name : "no camera") });
          var e = $("camera-error");
          e.textContent = msg;
          e.classList.remove("hidden");
          // No live camera: hide the black video box, the Snap button and
          // the zoom control so the upload path is the only option shown.
          video.classList.add("hidden");
          $("btn-snap").classList.add("hidden");
          $("zoom-row").classList.add("hidden");
        });
    } else {
      var e2 = $("camera-error");
      e2.textContent = t("camera.noSupport");
      e2.classList.remove("hidden");
      video.classList.add("hidden");
      $("btn-snap").classList.add("hidden");
      $("zoom-row").classList.add("hidden");
    }
  }
  function closeCamera() {
    if (cameraStream) {
      cameraStream.getTracks().forEach(function (tr) { tr.stop(); });
      cameraStream = null;
    }
    var video = $("camera-video");
    video.srcObject = null;
    $("camera-modal").classList.add("hidden");
    cameraTarget = null;
    resetZoom();
  }

  // ---------- vote ----------
  function renderVote() {
    stopTimerTick();
    var list = $("vote-list"); list.innerHTML = "";
    state.teams.forEach(function (team, ti) {
      var sec = el("div", "card");
      sec.appendChild(el("h3", "", t("vote.counting", { team: team.name, n: teamScore(ti) })));
      var found = team.items.filter(function (it) { return it.found; });
      if (found.length === 0) {
        sec.appendChild(el("p", "muted", t("vote.noFinds")));
      }
      team.items.forEach(function (it) {
        if (!it.found) return;
        var text = itemText(it);
        var vote = state.votes[voteKey(ti, it.id)] || { yes: 0, no: 0, mine: null };
        var status = TRAILO_LOGIC.itemStatus(it, vote);
        var box = el("div", "vote-item");
        var head = el("div", "");
        head.innerHTML = "<strong>" + esc(text) + "</strong>";
        var badge = el("span", "badge " + (status === "accepted" ? "ok" : status === "rejected" ? "bad" : "warn"),
          status === "accepted" ? t("vote.counts") : status === "rejected" ? t("vote.rejected") : t("vote.needsVote"));
        head.appendChild(badge);
        box.appendChild(head);
        if (it.photo) {
          var img = el("img", "thumb"); img.src = it.photo; img.alt = t("hunt.photoAlt", { item: text });
          box.appendChild(img);
        } else {
          box.appendChild(el("p", "muted", t("vote.noPhoto")));
        }
        var disp = el("button", "mini-btn", it.disputed ? t("vote.removeDispute") : t("vote.dispute"));
        disp.onclick = function () {
          it.disputed = !it.disputed;
          persist(); renderVote();
        };
        box.appendChild(disp);
        if (status === "pending" || it.disputed) {
          var btns = el("div", "vote-btns");
          var yes = el("button", "btn yes" + (vote.mine === "yes" ? " chosen" : ""), t("vote.yes"));
          var no = el("button", "btn no" + (vote.mine === "no" ? " chosen" : ""), t("vote.no"));
          yes.onclick = function () { castVote(ti, it.id, "yes"); };
          no.onclick = function () { castVote(ti, it.id, "no"); };
          btns.appendChild(yes); btns.appendChild(no);
          box.appendChild(btns);
          box.appendChild(el("div", "counts", "👍 " + vote.yes + "  ·  👎 " + vote.no + (vote.mine ? "  ·  " + t("vote.yourVote", { vote: vote.mine === "yes" ? "👍" : "👎" }) : "")));
        } else {
          box.appendChild(el("div", "counts", "👍 " + vote.yes + "  ·  👎 " + vote.no));
        }
        sec.appendChild(box);
      });
      list.appendChild(sec);
    });
    show("screen-vote");
  }
  function castVote(teamIdx, itemId, side) {
    var key = voteKey(teamIdx, itemId);
    var v = state.votes[key] || { yes: 0, no: 0, mine: null };
    if (v.mine === side) {
      // tap again to take the vote back
      if (side === "yes") v.yes = Math.max(0, v.yes - 1); else v.no = Math.max(0, v.no - 1);
      v.mine = null;
    } else {
      if (v.mine === "yes") v.yes = Math.max(0, v.yes - 1);
      if (v.mine === "no") v.no = Math.max(0, v.no - 1);
      if (side === "yes") v.yes++; else v.no++;
      v.mine = side;
    }
    state.votes[key] = v;
    persist();
    renderVote();
  }

  // ---------- results ----------
  function renderResults() {
    stopTimerTick();
    // rankTeams() keys votes by item id, but all teams share the same list
    // ids, so rank here with per-team vote maps (same rules as rankTeams).
    var rows = state.teams.map(function (team, idx) {
      return { team: team, score: teamScore(idx), disputes: TRAILO_LOGIC.teamDisputes(team.items), index: idx };
    });
    // Sort with the same rules as TRAILO_LOGIC.rankTeams (score, then
    // earliest finish, then fewest disputes, then team order).
    var lastFind = function (team) {
      var last = null;
      team.items.forEach(function (it) { if (it.found && it.foundAt != null && (last === null || it.foundAt > last)) last = it.foundAt; });
      return last;
    };
    rows.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      var la = lastFind(a.team), lb = lastFind(b.team);
      if (la !== null && lb !== null && la !== lb) return la - lb;
      if (la !== null && lb === null) return -1;
      if (la === null && lb !== null) return 1;
      if (a.disputes !== b.disputes) return a.disputes - b.disputes;
      return a.index - b.index;
    });
    var winner = rows[0];
    var wb = $("winner-box");
    wb.innerHTML = "";
    wb.appendChild(el("div", "trophy", "🏆"));
    wb.appendChild(el("h2", "", t("results.wins", { team: winner.team.name })));
    wb.appendChild(el("p", "", t("results.score", { n: winner.score })));
    if (rows.length > 1 && rows[1].score === winner.score) {
      wb.appendChild(el("p", "muted", t("results.tieNote")));
    }
    var table = $("standings"); table.innerHTML = "";
    var head = el("tr", "");
    head.innerHTML = "<th>" + esc(t("results.thRank")) + "</th><th>" + esc(t("results.thTeam")) + "</th><th style='text-align:right'>" + esc(t("results.thFinds")) + "</th><th style='text-align:right'>" + esc(t("results.thDisputes")) + "</th>";
    table.appendChild(head);
    rows.forEach(function (r, i) {
      var tr = el("tr", "");
      tr.innerHTML = "<td>" + (i + 1) + "</td><td><span class='dot' style='background:" + r.team.color + "'></span>" + esc(r.team.name) + "</td><td class='num'>" + r.score + " / 12</td><td class='num'>" + r.disputes + "</td>";
      table.appendChild(tr);
    });
    var hl = $("highlights"); hl.innerHTML = "";
    var photos = [];
    state.teams.forEach(function (team) {
      team.items.forEach(function (it) {
        if (it.photo && TRAILO_LOGIC.itemStatus(it, state.votes[voteKey(state.teams.indexOf(team), it.id)] || { yes: 0, no: 0 }) === "accepted") {
          photos.push({ team: team, item: it });
        }
      });
    });
    if (photos.length === 0) {
      hl.appendChild(el("p", "muted", t("results.noPhotos")));
    } else {
      photos.slice(0, 8).forEach(function (p) {
        var img = el("img", "thumb"); img.src = p.item.photo; img.alt = p.team.name + " — " + itemText(p.item);
        img.style.marginBottom = "4px";
        hl.appendChild(img);
        hl.appendChild(el("p", "muted", p.team.name + " — " + itemText(p.item)));
      });
    }
    state.phase = "results";
    persist();
    show("screen-results");
  }

  // ---------- wiring ----------
  function bind() {
    $("btn-start").onclick = function () { draft = defaultDraft(); renderSetup(); };
    $("btn-resume").onclick = function () {
      state = loadSaved();
      if (!state) { renderHome(); return; }
      activeTeam = 0;
      if (state.phase === "hunt") renderHunt();
      else if (state.phase === "vote") renderVote();
      else if (state.phase === "results") renderResults();
      else renderSetup();
    };
    $("btn-setup-back").onclick = renderHome;
    $("btn-add-team").onclick = function () {
      if (draft.teams.length >= 4) return;
      var used = draft.teams.map(function (t) { return t.color; });
      var color = TRAILO_DATA.TEAM_COLORS.filter(function (c) { return used.indexOf(c.hex) === -1; })[0] || TRAILO_DATA.TEAM_COLORS[0];
      draft.teams.push({ name: t("team.number", { n: draft.teams.length + 1 }), color: color.hex });
      renderSetup();
    };
    $("btn-begin").onclick = function () {
      state = newGameFromDraft(draft);
      activeTeam = 0;
      persist();
      toast(t("hunt.started"));
      renderHunt();
    };
    $("btn-pause").onclick = function () {
      if (state.paused) {
        state.deadline = Date.now() + (state.remainingMs || 0);
        state.remainingMs = null;
        state.paused = false;
      } else {
        state.remainingMs = Math.max(0, (state.deadline || Date.now()) - Date.now());
        state.deadline = null;
        state.paused = true;
      }
      persist();
      renderHunt();
    };
    $("btn-end-early").onclick = function () {
      stopTimerTick();
      state.phase = "vote";
      state.deadline = null;
      persist();
      renderVote();
    };
    $("btn-hunt-home").onclick = function () {
      stopTimerTick();
      state.phase = "hunt"; // keep the hunt saved; resume returns to it
      persist();
      renderHome();
    };
    $("btn-see-results").onclick = renderResults;
    $("btn-play-again").onclick = function () {
      var d = { place: state.place, age: state.age, durationMin: state.durationMin, teams: state.teams.map(function (t) { return { name: t.name, color: t.color }; }) };
      state = newGameFromDraft(d);
      activeTeam = 0;
      persist();
      renderHunt();
    };
    $("btn-new-hunt").onclick = function () {
      state = null; clearSaved(); draft = defaultDraft(); renderSetup();
    };
    $("btn-snap").onclick = function () {
      var video = $("camera-video");
      if (!video.videoWidth) { toast(t("camera.notReady")); return; }
      if (zoomMode === "digital" && zoomLevel > 1) {
        // Digital zoom: crop the centre of the frame so the saved photo
        // matches the zoomed preview (same window the user sees).
        var crop = TRAILO_LOGIC.zoomCropRect(video.videoWidth, video.videoHeight, zoomLevel);
        downscaleToDataURL(video, crop.sw, crop.sh, attachPhoto, crop);
      } else {
        // No zoom, or native zoom (the track already zooms the frame).
        downscaleToDataURL(video, video.videoWidth, video.videoHeight, attachPhoto);
      }
    };
    $("zoom-slider").addEventListener("input", function (ev) {
      applyZoom(parseFloat(ev.target.value) || 1);
    });
    $("btn-camera-cancel").onclick = closeCamera;
    $("file-input").addEventListener("change", function (ev) {
      var file = ev.target.files && ev.target.files[0];
      ev.target.value = "";
      if (!file) return;
      if (file.type.indexOf("image/") !== 0) { toast(t("camera.notImage")); return; }
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () { downscaleToDataURL(img, img.naturalWidth, img.naturalHeight, attachPhoto); };
        img.onerror = function () { toast(t("camera.cantReadPhoto")); };
        img.src = reader.result;
      };
      reader.onerror = function () { toast(t("camera.cantReadFile")); };
      reader.readAsDataURL(file);
    });
    document.addEventListener("visibilitychange", function () {
      // Timer is deadline-based, so it keeps running honestly in the background.
      if (!document.hidden && state && state.phase === "hunt") tickTimer();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyStaticI18n();
    renderLangBar();
    bind();
    renderHome();
  });
})();
