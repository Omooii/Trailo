# Trailo — Verification Report (28 Nov 2026)

Built and verified 28 Nov 2026. Everything below was actually run; numbers
are real test output, not estimates.

## 1. Unit tests — `node tests/unit.js`

**Result: 31/31 checks passed** (current file: 18 original + 5 zoom (§5a) + 8 i18n (§6a)).

- All 16 place × age lists: exactly 12 items, no duplicates, every item
  has text + hint, ids well-formed.
- Lists are deterministic (same input → same output) and differ across
  places and ages.
- Every age group has ≥ 12 candidates in every place bank.
- 5–8 lists contain only age-suitable items (no teen-only content).
- Voting/scoring rules (`logic.js`): photo = accepted; no photo = pending;
  disputed yes>no = accepted; no>yes = rejected; tie with photo =
  accepted; tie without photo = rejected; disputed with no votes =
  pending; **no-photo + yes majority (undisputed) = accepted**;
  no-photo + no majority = rejected.
- `teamScore` counts only accepted items; `rankTeams` breaks ties by
  earliest finish; `pendingItems` returns only pending finds.

## 2. End-to-end browser test — `node tests/e2e.mjs`

Headless Chrome 159 (mobile viewport 390×844), full flow driven over CDP,
zero dependencies. **Result: 36/36 checks passed** (final run, after fixes).

Flow covered, all passing:
- Home → setup (Beach / Kids 5–8 / 15 min / 2 teams, rename to "Foxes")
  → hunt screen with a real 15:00 countdown that visibly ticks.
- Mark item found → camera modal opens; **no camera in headless, so the
  fallback message appears** ("Camera not available… use upload") and the
  item stays found without a photo.
- Photo upload via file input: attached, downscaled to a JPEG data URL
  (< 200 KB), modal closes.
- Second item found without a photo; team 2 tab switch + 1 find.
- **Reload → Resume**: hunt state intact (2 found, 1 photo for team 1).
- Pause: timer freezes (verified over 1.5 s); resume restarts it.
- **Timer expiry** (deadline forced to +3 s): auto-advances to the vote board.
- Vote board: 3 found items listed; photo item "✓ Counts", no-photo item
  "Needs a vote".
- Dispute photo item + vote 👎 → flips to "✕ Rejected".
- Vote 👍 on the no-photo item → flips to "✓ Counts".
- Results: winner "Foxes wins!" (1 counted find vs 0), standings table
  (2 teams), photo highlights.
- **Offline** (network cut while the app is open): new hunt starts, a
  find can be marked, state saves to localStorage — all with zero failed
  requests.
- **file:// smoke test**: app loads directly as a static file, a hunt
  starts, and it persists across reload (Resume offered).
- Hygiene for the whole run: **0 JS exceptions, 0 console errors,
  0 failed requests, 0 external network requests** (every request was
  local or data:).

Screenshots (viewed): `tests/shots/01-home.png` … `10-offline-hunt.png`
— home, setup, hunt, camera fallback, photo attached, resumed hunt,
vote board, votes cast, results, offline hunt. Layout verified visually
on a 390 px phone viewport.

## 3. Bugs found by testing — all fixed and re-tested

1. **Garden / Kids 5–8 list had only 11 items.** The bank had 11
   age-suitable candidates. Fixed by tagging "A flower that opens in the
   sun" as 5–8-suitable (concrete and simple). Re-test: 12/12.
2. **Vote logic bug (real): a no-photo find could never count.** The old
   `itemStatus` returned "pending" for any undisputed no-photo item
   regardless of votes, so the Yes/No buttons on the vote board did
   nothing. Fixed: votes now decide any voted item (yes>no counts,
   no>yes rejects, tie goes to the photo); a dispute with no votes yet
   stays "pending". Two new unit tests cover this.
3. **Team tab showed the counting score, labelled "found".** A found
   item without a photo is pending, so the tab under-counted ("1 / 12
   found" while 2 items were found). Fixed: the tab now shows the real
   found count; the vote screen still shows the counting score.
4. **Team colour swatches overflowed on a 390 px screen.** The 4th
   swatch was cut off. Fixed with a shrinkable input + smaller swatches;
   verified visually — all 4 fit.

## 4. Not tested (stated honestly)

- **Physical phone camera.** Headless Chrome has no camera, so only the
  graceful-failure + upload-fallback path was tested. The live
  `getUserMedia` path needs a real phone test.
- **Real multi-player session.** The flow was driven by one automated
  client; a family playing together on one phone was not observed.
- **iOS Safari / Android Chrome.** Tested only in Chromium 159 headless.
  The code uses only standard web APIs (`getUserMedia`, `FileReader`,
  `localStorage`, `AudioContext`), but Safari quirks were not checked.
- **Many-photo storage pressure.** The quota guard (drop oldest photos)
  is implemented but was not triggered in testing (only 1 photo used).
- **DECA launch test.** No `start_test` / paid test was run (blocked by
  design). The DECA "expected signup rate" / CPC figures were not used
  as evidence anywhere.

## Real-phone test by Tatang (28 Nov 2026, 10:23 WIB)
- Upload path VERIFIED on his Android phone: 1 photo uploaded (garden bush), appears in "Photo highlights", standings correct (Team Red 1/12, Team Blue 0/12, 0 disputes).
- This confirms the fix for the upload crash (removing `capture="environment"`) works on a real device.
- Live camera (getUserMedia) still untested on a physical phone — the photo above came via the upload path.

## Live camera verified on real phone (28 Nov 2026, 10:34 WIB)
- GitHub Pages live at https://omooii.github.io/Trailo/ (repo github.com/Omooii/Trailo, commit bc022db).
- Tatang opened the Pages URL in Chrome on his Android phone: live camera preview works (real scene visible), "Snap photo" button enabled. Live camera path now VERIFIED on a physical phone.
- Root cause of the earlier failure: the app was opened as a downloaded file (content://), which is not a secure context, so getUserMedia was blocked. Hosting on GitHub Pages (HTTPS) fixed it.

## 5. Camera zoom 1–4× (28 Nov 2026)

Tatang asked for zoom so far-away items can be seen in detail while hunting.

What was built:
- Zoom slider (1–4×, with a live "1.0×"–"4.0×" label) in the camera modal,
  shown ONLY while the live camera is on. When the camera is unavailable the
  modal shows only the upload fallback (no zoom control, no black video box).
- Native track zoom when the camera reports it: `track.getCapabilities().zoom`
  (min/max/step) drives the slider range (capped at 4×) and the level is set
  with `track.applyConstraints({advanced: [{zoom}]})`, so the saved photo is
  already zoomed by the lens. If `applyConstraints` refuses at runtime, the
  app falls back to digital zoom for that session and says so.
- Digital zoom fallback when the track reports no zoom: the preview is
  enlarged with a CSS `scale()` (clipped inside the video frame, so what you
  see is the zoomed window), and at capture time the centre 1/zoom of the
  frame is cropped (`TRAILO_LOGIC.zoomCropRect`, pure and unit-tested) so the
  saved photo matches the preview exactly.
- Zoom resets to 1× every time the camera modal is closed. Upload, timer,
  scoring and voting are untouched.

### 5a. Unit tests — `node tests/unit.js`
**Result: 23/23 checks passed** (18 original + 5 new zoom tests).
- `zoomCropRect`: 1× (and below) returns the full frame; 2× on 640×480 gives
  the centre 320×240; 4× gives the centre 160×120; 2.5× on 1280×720 gives
  the centre 512×288; the crop always stays inside the frame for a range of
  frame sizes and zoom levels.

### 5b. Zoom E2E — `node tests/e2e-zoom.mjs` (fake camera device)
Headless Chrome 159 with `--use-fake-device-for-media-stream`
`--use-fake-ui-for-media-stream`, mobile viewport 390×844.
**Result: 22/22 checks passed** (first run, no fixes needed).
- Live fake stream plays (640×480); zoom slider appears with the digital
  range 1–4×, step 0.1, label "1.0×".
- Slider to 2× → label "2.0×", preview `transform: scale(2)` (screenshot
  `tests/shots/12-zoom-2x.png` — the test pattern is visibly enlarged).
- Snap at 2× → saved photo is **320×240** (the centre crop), not the full
  640×480 frame — the crop is real, not cosmetic.
- Reopening the camera resets zoom to 1× (label, slider, transform cleared).
- Snap at 1× → full 640×480 frame; 1× and 2× photos differ in size.
- Upload still works after using zoom; timer still ticks; forced expiry →
  vote board (3 items) → results with a winner.
- Hygiene: 0 JS exceptions, 0 console errors, 0 failed requests,
  0 external requests.

### 5c. Regression — `node tests/e2e.mjs` re-run after the zoom change
**Result: 36/36 checks passed** (same as before the change). The camera
fallback path (no camera in headless) still shows the fallback message and
the zoom control stays hidden there.

### 5d. Not verified (stated honestly)
- **Native track zoom on a physical phone.** The fake camera reports no zoom
  capability, so only the digital path ran end-to-end. On a phone whose
  camera reports `zoom` in `getCapabilities()`, the slider drives the lens
  instead — that branch is implemented and guarded (falls back to digital
  if `applyConstraints` refuses), but it has not run on real hardware yet.
  Tatang's phone is the place to check it: open the camera, move the slider,
  and see whether the preview zooms smoothly (native) — either way the saved
  photo matches the preview.

## 6. Four languages — English, Bahasa Indonesia, Português (Brasil), Español (28 Nov 2026)

Tatang asked for a language menu so anyone can use Trailo. Four languages:
English (default), Bahasa Indonesia, Português (Brasil), Español (neutral
Latin American).

What was built:
- `i18n.js` (new): 90 UI strings + all 90 hunt items (text + hint each) +
  places, age groups, team colours and durations, in all 4 languages.
  Translations are hand-written, not machine output. Lookups fall back
  English-first, then to the key itself — the UI never renders empty.
  `getLang`/`setLang` store the choice in `localStorage` (`trailo-lang`);
  unknown codes normalise to English.
- `data.js`: every item got a stable slug `key` (e.g. `park-yellow-flower`);
  the saved game stores the key plus the English text/hint.
- `app.js`: items are resolved through the dictionary at render time, so
  switching language mid-hunt re-renders the list (timer keeps running);
  saves made before languages existed (no key) render their stored English
  text. Static strings use `data-i18n` / `data-i18n-html` attributes.
- Language bar at the top of every screen (🌐 English · Bahasa Indonesia ·
  Português · Español), with the current language marked selected.
- `build-single-file.py` (new): rebuilds `trailo-single-file.html` from the
  sources (now 4 script blocks: data, logic, i18n, app). `tests/serve-lna.py`
  (new): static test server that also answers the Local Network Access
  opt-in headers.

### 6a. Unit tests — `node tests/unit.js`
**Result: 31/31 checks passed** (23 previous + 8 new i18n checks).
- Every UI string exists in all 4 languages, non-empty; `{placeholders}`
  in translations match English exactly.
- Every hunt item (90) has text + hint in all 4 languages, non-empty.
- Every hunt-list item key (all 16 lists) resolves in the dictionary.
- Places, ages, colours, durations complete in all 4 languages.
- Fallback: unknown language → English; unknown key → the key itself;
  unknown item key → stored English text; `setLang("xx")` → `"en"`.
- Translations are real: no item text/hint is just copied English in any
  language; only two UI strings are legitimately identical everywhere
  ("🔍 Zoom", "#").

### 6b. Language E2E — `node tests/e2e-i18n.mjs` (new)
Headless Chrome 159 (Playwright `chrome-headless-shell`), mobile viewport
390×844. **Result: 23/23 checks passed** (final run; see §6d for the bug
found on the way).
- Default is English; the bar shows 4 languages.
- Switch to Português: home, setup ("Prepare sua caça", "Praia") and the
  Beach / 5–8 hunt list all render in Portuguese; choice stored.
- Switch to Español mid-hunt: the list re-renders in Spanish, the timer
  keeps counting (15:00 → 14:58), meta + pause button translated.
- Reload: language (Español) and the hunt persist; resume button in Spanish.
- Switch to Bahasa Indonesia, then back to English: list re-renders each
  time; no empty item text/hint in any language tried.
- Fallback: stored language `"xx"` renders English; missing key returns the
  key itself.
- Old save (item keys stripped, as in a pre-i18n save) resumes and renders
  the stored English text.
- The single-file build loads from `file://` with the language bar and
  switches to Indonesian.
- Hygiene: 0 JS exceptions, 0 console errors, 0 failed requests,
  0 external requests.

### 6c. Regressions after the language change
- `node tests/unit.js`: **31/31** (above).
- `node tests/e2e.mjs`: **36/36 checks passed** (same as before).
- `node tests/e2e-zoom.mjs`: **22/22 checks passed** (same as before).
- `trailo-single-file.html` rebuilt (`python3 build-single-file.py`,
  125,757 bytes): 4 script blocks, all parse, no external references.

### 6d. Bug found by testing — fixed and re-tested
- **`t` is not a function (setup render crash).** The rewrite named the
  translate function `t`, but `renderSetup` and `renderHunt` also used `t`
  as the team parameter in `forEach(function (t, …))`. On the second setup
  render (e.g. after picking a place), `t("setup.teamName", …)` called the
  team object instead of the translator and threw — the duration options
  never rendered (0 buttons) and the hunt could not be started from a
  re-rendered setup screen. Found by the i18n E2E run, fixed by renaming
  the parameters (`team` in setup, `tm` in hunt), re-tested: unit 31/31,
  i18n E2E 23/23, old E2E 36/36, zoom E2E 22/22. Lesson: a translate
  function named `t` must never share a name with a loop variable; unit
  tests cannot catch DOM-scope shadowing — only the browser run caught it.
- **Test-environment notes.** The Hatch Chrome 157 in `/opt/meta-chromium`
  refuses to start without WebGL policy switches and blocks loopback
  navigation (`ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS`), so the browser
  runs use the Playwright `chrome-headless-shell` 159
  (`~/.cache/ms-playwright/chromium_headless_shell-1255/...`) on CDP port
  9222 with `--no-proxy-server`, and the server is `tests/serve-lna.py`
  (plain `http.server` plus the LNA opt-in headers) on 127.0.0.1:8123.
  The zoom run additionally uses `--use-fake-device-for-media-stream`
  `--use-fake-ui-for-media-stream`.

### 6e. Not verified (stated honestly)
- **Native-speaker review.** The Portuguese (Brasil) and Spanish (LatAm)
  wording was written carefully but has not been reviewed by a native
  speaker; worth a read-through by one before promoting it widely.
- **Language menu on a real phone.** Verified in headless Chrome only; the
  Pages deploy still needs a check on Tatang's phone (switch language, open
  a hunt list).
- **Observation, not a failure:** 3 dictionary items are never picked by any
  list (`campsite-knot-in-a-rope`, `garden-compost-pile-or-heap`,
  `beach-crab-or-a-crab-shell`) — pre-existing deterministic picker
  behaviour, not caused by this change. They are translated anyway, so they
  work if the picker ever changes.
