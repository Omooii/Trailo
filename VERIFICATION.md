# Trailo — Verification Report (28 Nov 2026)

Built and verified 28 Nov 2026. Everything below was actually run; numbers
are real test output, not estimates.

## 1. Unit tests — `node tests/unit.js`

**Result: 18/18 checks passed.**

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
