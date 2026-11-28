/* Trailo — zoom E2E test via CDP (Node built-in WebSocket, no deps).
   Drives chrome-headless-shell with a FAKE camera device through:
   home -> setup -> hunt -> camera modal (live fake stream, zoom slider)
   -> zoom 2x snap (cropped photo) -> zoom reset on reopen -> 1x snap
   -> upload still works -> timer ticks -> vote -> results.
   The fake device has no hardware zoom, so the digital-zoom path is
   what gets exercised here; native track zoom needs a physical phone.
   Run: node tests/e2e-zoom.mjs  (expects http server on 127.0.0.1:8123
   and chrome-headless-shell on CDP port 9222 launched WITH
   --use-fake-device-for-media-stream --use-fake-ui-for-media-stream) */
import { writeFileSync, mkdirSync } from "node:fs";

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

// 1. Setup + hunt (Beach / Kids 5-8 / 15 min)
await cdp.evaljs("document.querySelector('#btn-start').click()");
await sleep(300);
await cdp.evaljs(`
  (function(){
    document.querySelectorAll('#place-options .opt')[3].click(); // Beach
    document.querySelectorAll('#age-options .opt')[0].click();   // Kids 5-8
    document.querySelectorAll('#duration-options .opt')[0].click(); // 15 min
    return true;
  })()`);
await cdp.evaljs("document.querySelector('#btn-begin').click()");
await sleep(500);
check("hunt screen shown", await cdp.evaljs("!document.querySelector('#screen-hunt').classList.contains('hidden')"));

// 2. Mark item 1 found -> camera modal opens with a LIVE fake stream
await cdp.evaljs("document.querySelector('#hunt-list .item .check').click()");
await cdp.waitFor(() => cdp.evaljs(`
  (function(){
    const v = document.querySelector('#camera-video');
    return v && v.videoWidth > 0 && !document.querySelector('#btn-snap').disabled;
  })()`), 10000, "live fake camera stream");
check("live camera stream is playing (fake device)", true);
check("zoom slider shown when live camera is active", await cdp.evaljs(`
  (function(){
    const row = document.querySelector('#zoom-row');
    const s = document.querySelector('#zoom-slider');
    return !row.classList.contains('hidden') &&
      s.min === '1' && s.max === '4' && s.step === '0.1' &&
      document.querySelector('#zoom-label').textContent === '1.0×';
  })()`));
check("zoom row is the digital range 1-4x (fake device has no track zoom)", await cdp.evaljs(`
  document.querySelector('#zoom-slider').max === '4'`));
await cdp.shot("11-zoom-live");

// record the fake video frame size for the crop expectations
const frame = await cdp.evaljs(`
  (function(){
    const v = document.querySelector('#camera-video');
    return { w: v.videoWidth, h: v.videoHeight };
  })()`);
check("fake video frame has real dimensions", frame && frame.w > 0 && frame.h > 0, JSON.stringify(frame));

// 3. Set zoom to 2x via the slider
await cdp.evaljs(`
  (function(){
    const s = document.querySelector('#zoom-slider');
    s.value = '2';
    s.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
await sleep(300);
check("zoom label updates to 2.0x", await cdp.evaljs("document.querySelector('#zoom-label').textContent === '2.0×'"));
check("preview video is scaled 2x (digital zoom)", await cdp.evaljs(`
  document.querySelector('#camera-video').style.transform.indexOf('scale(2)') !== -1`));
await cdp.shot("12-zoom-2x");

// 4. Snap at 2x — the saved photo must be the centre crop, not the full frame
await cdp.evaljs("document.querySelector('#btn-snap').click()");
await cdp.waitFor(() => cdp.evaljs("!!document.querySelector('#hunt-list .item img.thumb')"), 8000, "2x photo thumbnail");
const photo2x = await cdp.evaljs(`
  (function(){
    const img = document.querySelector('#hunt-list .item img.thumb');
    return new Promise(function(res){
      const im = new Image();
      im.onload = function(){ res({ w: im.naturalWidth, h: im.naturalHeight, jpeg: img.src.indexOf('data:image/jpeg') === 0 }); };
      im.onerror = function(){ res(null); };
      im.src = img.src;
    });
  })()`);
const expSw = Math.max(1, Math.round(frame.w / 2));
const expSh = Math.max(1, Math.round(frame.h / 2));
const expScale = Math.min(1, 640 / Math.max(expSw, expSh));
const expW2 = Math.max(1, Math.round(expSw * expScale));
const expH2 = Math.max(1, Math.round(expSh * expScale));
check("2x snap saves a valid JPEG photo", photo2x && photo2x.jpeg, JSON.stringify(photo2x));
check("2x photo is the centre crop (half frame, not full frame)", photo2x && photo2x.w === expW2 && photo2x.h === expH2,
  "got " + JSON.stringify(photo2x) + ", expected " + expW2 + "x" + expH2);
check("camera modal closed after snap", await cdp.evaljs("document.querySelector('#camera-modal').classList.contains('hidden')"));

// 5. Reopen the camera (Retake) — zoom must reset to 1x
await cdp.evaljs(`
  (function(){
    const btns = document.querySelectorAll('#hunt-list .item .actions .mini-btn');
    for (const b of btns) { if (b.textContent.indexOf('Retake') !== -1) { b.click(); return true; } }
    return false;
  })()`);
await cdp.waitFor(() => cdp.evaljs(`
  (function(){
    const v = document.querySelector('#camera-video');
    return v && v.videoWidth > 0 && !document.querySelector('#btn-snap').disabled;
  })()`), 10000, "camera reopened");
check("zoom resets to 1x when the camera modal reopens", await cdp.evaljs(`
  document.querySelector('#zoom-label').textContent === '1.0×' &&
  document.querySelector('#zoom-slider').value === '1' &&
  document.querySelector('#camera-video').style.transform === ''`));
await cdp.evaljs("document.querySelector('#btn-camera-cancel').click()");
await sleep(200);
check("cancel closes the modal and keeps the photo", await cdp.evaljs(`
  document.querySelector('#camera-modal').classList.contains('hidden') &&
  !!document.querySelector('#hunt-list .item img.thumb')`));

// 6. Snap at 1x on item 2 — full-frame photo (proves 1x vs 2x differ)
await cdp.evaljs("document.querySelectorAll('#hunt-list .item .check')[1].click()");
await cdp.waitFor(() => cdp.evaljs(`
  (function(){
    const v = document.querySelector('#camera-video');
    return v && v.videoWidth > 0 && !document.querySelector('#btn-snap').disabled;
  })()`), 10000, "camera for item 2");
await cdp.evaljs("document.querySelector('#btn-snap').click()");
await cdp.waitFor(() => cdp.evaljs("document.querySelectorAll('#hunt-list .item img.thumb').length === 2"), 8000, "1x photo thumbnail");
const photo1x = await cdp.evaljs(`
  (function(){
    const imgs = document.querySelectorAll('#hunt-list .item img.thumb');
    const img = imgs[1];
    return new Promise(function(res){
      const im = new Image();
      im.onload = function(){ res({ w: im.naturalWidth, h: im.naturalHeight }); };
      im.onerror = function(){ res(null); };
      im.src = img.src;
    });
  })()`);
const fullScale = Math.min(1, 640 / Math.max(frame.w, frame.h));
const expW1 = Math.max(1, Math.round(frame.w * fullScale));
const expH1 = Math.max(1, Math.round(frame.h * fullScale));
check("1x snap saves the full frame", photo1x && photo1x.w === expW1 && photo1x.h === expH1,
  "got " + JSON.stringify(photo1x) + ", expected " + expW1 + "x" + expH1);
check("1x and 2x photos differ (crop is real, not cosmetic)", photo1x && photo2x &&
  (photo1x.w !== photo2x.w || photo1x.h !== photo2x.h),
  "1x=" + JSON.stringify(photo1x) + " 2x=" + JSON.stringify(photo2x));

// 7. Upload still works after using zoom (item 3, via the file input)
await cdp.evaljs("document.querySelectorAll('#hunt-list .item .check')[2].click()");
await sleep(600);
const doc = await cdp.send("DOM.getDocument", { depth: -1 });
const q = await cdp.send("DOM.querySelector", { nodeId: doc.root.nodeId, selector: "#file-input" });
await cdp.send("DOM.setFileInputFiles", { files: ["/home/hatch/workspace/decalabs/trailo/tests/test-photo.png"], nodeId: q.nodeId });
await cdp.waitFor(() => cdp.evaljs("document.querySelectorAll('#hunt-list .item img.thumb').length === 3"), 8000, "upload thumbnail");
check("photo upload still works after zoom use", await cdp.evaljs(`
  (function(){
    const imgs = document.querySelectorAll('#hunt-list .item img.thumb');
    return imgs.length === 3 && imgs[2].src.indexOf('data:image/jpeg') === 0;
  })()`));

// 8. Regression: timer still ticks, then expiry -> vote -> results
check("timer still counts down", await (async () => {
  const t1 = await cdp.evaljs("document.querySelector('#timer').textContent");
  await sleep(2100);
  const t2 = await cdp.evaljs("document.querySelector('#timer').textContent");
  return t1 !== t2;
})());
await cdp.evaljs(`
  (function(){
    const s = JSON.parse(localStorage.getItem('trailo-save-v1'));
    s.deadline = Date.now() + 3000;
    s.paused = false; s.remainingMs = null;
    localStorage.setItem('trailo-save-v1', JSON.stringify(s));
    return true;
  })()`);
await cdp.send("Page.navigate", { url: BASE });
await cdp.waitFor(() => cdp.evaljs("document.readyState === 'complete'"), 10000, "reload");
await cdp.evaljs("document.querySelector('#btn-resume').click()");
await cdp.waitFor(() => cdp.evaljs("!document.querySelector('#screen-vote').classList.contains('hidden')"), 8000, "vote screen after expiry");
check("timer expiry still reaches the vote board", true);
check("vote board lists the 3 found items", await cdp.evaljs(`
  document.querySelectorAll('#vote-list .vote-item').length === 3`));
await cdp.evaljs("document.querySelector('#btn-see-results').click()");
await sleep(500);
check("results screen still works with a winner", await cdp.evaljs(`
  !document.querySelector('#screen-results').classList.contains('hidden') &&
  document.querySelector('#winner-box h2').textContent.indexOf('wins!') !== -1`));
await cdp.shot("13-zoom-results");

// 9. Hygiene
check("no JS exceptions or console errors during the whole run", cdp.consoleErrors.length === 0, cdp.consoleErrors.slice(0, 3).join(" | "));
check("no failed network requests", cdp.failedRequests.length === 0, cdp.failedRequests.slice(0, 3).join(" | "));
check("no external network requests at any point", cdp.externalRequests.length === 0, cdp.externalRequests.slice(0, 3).join(" | "));

const failed = results.filter((r) => !r.ok).length;
console.log("\n" + (results.length - failed) + "/" + results.length + " zoom e2e checks passed.");
if (failed) { console.log("FAILED CHECKS:"); results.filter((r) => !r.ok).forEach((r) => console.log(" - " + r.name + " — " + r.detail)); }
process.exit(failed ? 1 : 0);
