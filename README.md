# Trailo — Outdoor Scavenger Hunt

**A new outdoor scavenger hunt for your group, ready in ten seconds.**
Built from the DECA "go" idea (id `31c51a0f-d4be-42a5-b996-cd3b040e4519`).
Research behind it: DECA idea research, 28 Nov 2026 (Parábola vs Trailo comparison; the research notes live in the builder's workspace, not in this repo).

**Try it live:** https://omooii.github.io/Trailo/

No accounts. No servers. Fully offline. Free.

## How to run

Open `index.html` directly in a browser (double-click), or serve the folder:

```bash
cd trailo
python3 -m http.server 8123
# open http://127.0.0.1:8123/
```

No build step, no dependencies, no network requests at all.

## How it works

1. **Set up** — pick a place (Park, Campsite, Garden, Beach), an age group
   (Kids 5–8, Kids 9–12, Teens & Adults, Mixed Family), 2–4 teams
   (name + colour), and a duration (15 / 20 / 30 minutes).
2. **Hunt** — every team gets the same list of 12 things to find. Race the
   clock, tap an item when you find it, and snap a photo as proof. The
   timer is real (deadline-based, keeps running in the background) and can
   be paused. The phone is passed between teams.
3. **Vote** — when time is up, the group looks at every find together.
   Any find can be disputed, then the group votes 👍 / 👎 on it.
4. **Results** — standings, winner, and photo highlights. Play again with
   the same setup, or start a new hunt.

## The counting rule (shown in the app)

- A find **with a photo** and no dispute counts.
- A find **without a photo** needs a group vote to count.
- A **disputed** find counts only if the group votes for it.
- Votes: more 👍 than 👎 counts; more 👎 rejects; a tie counts only if
  there is a photo. One vote per device per find (tap again to take it back).
- Tie-break for the winner: whoever finished their last find first,
  then fewest disputes.

## The hunt lists

16 lists (4 places × 4 age groups), 12 items each, hand-written in
`data.js` with a hint per item. Lists are picked deterministically, so the
same place + age group always gives the same list. Every list was verified
by test to have 12 unique, age-suitable items.

## Photos

- Camera first (`getUserMedia`, rear camera), with a file-upload fallback
  that works in any browser. Photos are downscaled on-device (max 640 px,
  JPEG ~0.72) and stored only in `localStorage` — they never leave the phone.
- **Zoom (1–4×) in the camera modal.** The slider appears only while the
  live camera is on. When the phone's camera reports hardware zoom, the
  slider drives the real lens zoom (the photo is already zoomed). Otherwise
  it is digital zoom: the preview is enlarged and the saved photo is the
  centre crop of the frame — exactly what you see is what is saved.
  Zoom resets to 1× every time the camera is closed.
- If storage fills up, the app removes the oldest photos and tells you.

## State

The whole game is saved in `localStorage` (`trailo-save-v1`) on every
change. Reload the page or close the browser mid-hunt and you can resume.
"Save & exit to home" keeps the hunt; "New hunt" clears it.

## Languages

Trailo speaks four languages: **English** (default), **Bahasa Indonesia**,
**Português (Brasil)**, and **Español** (neutral Latin American). The
language bar sits at the top of every screen (🌐 English · Bahasa Indonesia ·
Português · Español); the choice is saved in `localStorage` (`trailo-lang`)
and survives reloads. Everything is translated — every screen, button,
instruction, toast, and all 16 hunt lists (12 items + hint each, 90 unique
items). Switching language mid-hunt re-renders the list in the new language;
the timer keeps running. Translations are hand-written, not machine output.
If a string is ever missing in a language, English is shown instead — the
UI never renders empty. Saves made before languages existed (items without
a translation key) still render their stored English text.

## Files

| File | What it is |
|---|---|
| `index.html` | Screens (home, setup, hunt, vote, results, camera modal) |
| `styles.css` | Mobile-first CSS, no external assets |
| `data.js` | Places, age groups, hand-written item banks, list picker |
| `logic.js` | Pure scoring/voting rules (no DOM — unit-tested) |
| `i18n.js` | Translations: 4 languages, UI strings + all 90 hunt items, English fallback |
| `app.js` | State machine, timer, camera, persistence, language switching |
| `build-single-file.py` | Rebuilds `trailo-single-file.html` from the sources: `python3 build-single-file.py` |
| `trailo-single-file.html` | The whole app in one file — double-click to open, works offline |
| `tests/unit.js` | Node unit tests incl. dictionary completeness + fallback: `node tests/unit.js` |
| `tests/e2e.mjs` | Headless-Chrome end-to-end test (CDP, no deps): `node tests/e2e.mjs` |
| `tests/e2e-zoom.mjs` | Zoom end-to-end test with a fake camera (CDP): `node tests/e2e-zoom.mjs` |
| `tests/e2e-i18n.mjs` | Language end-to-end test (CDP): `node tests/e2e-i18n.mjs` |
| `VERIFICATION.md` | What was tested and the results |

## Honest limitations

- **Multiplayer is parked.** One phone, pass-the-phone. There is no live sync between phones;
  teams share one device. That is the design (offline, no server).
- **One vote per device.** The group votes together on one phone; the app
  cannot stop someone voting twice on different phones, because there is
  no server. For a family game this is fine.
- **Photos live in `localStorage`.** A few dozen downscaled photos fit
  (each ~40–90 KB); very long games with many photos may hit the browser
  quota — the app drops the oldest photos first and warns you.
- **Camera verified on a physical phone** (28 Nov 2026, Android Chrome
  via GitHub Pages): live preview and Snap both work. **Native hardware
  zoom is not yet verified on a phone** — only the digital-zoom path was
  tested end-to-end (headless fake camera, which reports no track zoom);
  on a phone whose camera reports a zoom capability the slider drives the
  real lens zoom instead, and that path still needs a real-phone check.
- **No service worker.** If you open it over HTTP, the first load needs
  the network once; after that the open app works fully offline, and
  opening it as a `file://` works fully offline from the start.
- **Four languages, one still unverified on a phone.** English, Bahasa
  Indonesia, Português (Brasil) and Español are verified in headless
  Chrome (see VERIFICATION.md §6); a native speaker has not yet reviewed
  the Portuguese/Spanish wording on a real phone.
- **No monetisation.** No payments, no ads, no accounts — by design.
