/* Trailo — end-to-end browser test via CDP (Node built-in WebSocket, no deps).
   Drives chrome-headless-shell through the full flow:
   home -> setup -> hunt (mark found, camera fallback, photo upload, team
   switch) -> reload/resume -> timer expiry -> vote (dispute + votes)
   -> results -> offline reload. Fails (exit 1) on any failed check,
   console error, failed request, or external network request.
   Run: node tests/e2e.mjs  (expects http server on 127.0.0.1:8123 and
   chrome-headless-shell on CDP port 9222) */
import { writeFileSync, mkdirSync } from "node:fs";
import { execSync } from "node:child_process";

const BASE = "http://127.0.0.1:8123/index.html";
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

// 1. Home
check("home screen visible, no JS errors yet", await cdp.evaljs("!document.querySelector('#screen-home').classList.contains('hidden')"));
check("no external network requests on load", cdp.externalRequests.length === 0, cdp.externalRequests.join(","));
await cdp.shot("01-home");

// 2. Setup
await cdp.evaljs("document.querySelector('#btn-start').click()");
await sleep(300);
check("setup screen shown", await cdp.evaljs("!document.querySelector('#screen-setup').classList.contains('hidden')"));
// pick Beach (4th place option), Kids 5-8 (1st age option), 15 min (1st duration)
await cdp.evaljs(`
  (function(){
    const opts = document.querySelectorAll('#place-options .opt');
    opts[3].click(); // Beach
    const ages = document.querySelectorAll('#age-options .opt');
    ages[0].click(); // Kids 5-8
    const durs = document.querySelectorAll('#duration-options .opt');
    durs[0].click(); // 15 min
    return true;
  })()`);
await sleep(200);
check("setup selections applied", await cdp.evaljs(`
  document.querySelectorAll('#place-options .opt.selected').length === 1 &&
  document.querySelectorAll('#age-options .opt.selected').length === 1 &&
  document.querySelectorAll('#duration-options .opt.selected').length === 1`));
await cdp.shot("02-setup");

// rename team 1 to "Foxes"
await cdp.evaljs(`
  (function(){
    const input = document.querySelector('#team-setup .team-row input');
    input.value = 'Foxes';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
await cdp.evaljs("document.querySelector('#btn-begin').click()");
await sleep(500);
check("hunt screen shown with 15:00 timer", await cdp.evaljs(`
  !document.querySelector('#screen-hunt').classList.contains('hidden') &&
  document.querySelector('#timer').textContent.indexOf('15:') === 0`));
check("12 hunt items rendered for Beach / 5-8", await cdp.evaljs("document.querySelectorAll('#hunt-list .item').length === 12"));
check("timer counts down (deadline-based)", await (async () => {
  const t1 = await cdp.evaljs("document.querySelector('#timer').textContent");
  await sleep(2100);
  const t2 = await cdp.evaljs("document.querySelector('#timer').textContent");
  return t1 !== t2;
})());
await cdp.shot("03-hunt");

// 3. Mark item 1 found -> camera modal opens (getUserMedia must fail in headless, fallback shown)
await cdp.evaljs("document.querySelector('#hunt-list .item .check').click()");
await sleep(800);
check("camera modal opens when an item is marked found", await cdp.evaljs("!document.querySelector('#camera-modal').classList.contains('hidden')"));
check("camera fallback message shown (no camera in headless)", await cdp.evaljs(`
  (function(){
    const e = document.querySelector('#camera-error');
    return !e.classList.contains('hidden') && e.textContent.indexOf('Camera not available') !== -1;
  })()`));
check("item stays found even without a photo", await cdp.evaljs(`
  document.querySelector('#hunt-list .item').classList.contains('found') &&
  document.querySelector('#hunt-list .item .badge') !== null`));
await cdp.shot("04-camera-fallback");

// 4. Upload a photo via the file input fallback
const doc = await cdp.send("DOM.getDocument", { depth: -1 });
const q = await cdp.send("DOM.querySelector", { nodeId: doc.root.nodeId, selector: "#file-input" });
await cdp.send("DOM.setFileInputFiles", { files: ["/home/hatch/workspace/decalabs/trailo/tests/test-photo.png"], nodeId: q.nodeId });
await cdp.waitFor(() => cdp.evaljs("!!document.querySelector('#hunt-list .item img.thumb')"), 8000, "photo thumbnail");
check("uploaded photo attached and downscaled to data URL", await cdp.evaljs(`
  (function(){
    const img = document.querySelector('#hunt-list .item img.thumb');
    return img && img.src.indexOf('data:image/jpeg') === 0 && img.src.length < 200000;
  })()`));
check("camera modal closed after upload", await cdp.evaljs("document.querySelector('#camera-modal').classList.contains('hidden')"));
await cdp.shot("05-photo-attached");

// 5. Mark item 2 found, cancel the camera modal (stays found, no photo)
await cdp.evaljs("document.querySelectorAll('#hunt-list .item .check')[1].click()");
await sleep(400);
await cdp.evaljs("document.querySelector('#btn-camera-cancel').click()");
await sleep(200);
check("second item found without photo", await cdp.evaljs(`
  (function(){
    const items = document.querySelectorAll('#hunt-list .item');
    return items[1].classList.contains('found') && !items[1].querySelector('img.thumb');
  })()`));

// 6. Switch to team 2, mark 1 item found there
await cdp.evaljs("document.querySelectorAll('#team-tabs .teamtab')[1].click()");
await sleep(300);
await cdp.evaljs("document.querySelector('#hunt-list .item .check').click()");
await sleep(400);
await cdp.evaljs("document.querySelector('#btn-camera-cancel').click()");
await sleep(200);
check("team 2 has 1 found item", await cdp.evaljs(`
  document.querySelectorAll('#team-tabs .teamtab')[1].textContent.indexOf('1 / 12') !== -1`));

// 7. Persistence: reload, resume, state intact
await cdp.send("Page.navigate", { url: BASE });
await cdp.waitFor(() => cdp.evaljs("document.readyState === 'complete' && !!document.querySelector('#btn-resume')"), 10000, "reload");
check("resume button appears after reload", await cdp.evaljs("!document.querySelector('#btn-resume').classList.contains('hidden')"));
await cdp.evaljs("document.querySelector('#btn-resume').click()");
await sleep(500);
check("resumed hunt keeps team 1 score (2 found, 1 photo)", await cdp.evaljs(`
  (function(){
    const tabs = document.querySelectorAll('#team-tabs .teamtab');
    return tabs[0].textContent.indexOf('2 / 12') !== -1 &&
      document.querySelectorAll('#hunt-list .item.found').length === 2 &&
      document.querySelectorAll('#hunt-list .item img.thumb').length === 1;
  })()`));
await cdp.shot("06-resumed");

// 8. Pause / resume timer
await cdp.evaljs("document.querySelector('#btn-pause').click()");
await sleep(300);
check("pause shows paused state", await cdp.evaljs("document.querySelector('#timer').textContent.indexOf('⏸') !== -1"));
const pausedText = await cdp.evaljs("document.querySelector('#timer').textContent");
await sleep(1500);
check("paused timer does not move", (await cdp.evaljs("document.querySelector('#timer').textContent")) === pausedText);
await cdp.evaljs("document.querySelector('#btn-pause').click()");
await sleep(300);
check("resume restarts the countdown", await cdp.evaljs("document.querySelector('#timer').textContent.indexOf('⏸') === -1"));

// 9. Force timer expiry via saved deadline, reload, resume -> vote screen
await cdp.evaljs(`
  (function(){
    const s = JSON.parse(localStorage.getItem('trailo-save-v1'));
    s.deadline = Date.now() + 3000;
    s.paused = false; s.remainingMs = null;
    localStorage.setItem('trailo-save-v1', JSON.stringify(s));
    return true;
  })()`);
await cdp.send("Page.navigate", { url: BASE });
await cdp.waitFor(() => cdp.evaljs("document.readyState === 'complete'"), 10000, "reload 2");
await cdp.evaljs("document.querySelector('#btn-resume').click()");
await cdp.waitFor(() => cdp.evaljs("!document.querySelector('#screen-vote').classList.contains('hidden')"), 8000, "vote screen after expiry");
check("timer expiry moves to the vote board", true);
await cdp.shot("07-vote");

// vote screen content: team 1 has 2 found items (1 photo, 1 no-photo), team 2 has 1
check("vote board lists found items per team", await cdp.evaljs(`
  document.querySelectorAll('#vote-list .vote-item').length === 3`));
check("photo item shows as counting, no-photo item needs a vote", await cdp.evaljs(`
  (function(){
    const badges = Array.from(document.querySelectorAll('#vote-list .vote-item .badge')).map(b => b.textContent);
    return badges.indexOf('✓ Counts') !== -1 && badges.indexOf('Needs a vote') !== -1;
  })()`));

// 10. Dispute the photo item, vote No -> it must flip to Rejected
await cdp.evaljs(`
  (function(){
    const items = document.querySelectorAll('#vote-list .vote-item');
    const btns = items[0].querySelectorAll('.mini-btn');
    btns[btns.length - 1].click(); // Dispute
    return true;
  })()`);
await sleep(300);
await cdp.evaljs(`
  (function(){
    const items = document.querySelectorAll('#vote-list .vote-item');
    const no = items[0].querySelector('.vote-btns .no');
    no.click();
    return true;
  })()`);
await sleep(300);
check("disputed photo item voted down shows Rejected", await cdp.evaljs(`
  document.querySelectorAll('#vote-list .vote-item')[0].querySelector('.badge').textContent.indexOf('Rejected') !== -1`));

// 11. Vote Yes on the no-photo item -> it counts
await cdp.evaljs(`
  (function(){
    const items = document.querySelectorAll('#vote-list .vote-item');
    items[1].querySelector('.vote-btns .yes').click();
    return true;
  })()`);
await sleep(300);
check("no-photo item voted up shows Counts", await cdp.evaljs(`
  document.querySelectorAll('#vote-list .vote-item')[1].querySelector('.badge').textContent.indexOf('Counts') !== -1`));
await cdp.shot("08-vote-cast");

// 12. Results
await cdp.evaljs("document.querySelector('#btn-see-results').click()");
await sleep(500);
check("results screen shown with a winner", await cdp.evaljs(`
  !document.querySelector('#screen-results').classList.contains('hidden') &&
  document.querySelector('#winner-box h2').textContent.indexOf('wins!') !== -1`));
check("standings table lists both teams", await cdp.evaljs(`
  document.querySelectorAll('#standings tr').length === 3`)); // header + 2 teams
check("winner is Foxes (1 counted find vs 0)", await cdp.evaljs(`
  document.querySelector('#winner-box h2').textContent.indexOf('Foxes') !== -1`));
await cdp.shot("09-results");

// 13. Offline: with the app already open, cut the network — the loaded app
// must keep working (marking, timer, saving) with zero failed requests.
// (A fresh HTTP navigation while offline cannot work by definition, so the
// honest offline test is: the open app keeps working and state persists.)
await cdp.send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
await cdp.evaljs("document.querySelector('#btn-play-again').click()");
await sleep(500);
check("new hunt starts while offline", await cdp.evaljs(`
  !document.querySelector('#screen-hunt').classList.contains('hidden') &&
  document.querySelectorAll('#hunt-list .item').length === 12`));
await cdp.evaljs("document.querySelector('#hunt-list .item .check').click()");
await sleep(400);
await cdp.evaljs("document.querySelector('#btn-camera-cancel').click()");
await sleep(200);
check("marking a find works while offline", await cdp.evaljs(`
  document.querySelector('#hunt-list .item').classList.contains('found')`));
check("state saved to localStorage while offline", await cdp.evaljs(`
  (function(){
    const s = JSON.parse(localStorage.getItem('trailo-save-v1'));
    return s && s.teams[0].items[0].found === true;
  })()`));
await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await cdp.shot("10-offline-hunt");

// 14. file:// smoke test: the app must also open directly as a static file
// (the way a family would open it from a shared folder), with no network.
await cdp.send("Page.navigate", { url: "file:///home/hatch/workspace/decalabs/trailo/index.html" });
await cdp.waitFor(() => cdp.evaljs("document.readyState === 'complete' && !!document.querySelector('#btn-start')"), 10000, "file:// load");
check("app loads from file:// with no console errors", await cdp.evaljs(`
  !document.querySelector('#screen-home').classList.contains('hidden') &&
  typeof window.TRAILO_DATA !== 'undefined' &&
  typeof window.TRAILO_LOGIC !== 'undefined'`));
await cdp.evaljs("document.querySelector('#btn-start').click()");
await sleep(300);
await cdp.evaljs("document.querySelector('#btn-begin').click()");
await sleep(500);
check("a hunt starts from file://", await cdp.evaljs(`
  !document.querySelector('#screen-hunt').classList.contains('hidden') &&
  document.querySelectorAll('#hunt-list .item').length === 12`));
await cdp.send("Page.navigate", { url: "file:///home/hatch/workspace/decalabs/trailo/index.html" });
await cdp.waitFor(() => cdp.evaljs("document.readyState === 'complete' && !!document.querySelector('#btn-resume')"), 10000, "file:// reload");
check("file:// hunt persists across reload (resume offered)", await cdp.evaljs("!document.querySelector('#btn-resume').classList.contains('hidden')"));

// 14. Global hygiene
check("no JS exceptions or console errors during the whole run", cdp.consoleErrors.length === 0, cdp.consoleErrors.slice(0, 3).join(" | "));
check("no failed network requests", cdp.failedRequests.length === 0, cdp.failedRequests.slice(0, 3).join(" | "));
check("no external network requests at any point", cdp.externalRequests.length === 0, cdp.externalRequests.slice(0, 3).join(" | "));

const failed = results.filter((r) => !r.ok).length;
console.log("\n" + (results.length - failed) + "/" + results.length + " e2e checks passed.");
if (failed) { console.log("FAILED CHECKS:"); results.filter((r) => !r.ok).forEach((r) => console.log(" - " + r.name + " — " + r.detail)); }
process.exit(failed ? 1 : 0);
