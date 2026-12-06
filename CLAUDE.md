# Image Ranker

Gamified local photo-ranking app. **One self-contained file: `Image Ranker.html`** (HTML/CSS/JS, no build step, no dependencies except heic2any from cdn.jsdelivr.net for HEIC).

## Golden rule
Never break existing rankings. Data format changes must be additive and backward compatible. Old `ranker-data.json` files must always load.

## Data
- Desktop (Chrome/Edge): `ranker-data.json` next to the HTML via File System Access API (+ `ranker-data.bak.json` session backup). Mirror in localStorage (`imageRanker.v1`) and IndexedDB (`imageRanker` → `kv` → `db`).
- Phone/Safari: browser storage only (localStorage + IndexedDB copy); 💾 button exports backup JSON; `DB.bakAt` = vote count at last backup.
- Kept gallery photos: separate IndexedDB `imageRankerPhotos` → `ph` (`{k,b,n,p,g,h?,r?,t?}`, 1600px JPEG copies; `h` = look-alike fingerprint, `r` = aspect; videos ≤ `KEEP.VIDEO_MAX_MB` stored as the real file with `t` = MIME, else a still named `.mov.jpg`; re-picking a video kept as a still upgrades it in place; pref `KEEP_VIDEOS`) so picked photos survive closing the app (`keepPhotos`, `restoreGallery`, pref `KEEP_GALLERY`). Never touches the rankings DB.
- Every photo once: exact repeats skipped on add (same key); re-encoded look-alikes dropped while saving copies (`printOf`, `findTwin`, `KEEP.DUP_BITS/DUP_COLOR`); old copies get fingerprints once (`backfillPrints`, keeps the most-played twin). Played rating records are never deleted.
- Saving copies holds a screen wake lock; `localStorage imageRanker.keepPending` → "Saving was interrupted" card next launch.
- iOS safe area: no `viewport-fit=cover` + solid `black` status bar, so iOS keeps the page clear of notch, status bar and home bar (env() insets stay as a guard). Do not switch back to cover/translucent.
- Home-screen app: `manifest.webmanifest`, `sw.js` (network-first offline cache), `icon-*.png`, `index.html` redirect. The HTML still works alone from disk.
- `blank()` defines the DB shape: `img` (key → `{id,r,g,w,l,c?,q?,x?,p?}`), `m` match log `[winnerId, loserId, modeIdx, unixSec, q?]`, `cats` (`{id,name,color,g?:'t'}` — `g:'t'` = theme, else subject), `questions`, `fame`, `brackets`, `settings`, `paths`.
- Image key: folders `name|size|lastModified`; phone gallery `g|size|sha256(first 256KB)`.
- `rec.x = 1` = hidden ("never show again"). Never retire/delete photos.

## Ranking
Elo, K decays with games (`kFor`), per-question ratings in `rec.q`. Grid modes use K scales (QUAD_K 0.7, PODIUM_K 0.5, SURVIVOR_K 0.35); `MODE_K` in the history replay must match. `MODE_IDX` values are stored in the log — never renumber.

## Structure
- Modes object: mix, duel, blitz, king, quad, podium, survivor, gauntlet, rematch, detail, sort, clash, bracket. Each has `start/snap/restore`; `MODE_INFO` holds intro text; `setMode()` shows intros.
- Matchup panel (`openMatch`, key M) + Mix meta-mode (`MIX`, `mixNext`).
- `pickGroup`/`pickMatch` matchmaking; `matchPools`.
- Media: `cardEl`, `media()`, videos (`MAX_PLAYING = 3`), HEIC queue (`pumpHeic`, `HEIC_CACHE`), `IMG_MODE` blob→data fallback.
- Library: `addDirHandles`, `scanFolder`, `subTree`, `excluded`, `addGallery` (with `busy()` progress card).
- Settings in `DB.settings` (`PREF_DEF`, `applyPrefs`). Stats: `renderStats` (overview tiles + pages).
- Clicks route through `data-act` → `ACTIONS`.
- Phone UI (≤760px): header = mode pill (`openModeSheet`) + ☰ (`openMenuSheet`, proxies the desktop header buttons); `openSheet` bottom sheets. Touch gestures (Tinder-style, every photo, every mode, `GEST` tunables, `flickAct`): drag up/right = ❤ pick · down/left = ✕ nope (1v1: other wins · Survivor: out) · tap pick · hold `peek`; 1v1 throws the card off screen; ⏭ skip / ↶ undo are round buttons. Phone cards: chrome floats, tags/never in the ⋯ sheet (`openCardSheet`), `deal` animation, `stack4` (Best of 4 landscape → one column). Coach marks once (`localStorage imageRanker.coach`). Saving progress = `#keepPill`.

## Conventions
- Edit in place with small targeted changes; keep it one file.
- Bump `APP_VERSION` (e.g. v1.9 → v1.10) on every push: shown on the opening screen + ☰ menu, and the live site uses it to show "New version ready". `sw.js` fetches app files with `cache: no-store`.
- Test with Playwright (desktop + iPhone 13 viewport); set `DB.settings={SHOW_INTROS:false}; applyPrefs()` in tests so intros don't cover the arena.
- Images always fully visible (never cropped); tags in a chip bar below images.

## Ideas offered, not built
Glicko-style uncertainty (μ−2σ leaderboard), Bradley–Terry / Plackett–Luce refit from the full log with per-mode weights, recency decay, bridging matchmaking.
