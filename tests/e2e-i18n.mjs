/* Trailo — i18n end-to-end browser test via CDP (Node built-in WebSocket, no deps).
   Drives chrome-headless-shell through the language feature:
   home (default English, 4-language bar) -> switch to Português, setup and
   hunt list in Portuguese -> switch to Español mid-hunt (list re-renders,
   timer keeps running) -> reload (language + hunt persist) -> Bahasa
   Indonesia -> back to English -> fallback (unknown stored language renders
   English; a pre-i18n save without item keys renders stored English text)
   -> the single-file build loads with languages too.
   Fails (exit 1) on any failed check, console error, failed request, or
   external network request.
   Run: node tests/e2e-i18n.mjs  (expects http server on 127.0.0.1:8123 and
   chrome-headless-shell on CDP port 9222) */
import { writeFileSync, mkdirSync } from "node:fs";

const BASE = "http://127.0.0.1:8123/index.html";
const SINGLE = "file:///home/hatch/workspace/decalabs/trailo/trailo-single-file.html";
const SHOTS = "tests/shots";
mkdirSync(SHOTS, { recursive: true });

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail || "" });
  console.log((ok ? "PASS " : "FAIL ") + name + (detail ? " — " + detail : ""));
  if (!ok) process.exitCode = 1;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function httpJson(path, method = "GET") {
  const res = await fetch("http://127.0.0.1:9222" + path, { method });
  return res.json();
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.handlers = [];
    this.consoleErrors = [];
    this.failedRequests = [];
    this.externalRequests = [];
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
      } else if (msg.method) {
        this.handlers.forEach((h) => h(msg.method, msg.params || {}));
      }
    };
  }
  connect() {
    return new Promise((res, rej) => {
      this.ws.onopen = res;
      this.ws.onerror = (e) => rej(new Error("ws error"));
    });
  }
  send(method, params = {}) {
    return new Promise((res, rej) => {
      const id = ++this.id;
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(fn) { this.handlers.push(fn); }
  async evaljs(expr) {
    const r = await this.send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error("JS exception: " + JSON.stringify(r.exceptionDetails).slice(0, 500));
    return r.result ? r.result.value : undefined;
  }
  async shot(name) {
    const r = await this.send("Page.captureScreenshot", { format: "png" });
    writeFileSync(SHOTS + "/" + name + ".png", Buffer.from(r.data, "base64"));
    console.log("  shot: " + name + ".png");
  }
  async waitFor(fn, timeoutMs = 8000, label = "condition") {
    const t0 = Date.now();
    while (Date.now() - t0 < timeoutMs) {
      try { if (await fn()) return true; } catch (e) { /* retry */ }
      await sleep(250);
    }
    throw new Error("timeout waiting for " + label);
  }
}

const target = await httpJson("/json/new?about:blank", "PUT");
const cdp = new CDP(target.webSocketDebuggerUrl);
await cdp.connect();
cdp.on((method, p) => {
  if (method === "Runtime.exceptionThrown") {
    cdp.consoleErrors.push(JSON.stringify(p.exceptionDetails).slice(0, 400));
  }
  if (method === "Runtime.consoleAPICalled" && p.type === "error") {
    cdp.consoleErrors.push(p.args.map((a) => a.value || a.description || "").join(" ").slice(0, 300));
  }
  if (method === "Network.loadingFailed") {
    cdp.failedRequests.push(p.errorText + " " + (p.type || ""));
  }
  if (method === "Network.responseReceived" && p.response.status >= 400) {
    cdp.failedRequests.push(p.response.status + " " + p.response.url);
  }
  if (method === "Network.requestWillBeSent") {
    const u = p.request.url;
    if (!u.startsWith("http://127.0.0.1:8123") && !u.startsWith("file://") && !u.startsWith("data:") && !u.startsWith("blob:")) {
      cdp.externalRequests.push(u);
    }
  }
});
await cdp.send("Runtime.enable");
await cdp.send("Page.enable");
await cdp.send("Network.enable");
await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await cdp.send("Page.navigate", { url: BASE });
await cdp.waitFor(() => cdp.evaljs("document.readyState === 'complete' && !!document.querySelector('#btn-start')"), 10000, "page load");
await sleep(500);
// Clean slate: an earlier (crashed) run may have left a language + save behind.
await cdp.evaljs("localStorage.clear()");
await cdp.send("Page.navigate", { url: BASE });
await cdp.waitFor(() => cdp.evaljs("document.readyState === 'complete' && !!document.querySelector('#btn-start')"), 10000, "page load after clear");
await sleep(500);

// 1. Default English + language bar
check("language bar shows 4 languages", await cdp.evaljs(`(
  () => {
    const btns = Array.from(document.querySelectorAll('#lang-bar .lang-btn'));
    return btns.length === 4 && btns.map(b => b.getAttribute('data-lang')).join(',') === 'en,id,pt,es';
  })()`));
check("default language is English", await cdp.evaljs(`(
  () => document.querySelector('#lang-bar .lang-btn.selected').getAttribute('data-lang') === 'en' &&
    document.querySelector('.tagline').textContent.indexOf('A new outdoor scavenger hunt') === 0 &&
    document.querySelector('#btn-start').textContent === 'Start a hunt' &&
    document.documentElement.lang === 'en')()`));
await cdp.shot("i18n-01-home-en");

// 2. Switch to Português — home UI changes, choice stored
await cdp.evaljs("document.querySelector('.lang-btn[data-lang=\"pt\"]').click()");
await sleep(300);
check("switch to Português changes home UI", await cdp.evaljs(`(
  () => document.querySelector('.tagline').textContent.indexOf('Uma nova caça ao tesouro') === 0 &&
    document.querySelector('#btn-start').textContent === 'Começar a caça' &&
    document.documentElement.lang === 'pt' &&
    localStorage.getItem('trailo-lang') === 'pt')()`));
check("no empty static strings in Portuguese", await cdp.evaljs(`(
  () => Array.from(document.querySelectorAll('[data-i18n]')).every(el => el.textContent.trim().length > 0))()`));
await cdp.shot("i18n-02-home-pt");

// 3. Setup in Portuguese, start a Beach / 5-8 hunt
await cdp.evaljs("document.querySelector('#btn-start').click()");
await sleep(300);
check("setup screen is translated (Portuguese)", await cdp.evaljs(`(
  () => {
    const h = document.querySelector('#screen-setup h1').textContent;
    const places = Array.from(document.querySelectorAll('#place-options .opt strong')).map(e => e.textContent);
    return h === 'Prepare sua caça' && places.indexOf('Praia') !== -1 && places.indexOf('Parque') !== -1;
  })()`));
await cdp.evaljs(`(
  () => {
    document.querySelectorAll('#place-options .opt')[3].click(); // Beach
    document.querySelectorAll('#age-options .opt')[0].click(); // Kids 5-8
    document.querySelectorAll('#duration-options .opt')[0].click(); // 15 min
    return true;
  })()`);
await cdp.evaljs("document.querySelector('#btn-begin').click()");
await sleep(500);
const firstPt = await cdp.evaljs("document.querySelector('#hunt-list .item .text').textContent");
check("hunt list renders in Portuguese (12 items)", await cdp.evaljs(`(
  () => document.querySelectorAll('#hunt-list .item').length === 12 &&
    document.querySelectorAll('#hunt-list .item .text').length === 12)()`), "first item: " + firstPt);
check("first hunt item is Portuguese, not English", firstPt && firstPt.indexOf("Uma concha menor") !== -1, firstPt);
await cdp.shot("i18n-03-hunt-pt");

// 4. Switch to Español mid-hunt — list re-renders, timer keeps running
const t1 = await cdp.evaljs("document.querySelector('#timer').textContent");
await cdp.evaljs("document.querySelector('.lang-btn[data-lang=\"es\"]').click()");
await sleep(400);
const firstEs = await cdp.evaljs("document.querySelector('#hunt-list .item .text').textContent");
check("mid-hunt switch to Español re-renders the list", firstEs && firstEs !== firstPt && firstEs.indexOf("Una concha más pequeña") !== -1, firstEs);
await sleep(1600);
const t2 = await cdp.evaljs("document.querySelector('#timer').textContent");
check("timer keeps counting after language switch", t1 !== t2, t1 + " -> " + t2);
check("hunt meta + pause button translated (Spanish)", await cdp.evaljs(`(
  () => document.querySelector('#hunt-meta').textContent.indexOf('minutos') !== -1 &&
    document.querySelector('#btn-pause').textContent === '⏸ Pausa' &&
    document.querySelector('#btn-end-early').textContent === 'Terminar ahora')()`));

// 5. Reload — language and hunt persist in Spanish
await cdp.send("Page.navigate", { url: BASE });
await cdp.waitFor(() => cdp.evaljs("document.readyState === 'complete' && !!document.querySelector('#btn-resume')"), 10000, "reload");
check("resume button in Spanish after reload", await cdp.evaljs(`(
  () => document.querySelector('#btn-resume').textContent === 'Continuar la búsqueda guardada' &&
    localStorage.getItem('trailo-lang') === 'es')()`));
await cdp.evaljs("document.querySelector('#btn-resume').click()");
await sleep(500);
check("resumed hunt list still in Spanish", await cdp.evaljs(`(
  () => document.querySelector('#hunt-list .item .text').textContent.indexOf('Una concha más pequeña') !== -1)`));
await cdp.shot("i18n-04-hunt-es");

// 6. Bahasa Indonesia, then back to English
await cdp.evaljs("document.querySelector('.lang-btn[data-lang=\"id\"]').click()");
await sleep(400);
const firstId = await cdp.evaljs("document.querySelector('#hunt-list .item .text').textContent");
check("switch to Bahasa Indonesia re-renders the list", firstId && firstId.indexOf("Kerang yang lebih kecil") !== -1, firstId);
await cdp.evaljs("document.querySelector('.lang-btn[data-lang=\"en\"]').click()");
await sleep(400);
const firstEn = await cdp.evaljs("document.querySelector('#hunt-list .item .text').textContent");
check("switch back to English restores English list", firstEn && firstEn.indexOf("A shell smaller than your thumb") !== -1, firstEn);
check("no empty item text/hint in any language tried", await cdp.evaljs(`(
  () => Array.from(document.querySelectorAll('#hunt-list .item')).every(
    it => it.querySelector('.text').textContent.trim().length > 3 &&
      it.querySelector('.hint').textContent.trim().length > 5))()`));

// 7. Fallback: unknown stored language renders English
await cdp.evaljs("localStorage.setItem('trailo-lang', 'xx')");
await cdp.send("Page.navigate", { url: BASE });
await cdp.waitFor(() => cdp.evaljs("document.readyState === 'complete' && !!document.querySelector('#btn-start')"), 10000, "reload fallback");
check("unknown stored language falls back to English", await cdp.evaljs(`(
  () => document.querySelector('.tagline').textContent.indexOf('A new outdoor scavenger hunt') === 0 &&
    document.querySelector('#btn-start').textContent === 'Start a hunt')()`));
check("missing key returns the key itself (never empty)", await cdp.evaljs(
  "window.TRAILO_I18N.t('no.such.key', 'pt') === 'no.such.key'"));

// 8. Pre-i18n save (items without keys) renders stored English text
await cdp.evaljs(`(
  () => {
    const s = JSON.parse(localStorage.getItem('trailo-save-v1'));
    s.teams.forEach(t => t.items.forEach(it => { delete it.key; }));
    localStorage.setItem('trailo-save-v1', JSON.stringify(s));
    return true;
  })()`);
await cdp.send("Page.navigate", { url: BASE });
await cdp.waitFor(() => cdp.evaljs("document.readyState === 'complete' && !!document.querySelector('#btn-resume')"), 10000, "reload old save");
await cdp.evaljs("document.querySelector('#btn-resume').click()");
await sleep(500);
check("old save without item keys renders stored English text", await cdp.evaljs(`(
  () => document.querySelector('#hunt-list .item .text').textContent.indexOf('A shell smaller than your thumb') !== -1)`));

// 9. Single-file build loads with languages
await cdp.send("Page.navigate", { url: SINGLE });
await cdp.waitFor(() => cdp.evaljs("document.readyState === 'complete' && !!document.querySelector('#btn-start') && !!window.TRAILO_I18N"), 10000, "single-file load");
check("single-file build loads with language bar", await cdp.evaljs(`(
  () => document.querySelectorAll('#lang-bar .lang-btn').length === 4 &&
    !document.querySelector('#screen-home').classList.contains('hidden'))()`));
await cdp.evaljs("document.querySelector('.lang-btn[data-lang=\"id\"]').click()");
await sleep(300);
check("single-file build switches to Indonesian", await cdp.evaljs(`(
  () => document.querySelector('#btn-start').textContent === 'Mulai berburu' &&
    localStorage.getItem('trailo-lang') === 'id')()`));
await cdp.shot("i18n-05-single-id");

// 10. Global hygiene
check("no JS exceptions or console errors during the whole run", cdp.consoleErrors.length === 0, cdp.consoleErrors.slice(0, 3).join(" | "));
check("no failed network requests", cdp.failedRequests.length === 0, cdp.failedRequests.slice(0, 3).join(" | "));
check("no external network requests at any point", cdp.externalRequests.length === 0, cdp.externalRequests.slice(0, 3).join(" | "));

const failed = results.filter((r) => !r.ok).length;
console.log("\n" + (results.length - failed) + "/" + results.length + " i18n e2e checks passed.");
if (failed) { console.log("FAILED CHECKS:"); results.filter((r) => !r.ok).forEach((r) => console.log(" - " + r.name + " — " + r.detail)); }
process.exit(failed ? 1 : 0);
