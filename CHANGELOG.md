# Changelog

## 0.48.2 — 2026-12-05 (Asia/Calcutta) · Stable (/sow/) + Beta

Steve t237u ("PLEASE bake it in"). Notes + one-revert rollback: **`docs/RELEASE_v0.48.2.md`**. Rollback target: tag `stable-v0.48.1-live-backup` (`490e196`, bundle `index-HS0_VIwY.js`); backup `/workspace/backups/sow-stable-v0.48.1-live-20261205-1002.tgz`. **Code.js change: NO.**
- **Baked LIVE token (F-CF-01):** the Stable Pages build now carries the LIVE bridge token (repo secret `SOW_BRIDGE_TOKEN`). A fresh browser already has the built-in URL and token; Check connection works with no typing. Settings › Sync still lets you override; **Use built-in** (or clearing the boxes) goes back. The sheet still comes from the bridge; `SOW_SHEET_URL` is only a no-bridge fallback.
- Beta is the same app version, built without the LIVE token (TEST copy only).
- The public Stable bundle exposes the token (Steve accepted). The live bridge stays 0.46.2 until Steve deploys the 0.48.0 script.
- Tests: `src/data/bakedSettings.test.ts` (fresh device, override, clear-to-fallback).

## 0.48.1 — 2026-12-05 (Asia/Calcutta) · Stable (/sow/) + Beta

Steve t236u ("It shouldn't be so convoluted"). Notes + rollback: **`docs/RELEASE_v0.48.1.md`**. Rollback target: tag `stable-v0.48.0-live-backup` (`fff6e67`, bundle `index-DT3raJgg.js`); backup `/workspace/backups/sow-stable-v0.48.0-live-20261205-0000.tgz`. **Code.js change: NO**; bridge file unchanged.
- **The bridge is the single source of truth for the sheet (F-CF-02):** after every bridge answer (Check connection, Test sheet, each successful Sync — a ping at most every 10 min) the app stores the bridge's own sheet id and derives the sheet link from it. Settings › Sync shows a read-only **Sheet** row with **Open sheet** instead of the editable Sheet URL box when a bridge is set (the box stays for the no-bridge path).
- **Check connection:** `Sheet: <label> · bridge <version> · Open sheet`. TEST copy by sheet or bridge; on Stable the built-in live bridge's sheet is **LIVE**. Removed the stale `LIVE_SHEET_ID`.
- **No gviz tab check with a bridge set:** no "found no readable teaching tabs" error (stale one cleared); Test sheet asks the bridge; Pull only hidden.
- **Settings writes** store only user-set values (derived sheet link / built-in token never saved back).
- **Baked `SOW_SHEET_URL`** is irrelevant while a bridge is set (documented).
- Fits ARCHITECTURE: pure part `src/sync/bridgeSheetId.ts`, network part `bridgeSheet.ts`, one field `bridgeSheet` in settings, config `BRIDGE_SHEET` in `src/config`.
- Tests: `src/sync/bridgeSheet.test.ts` (9), `src/sync/v046Connection.test.ts` (updated), `submittedSync.test.ts` (ignores pings).

## 0.48.0 — 2026-12-04 (Asia/Calcutta) · Stable (/sow/) + Beta

Steve t216u ("implement to live"). Full notes, bridge deploy steps and rollback: **`docs/RELEASE_v0.48.0.md`**. Brings beta.1 + beta.2 to Stable, plus:
- **Auto-skip on every tick route (F-SK-02):** swipe, Select › Mark, Tick all and Copy now auto-skip too (Set mode only, same rule). One toast per action with the total across children ("Ticked all · N earlier skipped"); its Undo removes all those skips; the main Undo reverts ticks + skips in one step.
- **Skip audit on load (F-SK-03):** after load / sync pull / restore, each child's earlier open past dates before their latest Set tick are skipped; idempotent; normal debounced save; one quiet "N earlier skipped" toast. Sheet data only (never demo).
- **Toast duration (F-TO-01):** Settings › Classroom › Toast duration — Short 2.5 s · Medium 4 s (default = old timing) · Long 7 s for toasts with Undo; plain toasts scale (1.8 s at Medium). Device-only pref `toast.durationMs`.
- **Baked LIVE defaults (F-CF-01):** optional repo secrets `SOW_BRIDGE_TOKEN` / `SOW_SHEET_URL` → Stable build defaults; Settings overrides, clearing falls back; never on Beta. Not set at release time (nothing baked).
- **Bridge 0.48.0 (file, not deployed):** adds Ticks columns K–N itself if the tab is narrower; tests added. `Code.js` stays 0.46.2.
- Rollback: revert to tag `stable-v0.47.2-live-backup` (`feb87a3`, bundle `index-C0OEjAP4.js`) — see the release doc. Backup: `/workspace/backups/sow-stable-v0.47.2-live-20261204-2246.tgz`.
- Fits ARCHITECTURE: pure rules in `src/data` (`commitPlan.ts`, `skipAudit.ts`), one mount-only component in the shell (`SkipAudit.tsx`), config in `src/config` (`TOAST*`, `baked.ts`), no new stores or sync paths.
- Tests: `src/data/commitPlan.test.ts` (bulk), `src/data/skipAudit.test.ts`, `src/config/baked.test.ts`, `src/lib/undoLabel.v048.test.ts` (bulk labels), `apps-script/test/v048.test.ts` (column guard).

## 0.48.0-beta.2 — 2026-12-04 (Asia/Calcutta) · Beta (separate site)

Steve t214u/t215u ("build now"). Stable /sow/ untouched (v0.47.2). Rollback: set `BETA_REF` in steph1420/sow-beta back to `v0.48.0-beta.1`. Backup: `/workspace/backups/sow-pre-v0.48.0-beta.2-20261204-1349.tgz`. **Code.js change: NO**; no bridge change either (`Code.v0.48.0.js` is unchanged and still not deployed).
- **Auto-skip (F-SK-02):** when a child is ticked (Set) on a date, that child's EARLIER dates in the class's date list that are still unticked, not Submitted by hand and not already skipped are skipped. Ticked, already-skipped and later dates are untouched; other children are untouched; unticking never un-skips. Routes: normal tap (and keyboard), hold-to-mark-on-time, tick in the child history sheet. Swipe, Tick all and Copy do not auto-skip. A date whose day is not over yet (IST) is never auto-skipped.
- **One toast:** "Marked · N earlier skipped" (hold: "On time · N earlier skipped") with Undo. The toast's Undo removes just the auto-skips (the tick stays). The main Undo button / Ctrl+Z reverts the tick and its auto-skips together (one undo step; Redo re-applies both). Nothing skipped → the normal behaviour as before.
- **Submitted mode:** same as Skip today — a Submitted-only tick (Set stays off) never auto-skips, and an earlier date that has a hand-ticked Submitted is not skipped. Only a Set tick triggers it (also when made while in Submitted mode via the sheet).
- **Storage:** the existing per-child `skipped` flag; device-only with bridge 0.46.2 exactly as in beta.1 (nothing new is pushed). Code: `src/data/autoSkip.ts`, `src/data/commitPlan.ts`; undo labels in `src/lib/undoLabel.ts`.
- Tests: `src/data/autoSkip.test.ts`, `src/data/commitPlan.test.ts`, `src/lib/undoLabel.v048.test.ts`.

## 0.48.0-beta.1 — 2026-12-03 (Asia/Calcutta) · Beta (separate site)

Steve t211u (Option B, per-child skip, hold to back-date) and t213u ("Do it."). Stable /sow/ untouched (v0.47.2). Rollback: set `BETA_REF` in steph1420/sow-beta back to `v0.47.1`. Backup: `/workspace/backups/sow-pre-v0.48.0-beta.1-20261203-1636.tgz`. **Code.js change: NO** (live bridge stays 0.46.2). New bridge file `apps-script/Code.v0.48.0.js` — not deployed; Steve deploys.
- **Child history sheet (F-CH-01):** a short tap on a name opens that child's dates, newest first (date · topic · tick). Long-press stays Select.
- **Late ticks (F-LT-01):** amber notch on a Set tick marked after midnight IST at the end of its day. No clock times shown; a tick with no marked time is never late.
- **Mark on time (F-LT-02):** press-and-hold a past date's tick box (Set mode) → ticked on time, toast "Marked on time" + Undo. Ticking in the child sheet also counts on time. Settings › Classroom › Hold to mark on time: Short 160 / Medium 300 (default) / Long 480 ms. Moving > 10 px cancels; ignored on today.
- **Skip one child for one date (F-SK-01):** Skip chip on past unticked rows; immediate, Undo toast. The child leaves pending, Share and Quick overview / Overview counts for that date only.
- **Storage:** marks gain `markedAt`, `backDated`, `skipped`, `extraAt` on the device. With bridge 0.46.2 these stay on the device: an extras-only change keeps the tick stamp, the push payload is byte-for-byte the 0.46 one, and a pull keeps the phone's extras. With bridge ≥ 0.48 they sync via Ticks K–N.
- **Bridge 0.48.0 (file only):** Ticks K skipped · L markedAt · M backDated · N extraAt; written only for ops with a valid, newer `extraAt`; headers only once extras exist. Same pushes without extras give the same sheet and pull state as 0.46.2 (test).
- **Config:** `TIMINGS.backDateHoldMs`, `BACKDATE_HOLD_OPTIONS`, `GESTURES.holdCancelPx`, `LATE.istOffsetMs` in `src/config`; new colours/sizes are tokens in `tokens.css`.
- Tests: `src/data/late.test.ts`, `src/data/tickMeta.test.ts`, `src/data/tickMeta.persist.test.ts`, `src/sync/tickExtras.test.ts`, `src/checklist/chrome/childHistory.test.tsx`, `src/prefs/backDateHold.test.ts`, `src/lib/undoLabel.v048.test.ts`, Share/progress skip in `src/share/shareTemplates.test.ts`, config additions, `apps-script/test/v048.test.ts`.
- Known gap (standards rule 9): sync is still timestamp-based (no op-log), as on Stable.

## 0.47.2 — 2026-11-30 (Asia/Calcutta) · Stable (/sow/)

Steve t185u/t190u ("Let's fix it!"): the phone's browser cleared the app's on-device database (marks, pairing token, snapshots) while localStorage survived; the app then showed demo data (Wed 28 · Mon 2) without saying so, and Sync now stayed greyed after pasting the token. Rollback: re-deploy tag `v0.47.1` (commit `0101a8d`, bundle `index-CvBaWCJK.js`); branch `backup/pre-v0.47.2`. **Code.js change: NO.** No sync or contract changes.
- **Ask the browser to keep the data:** `navigator.storage.persist()` at startup (`src/data/hadData.ts`).
- **Data-loss warning:** a per-data-source marker in localStorage (`sow.hadData.<db>`) is set once the device is paired or has synced, and on the first run of this build for a phone that already is. Empty database + marker → an amber banner ("This browser lost the marks… demo data… paste the Bridge token, then Sync now") instead of silent demo; it hides once sheet data is back.
- **Bridge token field:** saved when you leave the field, and a typed token + bridge URL enable Sync now (it saves them first).
- Tests: `src/data/hadData.test.ts` (7), incl. "after a wipe the demo seed queues nothing to push".

## 0.47.1 — 2026-11-03 (Asia/Calcutta) · Stable (/sow/) + Beta

Steve t127u ("safe bet would be to have a collapse button instead of auto-hide show... push to stable"). Rollback: re-deploy tag `v0.47.0` (bundle `index-CMvs503c.js`); branch `backup/pre-v0.47.1`, `/workspace/backup-sow-pre-v0.47.1.tgz`. **Code.js change: NO.** No data, sync or contract changes.
- **Manual top-panel collapse:** a chevron in the column header (44 px, keyboard, tokens only) hides or shows the top panel. Scrolling and A–Z jumps never change it. The state is remembered on this device (`sow.panelCollapsed`). Panel overlay and Push A–Z work in both states. `src/checklist/panelCollapse.ts`.
- Retired: scroll-driven auto-hide (`panelSettle.ts` removed) and its Dev options "Panel settle wait" / "Panel move threshold".
- Tests: `src/checklist/panelCollapse.test.ts` (A–Z jump upward keeps the state); e2e `tests/e2e/v047-probe.cjs` updated (19/19).

## 0.47.0 — 2026-11-03 (Asia/Calcutta) · Stable (/sow/)

Steve t126u ("Push it to stable if all the data management logic is safe"). Same app as 0.47.0-beta.1. Rollback: re-deploy tag `v0.46.1` (bundle `index-1aIqXr_S.js`); branch `backup/pre-v0.47.0`, `/workspace/backup-sow-pre-v0.47.0.tgz`. **Code.js change: NO.**
- Safety review: no changes to `src/data`, `src/sync`, `src/backup`, `src/demo` (saves, IndexedDB, snapshots, sync queue) or the bridge contract. The grace only changes which rows the Pending list shows; ticks go through the same save path at once. New prefs are device-local (not in the prefs-sync `SYNC_KEYS`).
- New probe `tests/e2e/v047-probe.cjs`: grace, tick survives a reload mid-grace, cancel, panel settle with 0 px row shift, Push A–Z OFF/ON (11/11 pass).

## 0.47.0-beta.1 — 2026-11-03 (Asia/Calcutta) · Beta (separate site)

Steve t116u, t118u (mocks locked, Share = 2a), t123u ("Proceed with 047… toggle option for push a-z"). Rollback: set `BETA_REF` in steph1420/sow-beta back to `v0.46.0-beta.4`; code backup branch `backup/pre-v0.47.0`, `/workspace/backup-sow-pre-v0.47.0.tgz`. **Code.js change: NO.** Stable /sow/ untouched (v0.46.1).
- **Pending grace:** in Pending only, a ticked row stays 3 s (dimmed, struck through, draining bar), then collapses. Tap again to cancel. The tick saves at once. A finger on the list pauses the collapse. `src/checklist/pendingGrace.ts`.
- **Quick overview Share (2a):** footer row [Share | Close], same Share sheet/templates as Overview › Share.
- **Top panel overlay:** the panel floats over the table and never moves while a finger is down. After 120 ms of stillness it hides (≥24 px down) or shows (≥24 px up, or at the top). Rows never jump. Wheel uses 150 ms idle. `src/checklist/panelSettle.ts`.
- **Developer options:** Push A–Z strip down (default OFF), Pending grace, Panel settle wait, Panel move threshold.
- **Config module:** `src/config` holds the timings/thresholds; new colours are tokens in `tokens.css` (no new hex).
- Mocks with codenames: `docs/mockups/v047/`. Tests: `src/config/config.test.ts`, `src/checklist/pendingGrace.test.ts`, `src/checklist/panelSettle.test.ts`, `src/checklist/chrome/QuickOverviewSheet.test.tsx`, `src/prefs/v047Prefs.test.ts`.

## 0.46.1 — 2026-11-01 (Asia/Calcutta) · Stable (/sow/)

Steve t43u ("That's how I remember which version I'm using"). Rollback: re-deploy tag `v0.46.0` (bundle `index-za5Z-ipx.js`), branch `backup/pre-v0.46.1`, `/workspace/sow-build/backup-pre-v0.46.1.tgz`. **Code.js change: NO.**
- **Channel label from the build:** /sow/ now shows "v0.46.1 Stable". The Beta site (`VITE_SOW_FLAVOR=beta`), or any prerelease version, shows "Beta". `channelLabelFor()` in `src/lib/appVersion.ts` replaces the hard-coded 'Beta' (in place since v0.42.0). The sow-beta repo is unchanged (it still builds v0.46.0-beta.4 → "Beta").

## 0.46.0 — 2026-11-01 (Asia/Calcutta) · Stable (/sow/)

Steve t34u ("You handle going live part"), t37u. LIVE bridge Code.js 0.46.2, deployed by Steve at a NEW deployment URL. Everything from 0.46.0-beta.1…beta.4 is now on /sow/. Rollback: re-deploy tag `v0.45.0` (commit `2282bdc`, bundle `index-tFWxJPmk.js`). Backups: branch `backup/pre-v0.46.0-stable`, `/workspace/sow-build/backup-pre-v0.46.0-stable.tgz`. A v0.45.0 rollback needs the old LIVE deployment kept alive, because v0.45.0 has the old URL built in. **Code.js change: YES** (0.46.2, already live).
- **New LIVE bridge URL (t34u):** the built-in default (`src/sync/defaultBridge.ts`) is the new /exec URL.
- **Old phones move over by themselves:** the old address is now in `RETIRED_SYNC_URLS`. If a phone saved the old built-in URL (joined with a code, imported a setup file, or saved the Sync page), it's read as the default, so it uses the new URL with no re-entry. The stored setting isn't rewritten. Any other saved URL is kept. A Developer override is never touched. Beta still never falls back to a LIVE URL, old or new.
- Tests: `src/sync/defaultBridge.test.ts` (new LIVE URL, retired URL → default, override untouched, Beta guard). The `setup-pair` probe now uses the new URL.

## 0.46.0-beta.4 — 2026-11-01 (Asia/Calcutta) · Beta (separate site) · bridge Code.js 0.46.2

Steve t19u, t23u, t24u, t29u. Rollback: set `BETA_REF` in steph1420/sow-beta back to `v0.46.0-beta.3`, or use branch `backup/pre-0.46.2-1950` / `/workspace/sow-build/backup-pre-0.46.2-1950.tgz`. **Code.js change: YES** (`apps-script/Code.js` → 0.46.2, not deployed; Steve pastes it into TEST. The app works with 0.46.1 until then). Bridge rollback: paste back the 0.46.1 Code.js from tag `v0.46.0-beta.3`.
- **A–Z grip (t19u, Q-AZ-1 = B):** a ≡ grip above "A" with a 44 px touch area. Drag it sideways and on lift the strip snaps to the nearest edge (saved in `az.leftSide`). A plain tap does nothing; Enter on the grip moves the strip. `src/checklist/az/azGrip.ts`.
- **Wash follows the swipe direction (t23u):** going right, the wash trails from the left; going left, it trails from the right. It flips only after 2 px of travel (`WASH_DIR_MIN_PX`) so jitter can't make it flicker.
- **Bad bridge reply (t29u):** a reply with no usable sheet data (`{ok:true}`, `state:null`, wrong types) is now an error, so local changes stay dirty and the error is shown. Before, it threw outside the error path.
- **Bridge 0.46.2 (t29u, from the break-it runs):** see BUGS B-0462-1…6:
  - shifted stamps capped at server time,
  - impossible dates rejected in every op, including rename and delete,
  - topics stored as plain text,
  - only whole-number rolls on the class Roster,
  - non-string topics and unknown statuses rejected,
  - tombstones pruned after 60 days and capped at 120.
- **Tests:** `docs/TEST_CATALOG.md`, `tests/adv/` (bridge runs 1–2, browser break-it 1–2, `run-all.sh`), `apps-script/test/v0462.test.ts`, `src/sync/badReply.test.ts`.
- **Handover:** `07_STALL_RULES.md` now has the loop rule (t24u).

## 0.46.0-beta.3 — 2026-11-01 (Asia/Calcutta) · Beta (separate site)

Steve t15u, t16u. Rollback: set `BETA_REF` in steph1420/sow-beta to `v0.46.0-beta.2`. **Code.js change: YES** (bridge 0.46.1; Steve deploys on TEST; the app works on bridge 0.44/0.46.0 until then, the off override just stays on the phone).
- **Submitted look (t15u Q1 → t16u option A):** derived (auto, from Set) Submitted is faded to 40%; manual is solid. Mocks: `/workspace/sow-build/mocks/`.
- **Untick an auto Submitted (t16u):** tapping a derived Submitted unticks it and shows "Auto Submitted unticked · Set stays on" with Undo, which puts the auto tick back. No toast when Set auto-ticks Submitted.
- **Storage:** a manual "off" override `subOff` on the mark, living only while Set stays on (any Set change clears it). Shown Submitted = manual OR (Set AND NOT subOff). Sheet: Ticks!J TRUE = manual on, FALSE = manual off, blank = derived. Push/state carry `subOff` next to `sub`; an old client's push keeps the stored J. Snapshots carry it (`off`).
- Tap cycle in Submitted mode: manual → derived · derived → off (toast) · off/none → manual. Paint off on a Set row = off override; paint on clears it.
- Probes `swipe-single`/`swipe-confirm` now mark the beta.2 blue→wash migration as done (they test a user who chose blue). New real-touch probe `submitted-derived-probe.cjs`.

## 0.46.0-beta.2 — 2026-11-01 (Asia/Calcutta) · Beta (separate site)

Steve t14u, t15u. Rollback: tag `v0.46.0-beta.1` (set `BETA_REF` in steph1420/sow-beta back to it). **Code.js change: NO.**
- **Swipe cue migration (t15u Q2):** a saved "blue" swipe cue becomes trailing wash once per device (`src/prefs/swipeMigration.ts`). A blue synced from the Prefs sheet stamped before the lock is also turned into wash and pushed back. Choosing blue again afterwards sticks.
- **Name-swipe start setting (t14u):** `gestures.nameSwipeFrom` (Off / 30% / 50% / 70%) behaves the same as in v0.45.0. The probe `name-swipe-setting-probe.cjs` passes 16/16 on both builds, so nothing was reverted. See the BUGS note.
- **Docs:** `docs/FEATURE_REFERENCE.md`.

## 0.46.0-beta.1 — 2026-11-01 (Asia/Calcutta) · Beta (separate site)

Steve t4u, t5u, t7u, t8u. Rollback tag/commit: `v0.45.0` / `2282bdc`, branch `backup/pre-v0.46.0`, or `/workspace/backup-sow-pre-v0.46.0.tgz`. **Code.js change: YES** (`apps-script/Code.js` → bridge 0.46.0; Steve deploys it on TEST himself; the app works on bridge 0.44.0 until then). Triangulation: `docs/CODE_TRIANGULATION_v0.46.md`.
- **Beta site (t8u):** new repo `steph1420/sow-beta` builds this tag with `/sow-beta/` and serves https://steph1420.github.io/sow-beta/. The Beta app is always the TEST copy: the TEST /exec is built in, the token never is. It has its own IndexedDB (`sow-beta`) and prefixed settings keys, so it never switches or mixes with the /sow/ app. The steph1420/sow workflow now skips any prerelease version, so Steve's daily app at https://steph1420.github.io/sow/ stays on v0.45.0. Channel labels unchanged (t13u): v0.41.0 = Stable, v0.45.0 = Beta.
- **Submitted (t5u):** Set implies Submitted. A Submitted box is either derived (follows Set) or manual (stays ticked whatever Set does). Tapping Submitted makes it manual; un-ticking a manual one returns it to derived. Old Submitted ticks become manual, with nothing lost and no IndexedDB change. On bridge 0.46 the manual flag syncs as Ticks!J `subManual`, and old manual ticks are migrated with an "only turn on" op. On bridge 0.44 the flag stays on the phone.
- **Swipe (t5u):** each box lights up as the finger passes it, and lift ticks only the lit boxes. Going back un-lights boxes, and going back to the start cancels. Trailing wash is now the default cue. New real-touch probe `swipe-path-probe.cjs` (412×915).
- **Left (t5u):** Left pupils now load back from the phone's store (they were always shown Active after a reload or pull), and marking Left triggers auto-save. Both directions are newer-wins per pupil.
- **Sync speed (t4u, integrity first):** bridge 0.46 writes only the changed Ticks rows (updated in place, new rows appended), and writes Sessions/Roster only when something in them changed. A tab with blank gap rows falls back to the old full rewrite. Test `apps-script/test/v046.test.ts` runs the old 0.44 bridge and the new one on the same pushes and requires identical sheets. Auto-sync on open/foreground is skipped when nothing is waiting and the last sync was under 60 s ago. Manual Sync never skips.
- **Clock-safe newer-wins (t7u):** the app sends `clientNow`. Bridge 0.46 shifts every stamp by (server − phone) when the phone is off by more than 30 s, so a slow phone no longer loses real edits.
- **Dependable "before update" snapshot (t7u):** a new build waits until the snapshot is written and read back from IndexedDB, then activates (3 s cap).
- **Settings › Developer › Bridge URL override (t7u):** masked, accepts only `https://script.google.com/macros/s/…/exec`, blank = built-in.
- **Settings › Sync › Check connection:** shows the sheet (TEST copy / LIVE / other, by sheet id) and the bridge version. Bridge 0.44 doesn't report its sheet, so the label comes from the Settings sheet URL, with a note.
- Handover: `07_STALL_RULES.md` rule 1 corrected per t1u. The 3 minutes is a self-check for progress, not a cap.

## 0.45.0 — 2026-11-01 (Asia/Calcutta) · Beta

Steve t61u (auto-save A, lock icon, restore updates sheet). Rollback: commit `6ea96a1`, branch `backup/pre-v0.45.0`, or `/workspace/sow-pwa-pre-v0.45.0.tgz`. **Code.js change: NO** (per-tick newer-wins already handles restored clears).
- Auto-save: push 2s after ticking stops (max 30s while ticking), flush on pagehide/hidden, queue offline and send on reconnect, pull on open and on return to foreground. Newer timestamp wins.
- Autosave icon left of Undo: hidden at rest, ring → tick fade, dim cloud + count offline, amber on error (tap = retry), reduce-motion = tick fade only.
- Snapshots per channel (IndexedDB v3 `snapshots`): after each change batch, on open, before sync/update. Keep last 50 + one per day for 30 days. Settings › Backups (Back up now, list), ⋮ › Restore snapshot…, amber confirm with ticks then/now and count to undo. Restore saves "Before restore", rewrites phone + sheet with newer stamps, toast "Restored HH:MM · N ticks undone · Undo".
- Fix: first bridge pull of a class replaces local marks (sheet wins), so stale demo/seed ticks no longer leak to the sheet.
- Undo history is cleared by a pull only when the pull changed something.
- Probes: new v045-probe, v045-sync-probe (TEST copy), v0450-shots; topic-sync, sheet-tap, setup-pair probes updated.

## 0.44.5 — 2026-11-01 (Asia/Calcutta) · Beta

Steve t57u/t58u/t61u. Rollback: commit `0d804ca`, branch `backup/pre-v0.44.5`, or `/workspace/sow-pwa-pre-v0.44.5.tgz`. **Code.js change: NO**.

- Date popover (option A, mock `sow-mocks/focus-v1`, LOCKED): rows shown in the checklist get no filled background — a thin green left bar, green date text and a small ✓ at the right, identical on every shown row. Other rows plain. Swipe/hold edit, Add Date pill and the 1|2 toggle unchanged. Columns stay oldest-first on every pick path, incl. swap (`sortedPairs.test.ts`).
- Past (amber) view: the column-header strip is tinted like the page.
- Connections: the Apps Script sync URL and the Beta TEST-copy URL are masked (`https://script.google.com/…/••••••/exec`) unless the field is being edited (`maskUrl.test.ts`).
- Unit test: queued rename/delete ops are sent on Sync and cleared once the bridge applies them (`structFlush.test.ts`).
- Probes fixed: `v040-probe` (relative dates, header opens popover), `sync-flow` + `offline-sync` (Beta channel → TEST copy only, token from `SOW_TEST_BRIDGE_TOKEN`), `sw-update` (/sow/ base path normalised), `v042-shots` (popover instead of the retired Dates sheet). New `v0445-probe.cjs` + `v0445-shots.cjs`.

## 0.44.4 — 2026-11-01 (Asia/Calcutta) · Beta

Steve t56u. Rollback: commit `36b2427`, branch `backup/pre-v0.44.4`, or `/workspace/sow-pwa-pre-v0.44.4.tgz`. **Code.js change: NO**.

- 2-date mode never drops to one column while the class has 2+ dates: a collapsed saved pair (e.g. [2/11, 2/11]) takes the nearest other date (latest earlier date, else next later), oldest first, and the healed pair is saved.
- Picking, in one header column, the other column's date swaps the columns instead of collapsing them to one.
- One column only when the device is set to 1 date or the class has just one date.
- `healPair.test.ts` + `header-dup-probe.cjs` extended (exactly 2 columns, swap pick, reload).

## 0.44.3 — 2026-11-01 (Asia/Calcutta) · Beta

Steve t55u. Rollback: commit `270b529`, branch `backup/pre-v0.44.3`, or `/workspace/sow-pwa-pre-v0.44.3.tgz`. **Code.js change: NO** (bridge stays 0.44.0).

- Column-header dates: picking a date (incl. the other column's date) never adds or duplicates columns. When both slots hold one date, the 2-date view shows ONE column (two columns with the same key made React leave stray header columns that kept multiplying).
- Deleted dates drop out of the shown columns; a saved date pair is self-healed on load (deleted/nonexistent dates removed, duplicates collapsed, oldest first).
- New probe `tests/e2e/header-dup-probe.cjs` (real touch, 412×915, demo data) + `healPair.test.ts`.

## 0.44.2 — 2026-11-01 (Asia/Calcutta) · Beta

Steve t52u. Rollback: commit `2a750a4`, branch `backup/pre-v0.44.2`, or `/workspace/backup-sow-pre-v0.44.2.tgz`. **Code.js change: NO** (bridge stays 0.44.0).

- Deleting a date is ONE undo step: Undo brings back the date, topic and all its ticks ("Restored Wed 30/12 · 2 ticks"); Redo deletes it again ("Deleted Wed 30/12 again"). Old tick steps for that date are folded into it, so Undo never "undoes" invisible ticks.
- Moving a date is ONE undo step ("Moved back to …" / "Moved to … again"); tick steps follow the moved date.
- A delete step survives Sync: delete → Sync → Undo → Sync puts the date and ticks back on the sheet (fresh timestamps beat the delete tombstone). Tick steps are still cleared on Sync.
- Moving a date no longer loses ticks when the target date had stale cleared cells.
- Toast Undo after delete uses the same step as the toolbar.
- Probes v043/v044 use relative dates (were stale after 31 Oct).

## 0.44.1 — 2026-11-01 (Asia/Calcutta) · Beta

Fixes from the TEST-copy bridge run + Steve t51u. Rollback: commit `fb0ae88`, branch `backup/pre-v0.44.1`, or `/workspace/backup-sow-pre-v0.44.1.tgz`. **Code.js change: NO** (bridge stays 0.44.0).

- Sync now works on a bridge-only device whose sheet is not link-readable (was disabled with no tabs found).
- Deleting or moving a date no longer brings the old date back on the sheet (its cleared cells are not sent with the delete/move).
- Moving a date sends only the real ticks: no unticked row per pupil (TEST: 45 rows → 2). Unticked cells of a new date are no longer stored.
- Date dials: ↑ / PageUp = later, ↓ / PageDown = earlier (spinbutton + iOS wheel, same as drag/scroll). Month, Date and Day dials behave the same.
- Tap a value above/below the centre on Month, Date or Day → it glides to the centre and is picked. A drag never picks by tap.
- Add and Edit popups: Cancel button next to ✓ (tap outside still cancels). The touch that opens Edit no longer lands on Cancel.
- New probe `tests/e2e/v0441-probe.cjs`; v043/v044 probes updated for the new arrow direction.

## 0.44.0 — 2026-10-31 (Asia/Calcutta) · Beta

Overview All dates + past LOCKED amber look (mocks overview-v1 dates-list + 3a), 1-date default, Dates sheet retired, real Stable/Beta switch, bridge rename/delete (pt41u). Rollback: tag `v0.43.0` / `d5e88ec`, or branch `backup/pre-v0.44.0`, or `/workspace/backup-sow-pre-v0.44.0.tgz`. **Code.js change: YES (bridge 0.44.0) — NOT deployed**; until Steve pastes it and deploys a New version, moves/deletes stay queued on the device with a note on Sync.

- **Overview:** collapsed cards unchanged; the expanded view is gone. Tap a card or › → **<class> · All dates**: newest first, grouped by month, each row = date, topic (wraps, never truncated), progress bar, set/total, ›, UPCOMING tag for future dates. Swipe ← or hold a row → EDIT over the topic only → the v0.43 edit popup. "+ Add Date" pill.
- **Tap a row** → that date in the Checklist. A **past** date (older than the dates you are on) uses the LOCKED amber look: full-width amber bar "🕘 PAST · Tue 20/10" with "Back to Mon 2 ›", warm tint and a faint PAST watermark. Past ticks stay editable. **Back** returns to the class, dates, 1|2 view and ticks exactly as they were (the past view never touches them).
- **1-date default:** a new device starts on 1 date. A device that already saved its choice (Steve's "2") keeps it. Per device.
- **Old Dates sheet retired:** the dates chip and the `D` key open the date popover. Dead code removed (`DatePanelSheet`, `reorderNote`, old `.dp-sheet` CSS).
- **Stable / Beta switch** (Settings › Sync › Data source, this device): Stable = the built-in LIVE bridge; Beta = the TEST copy bridge URL you paste there (no URL is built in; Beta can't be chosen until a valid `/exec` URL is entered and never falls back to LIVE). Each source has its own local cache (`sow-app` vs `sow-app-beta`). A "BETA · TEST copy" badge shows on Overview, Checklist and the card.
- **Moved / deleted dates sync (pt41u):** moving or deleting a session queues a `rename` / `delete` op (Undo cancels a delete); Sync sends them first. Bridge 0.44.0 adds idempotent `renameSession` (moves the Sessions row and its ticks; refuses if the target already has a session) and `deleteSession` (removes the row and its ticks), plus tombstones so stale ticks can't bring a moved/deleted session back. Older bridge: ops stay queued + note.
- Probes: new `v044-probe.cjs` (30 checks). Old probes moved from the retired Dates sheet to the popover; `dates-scroll-probe.cjs` (retired sheet only) removed. `_launch.cjs` treats probe devices as existing 2-date devices unless `{ fresh: true }`.

## 0.43.0 — 2026-10-31 (Asia/Calcutta) · Beta

Date popover + Add/Edit popup (t18u, t21u, t25u–t33u; t34u "Looks good. Lock it."). Rollback: tag `v0.42.0` / `3a8a39b`, or branch `backup/pre-v0.43.0`. **No Code.js change in this release** (bridge rename/delete still needed — see BUGS).

- **Tap a date header** → popover listing the class's sessions, oldest first. Tap a row = show that date in that column. **Hold** a row or **swipe it left** to edit; the EDIT tab slides over the topic only, so the date stays visible. **＋ Add Date** pill at the bottom. A `1 | 2` switch sets how many dates show — remembered on this device only.
- **Add popup** (centred, dim backdrop, tap outside cancels): squircle cards starting with today; ＋ right of the last adds another (next day); the focused card is edited with the topic box and the Month/Date/Day dials; ✓ saves all.
- **Edit popup:** the date big at top, topic, dials; ✓ saves, 🗑 deletes.
- **Marks move with the date** (Q-V43-3, app-side): moving a session re-keys its ticks to the new date and clears the old date's cells.
- **Clash blocks Save:** moving/adding onto a date that already has a session (or picking the same date twice) greys ✓ and says why.
- **Delete with marks** (t21u): "Delete 2/11 Mon? N marks will be deleted. You can undo." with the real count; a snapshot is kept and the toast offers Undo (restores topic, marks and picked pair).
- **Year bug fixed** — root cause: the Month dial wrapped Dec↔Jan without carrying the year, so the Year showed 2025 beside a 2026 date. Month now carries the year; the popup shows the year in the title instead of a dropdown.
- **Touch:** popover list and popup scroll with a finger (`touch-action: pan-y`, v0.42 lesson).
- Desktop: popup centred under `--wide-scale` zoom.

## 0.42.0 — 2026-10-31 (Asia/Calcutta) · Beta

Dates sheet fixes plus Option A (t2u, t4u, t5u "Mock A." LOCKED Q-DATES-A, t6u). Rollback: tag `v0.41.0` / `2ed120f`, or branch `backup/pre-v0.42.0`. **No Code.js change**: the bridge already returns all Sessions rows.

- **Scrolling:** the Dates sheet now scrolls with a finger on phones. Root cause: it inherited `touch-action: none` from the Quick overview sheet, and every dial (including the read-only Day dial) blocked panning. Done is reachable again.
- **Option A, choosing a date slot:** Date 1 and Date 2 sit as two cards, oldest on the left. Tap a card to edit it ("Editing"); the Year dropdown and Month/Date/Day dials change only that date. One topic box and one main button ("Save Date N"), which adds a session when that date has none. "1 date only" stays. If the change would reorder the pair, the sheet says so and keeps oldest first. Root cause of the old behaviour: `applyPick` always kept Date 1 and replaced Date 2.
- **Picked pair survives reload:** saved on the device (IndexedDB) instead of only in memory.
- **Added dates keep their dot and topic after Sync:** the app now keeps every session the bridge returns, not just the two newest. Root cause: older sessions were dropped once their pending edit was confirmed.
- **Empty topics:** Add session and topic edits both ignore an empty topic instead of one blanking an existing topic.
- **Year dropdown** always matches the date shown on the dials.
- **Channel:** labelled Beta in Settings › About. The Stable/Beta switch itself is still pending.

## 0.41.0 — 2026-10-30 (Asia/Calcutta)

Feature release for Steve's locked v2 mocks plus the v4 date picker (t101u–t108u, "LLooks perfect!!!"). Rollback: tag `v0.40.2` / `2fb2ff7`, or branch `backup/pre-v0.41.0`. **No Code.js change**: the bridge already creates missing session rows from tick and sessions ops.

- **⋮ menu:** Tools and the search icon move into one ⋮ menu (`role=menu`). The Set/Submitted switch is at the top, then Find pupil (/), Filter by name (Ctrl/⌘+F) and Pending only, then Quick overview (O), Copy marks… and Share. The dates chip stays outside the menu, on the right. Undo and redo sit right-aligned, just left of ⋮. Keyboard: Enter opens the menu, arrow keys and Home/End move, Esc closes it and returns focus to ⋮. One tap outside or hardware back also closes it.
- **Scrolling:** scrolling down hides the whole top area. The table header then sits flush at the top: opaque, with a soft shadow and a thin border. Scrolling up brings the top area back.
- **Depth:** one shared set of depth levels (`--depth-1/2/3`, separate Night and Day values) for top bars, sheets, menus, cards and toasts.
- **Undo/redo toasts:** each undo or redo names what changed, e.g. "Undid tick · Name · 28/10" with a Redo button, or "Redid tick all · 2/11 · 44 pupils" with an Undo button. This also works for Ctrl/⌘+Z and Ctrl/⌘+Shift+Z.
- **Dismissing toasts:** every toast can be swiped sideways or tapped to dismiss.
- **Contrast:** one Contrast slider in Settings › Appearance, from Softer to Stronger, for both Night and Day. It changes secondary text, tertiary text and hairlines only; accent colours are untouched. It syncs with the Appearance settings.
- **Any-date picker:** the Dates panel gains a "Pick a date" section.
  - A Year dropdown sits above Month, Date and Day dials. Day turns by itself to the matching weekday.
  - Session dates are dotted. Turn a dial by dragging or with the mouse wheel.
  - Keyboard: ↑/↓ turn the focused dial (PgUp/PgDn by 7), Tab moves between dials, Enter picks.
  - A picked date replaces date 2, and the two dates stay oldest first. "Back to sheet dates" resets the pair.
  - A date with no session offers "Add session" with an optional topic. The new session goes up on the next Sync.
- **Tests:** unit tests for `dial`, `pickDate`, `undoLabel` and `contrast`. New e2e `v041-probe` (52 checks, real touch via CDP plus keyboard). The older probes now open the ⋮ menu instead of Tools.

## 0.40.2 — 2026-10-30 (Asia/Calcutta)

Fix (Steve t96u "Not there yet"): desktop still showed a narrow column. Rollback: tag `v0.40.1` / `0bff11e`. **No Code.js change.**

- Root cause: v0.40.1 only scaled the 560 px phone column by height/640, so a maximised Mac/Brave window (~1440×780 inside) got ×1.2 and a ~670 px strip with big margins on every route — the column width was never allowed to fill the window.
- Fix: a landscape window ≥ 1000 px wide is a desktop window: the same UI fills the full width (no 560 px cap, no separate layout) and scales by inner height / 600 (cap 2.4). Every route (Overview, Checklist, Settings, Sync, More) and the sheets scale. Phones (incl. landscape), portrait tablets and narrow windows are unchanged.
- Measured: 1440×780 ×1.3 · 1280×680 ×1.13 · 1512×860 ×1.43 · 1728×980 ×1.63 · 1920×960 ×1.6 · 2560×1300 ×2.17 · 1024×540 ×1 (fills width, too short to enlarge) — 100 % width on every route.
- Open tabs now check for a new build every 5 minutes while visible (a desktop tab that stays focused never fired the visibility/focus check), then reload onto it between taps.
- Tests: unit `wideScale`/`isDesk`, `updateFlow` poll; e2e `wide-fill-probe` (7 sizes × 5 routes + Quick overview sheet).

## 0.40.1 — 2026-10-30 (Asia/Calcutta)

Fix (Steve t95u): **not scaling to desktop screens.** Rollback: tag `v0.40.0` / `cbe7ada`. **No Code.js change.**

- Root cause: the v0.37.0 widescreen scale was `min(innerHeight / 915, innerWidth / 412, 1.6)`. On laptops and most desktop windows the browser's inner height is below 915 px (1280×800, 1440×900, and 1920×1080 minus browser chrome ≈ 950), so the scale stayed 1 or barely above it. Not a v0.39/v0.40 change, not the service worker (live served the current bundle), not zoom.
- Fix: landscape windows ≥ 1000 px wide scale by `innerHeight / 640` (cap 2). Measured: 1280×800 ×1.25 · 1440×900 ×1.41 · 1920×1080 ×1.69 · 2560×1440 ×2. Phones, tablets in portrait and narrow windows are unchanged.
- Tests: unit `wideScale` (desktop viewports, phone landscape stays 1); e2e `wide-shots` fails if any of the four desktop sizes is unscaled; `keyboard-probe` range updated.

## 0.40.0 — 2026-10-30 (Asia/Calcutta)

Checklist header rework + topic editing + sheet feel (Steve t83u, t84u, t85u–t88u). Rollback: tag `v0.39.0` / `607312c`. **Code.js changed (bridge 0.40.0, backward compatible)** — re-paste + New version to sync topics; until then topic edits stay on the phone with a note. CRDT op log renumbered to v0.41.0.

- Overview cards: **Last:** replaces "Latest:" for a past session (Upcoming / Today unchanged).
- Checklist top header: topic removed; the dates (oldest → newest, e.g. 28/10 · 2/11 ▾) sit on the right. Tapping them opens the **Dates** panel: 1 date / 2 dates, pick which date in 1-date view, and view / edit each session's topic (Save; up to 200 characters). The date chip row is gone (absorbed into the panel).
- Column header is now two rows: **date**, then the **topic** cut with "…". The whole header cell (≥44 px) is one button: tap it for a toast with the full topic (date and topic as two separate buttons would each be under 44 px tall). The Dates panel opens from the top-right dates or **D**. **No counts in the header** (t84u) — counts live in Quick overview. Screen readers hear "Wed 28, topic: <topic> — show full topic". Tapping the header no longer ticks the column.
- **Tick all** moved to a footer row under the list: one button per date column, "Tick all" / "Untick all". Keyboard: Tab to the buttons, or **A** in the grid ticks / unticks the focused date column; **D** opens the Dates panel. The ? sheet lists both.
- Topic edits are saved on the device at once and pushed on the next Sync as `sessions` ops (newer wins on `updatedAt`; missing session rows are created). A bridge older than 0.40.0 ignores them: the edit stays pending and Sync shows "Update bridge script to sync topics".
- **Fix (t85u–t87u): Quick overview needed two taps to close** (backdrop and Close). See BUGS. Every control in every sheet now works on the first tap.
- **Bottom sheets follow the finger 1:1 from the first pixel** (t88u): drag the top of any sheet (Quick overview, Dates, Tools, Copy, More, Shortcuts, Spotlight). Release past 30 % of its height or with a flick (> 0.5 px/ms) closes it; otherwise it springs back. The grab zone consumes the touch so Chrome no longer holds back the first ~15 px of movement. Share sheet keeps its own (already 1:1) drag.
- Tests: unit `topicEdits` (5), `dateLabel` updated, bridge `code.test` +2 (topic newer-wins/ignore/create/reject; old payload → `sessionsApplied: 0`); e2e new `v040-probe` (30 checks), `v040-shots`/`serve-shots` (screenshots), `topic-sync-probe` (routed fake bridge — never the live sheet), `sheet-tap-probe` (one-tap close from all 3 openers + 1:1 drag / 30 % / flick / spring-back); `tickall-probe`, `v039-probe`, `v029-probe`, `tap-probe`, `title-probe`, `keyboard-probe`, `dates-touch-probe` updated for the footer / Dates panel.

## 0.39.0 — 2026-10-30 (Asia/Calcutta)

Header cleanup + quick overview + calendar date order (Steve t74u, t76u–t82u; built without mock lock per t81u). Rollback: tag `v0.38.0` / `d109227`. **No Code.js change.** CRDT op log renumbered to v0.40.0.

- **Dates always in calendar order** (oldest → newest, e.g. 28/10 then 2/11) for chips, columns, headers, Quick overview and Share (t82u LOCKED). The sheet/bridge still stores newest-first; the app flips once (`datesFromSession`). Ticks, undo, keys 1/2 and column focus follow the date itself, not its position.
- **Checklist header**: each tick column now has its date and count on top (e.g. 28/10 · 15/44). Tapping it still ticks/unticks the whole column (the old '−' box, merged in). The top-right '16/44 SET' is gone (it counted only one date). 1-date view shows one header. Header topic and Share default use the newest visible date.
- **Quick overview** sheet: both dates with count, bar, pending and %, plus how many pupils are marked Left. Open with Tools › Quick overview, a swipe up on the Checklist tab (40 px, vertical only, ignores the bottom 16 px OS gesture edge, short haptic; a small grabber shows on the tab), or **O**. Swipe down, Esc or Close shuts it; focus returns when opened by keyboard.
- **Overview**: 'HOME' eyebrow and the '2/11 · pick a class to mark' subtitle removed (no other page had that pattern). Collapsed cards say **Upcoming:** / **Today:** / **Latest:** before the date — the card shows the class's newest open session, which can be in the past, so it only says Upcoming when the date is after today.
- Date chips row kept: it is the only way to switch to 1-date view.
- Share opens on the newest date (same date it opened on before the flip; now it is the second chip).
- Tests: unit `dateLabel` (4), `dateOrder` (4); e2e `v039-probe` (30+ checks), `v039-dogfood` (real touch + keyboard).

## 0.38.0 — 2026-10-30 (Asia/Calcutta)

Spotlight-style quick find + date-column hardening (Steve t67u, t68u; approved t69u). Rollback: tag `v0.37.0` / `5e9dc4b`. **No Code.js change.** CRDT op log renumbered to v0.39.0.

- **/ opens Quick find**: a small HUD at the top shows the word you type; the list stays whole and scrolls live to the best match. Matching ranks roll number, first-name prefix, other-name prefix, multi-word prefix ("kab se"), initials ("rk" → R… K…), part of the name, typo (1 edit for 4+ letters, swaps count as 1), then letters-in-order; ties go by roll. Shows "2 of 3". ↑/↓ or Tab/Shift+Tab cycle, Enter puts you in the grid on that pupil (Space ticks), Backspace edits, Esc closes and returns focus. After 1.5 s idle the HUD stays and the match row lights up. A single letter still lands on the first pupil with that letter. Replaces the old "/" strip mode; the A–Z strip stays clickable (and Tab-focusable with letter keys).
- Mod+F stays a separate filter (hides non-matching pupils).
- Dates: ←/→ move between date boxes, Space ticks only the focused box, Shift+Space both; new **1 / 2** keys tick date 1 / date 2 on the row (2-date view; 33% fewer keys in the dogfood). Focused date column header is highlighted. Screen-reader label names the date ("Wed 28, date 2 of 2").
- 1-date view verified: keyboard, row swipe, name swipe, tap, undo/redo never touch the hidden date.
- **Fix (t71u–t73u): no focus ring with touch on any page.** Rings show only after a real keydown; a tap hides them. Focus is moved on screen change / sheet open only when you were using the keyboard. New `modality-probe` taps through every page and sheet.
- **Fix (t75u): Overview cards all start closed** on load and navigation (the active card used to open itself — behaviour since ≤ v0.28, not v0.37.0). Keyboard landing focuses a card, never opens it.
- Fix: a running A–Z / scroll tween no longer fights keyboard focus; keyboard focus keeps clear of the tab bar.
- Tests: unit `quickSearch.test.ts` (12); `keyboard-probe` now covers quick find + date columns (Ctrl and Cmd runs); new `dates-touch-probe` (real touch, date A and date B); `kbd-dogfood` adds 10 quick-find lookups and mixed-date marking.

## 0.37.0 — 2026-10-30 (Asia/Calcutta)

Full keyboard + desktop widescreen (Steve t62u, t64u "go all the way till push", t65u thorough, t66u dogfood; plan docs/KEYBOARD_WIDESCREEN_PLAN.md). Rollback: tag `v0.36.1` / `9b90dc3`. **No Code.js change.** CRDT op log renumbered to v0.38.0.

- Press **?** anywhere (or Settings › Keyboard shortcuts) for the full list. Cmd on Mac, Ctrl elsewhere; never Cmd/Ctrl+W/T/N/Q.
- Anywhere: Mod+1/2/3 and Alt+1/2/3 (Overview · Checklist · More), [ / ] previous/next tab, Mod+, Settings, Mod+S Sync now, Mod+Shift+L Night/Day, Esc closes, Alt+← / Backspace back, PgUp/PgDn/Home/End/Space/Shift+Space scroll pages.
- Checklist: one Tab stop into the ticks; arrows, PgUp/PgDn (10 rows), Home/End; Space/Enter tick then move to next pupil (Developer option); Shift+Space = row swipe; Shift+↑/↓ select; M Set⇄Submitted; P pending only; **L marks a pupil Left** (Mod+Z undoes); Mod+F search; Mod+Z / Mod+Shift+Z / Mod+Y undo/redo. Screen reader hears each tick.
- A–Z strip: **/** focuses it, a letter jumps (again = next pupil with that letter), ↑/↓ letters, Enter into the grid, Esc back. Letters do nothing outside the strip.
- Overview: ↑/↓ between class cards. Focus always lands somewhere useful after a screen change.
- Every sheet: focus moves in, Tab is trapped, Esc closes, focus returns. Toggles are real switches for screen readers.
- Visible focus ring (3 px accent + halo) in Night and Day.
- Widescreen: the same phone UI scaled to the window (up to 1.6×), e.g. ×1.18 at 1920×1080.
- Tests: `keyboard-probe` (66 checks, Ctrl and Mac/Cmd runs) exercises every shortcut; `kbd-dogfood` workflows at 1920×1080 and 412×915 with keyboard; unit `keyboard.test.ts`.

## 0.36.1 — 2026-10-30 (Asia/Calcutta)

Clock guard (Steve t54u "I'm mainly concerned for data - ticks and all"; Q-CRDT-1 LOCKED t55u "Ship v0.36.1 first"). Rollback: tag `v0.36.0` / `f5010e4`. **One combined Code.js (prefs actions + clock guard) — re-paste once + New version.**

- Bridge: a tick, Left or settings stamp more than 10 min ahead of the Apps Script clock is clamped to the server time, so a phone with a fast clock can no longer block later honest edits. Replies carry `serverNow` and `clamped`. Version 0.36.1.
- App: Sync page warns "This phone's clock is 1 day fast/slow…" when the phone differs from the sheet's clock by more than 10 min (measured on each bridge reply).
- Plan: docs/CRDT_SYNC_PLAN.md locked (t55u) — full op log is v0.37.0.
- Tests: unit 205 (+7: `apps-script/test/clockguard.test.ts` 3, code.test clock case 1, `src/sync/clockSkew.test.ts` 3). New `clock-probe` (4 checks). All probes green at 412×915.

## 0.36.0 — 2026-10-30 (Asia/Calcutta)

Settings sync across paired devices (Steve t49u; plan docs/PREFS_SYNC_PLAN.md; locks t52u). Rollback: tag `v0.35.1` / `ba27194`. **Needs Code.js re-paste + New version** for the sync itself; until then the app says "Update bridge script" and changes nothing.

- Settings › Sync › **Sync settings across devices**: master toggle; Appearance (colour theme, Follow system), **Night / Day** (own toggle), Checklist feel, Gestures, Share templates, **Academic year — Always synced** (fixed row, no toggle), Developer options (default **off**). "Sync settings now", last-synced time. Toggles are per device.
- Never synced: bridge token, sheet/bridge URLs, haptics, reduce motion (card "Never synced · this device only"). The bridge also refuses those keys.
- Whole-category newer-wins: changing one setting stamps its whole category. Sheet rows are per key (key, category, value, updatedAt, deviceId) in a hidden **Prefs** tab; keys this version doesn't know are kept (on the sheet and locally) and picked up by later versions.
- First join: "Paired ✓ · Which settings?" — **Use synced settings** (default) / Use this device's settings / Not now (sync off). The first device seeds the sheet. Quiet settings sync on app open and after Sync now.
- Apps Script v0.36.0: `prefsPull`, `prefsPush` under LockService; older actions unchanged.
- Tests: unit 198 (+19: `src/sync/prefsSync.test.ts` 7, `src/sync/prefsRunner.test.ts` 5, `apps-script/test/prefs.test.ts` 7). New `prefsync-probe` (22 checks, Night+Day, old + new bridge). All probes green at 412×915.

## 0.35.1 — 2026-10-29 (Asia/Calcutta)

Install as app (Steve t52u: "8. Settings › App", "10. Once"; mock prefsync-mj1-c, moved from More to Settings › App). Rollback: tag `v0.35.0` / `b06e12e`.

- Settings › **App** › Install as app: Android / desktop Chrome & Edge open the browser's install prompt (`beforeinstallprompt`, captured at startup); iPhone/iPad open a 3-step Share › Add to Home Screen sheet. Hidden when running installed (`display-mode: standalone` / `navigator.standalone`) or after `appinstalled`, and where no install path exists.
- One-time nudge on first open (Install / Show me how · Not now). The seen flag (`sow-app.installNudgeSeen`) is saved when it shows; it never returns.
- BUGS.md: corrected the old claim that an iPhone install hint already existed.
- Tests: unit 179 (+5 `src/pwa/install.test.ts`). New `install-probe` (9 checks, iOS UA, Night+Day, standalone hidden). All probes green at 412×915.

## 0.35.0 — 2026-10-29 (Asia/Calcutta)

Colour themes (Steve "I'll take all the themes"; mocks themepicker-mj1 + theme-mj2-all; decisions LOCKED t48u "1 Yes 2 Appear 3 OK 4 YES 5 YES Yes"). Rollback: tag `v0.34.1` / `25ba398`.

- More › Appearance: **Colour theme** list above Mode — Default (Quiet Lucid) first, then Tangerine Orange, Agartha theme, Sky, ExploreMiam, Minimal Forest, Vivid Sky, CuteSpringTheme, Black and pink. 5-colour Night swatch strip, ✓ on the chosen one, rows ≥44px.
- Each theme has Night and Day and follows the Night/Day switch (and Follow system). Choice saved in IndexedDB (`settings.palette`).
- Ticks fill with the theme primary (dark tick glyph on themes 1–4 accepted). Theme 7 Day primary deepened #ffb7c5 → #e64980 (3.6:1, ticks clearly visible). Text colours auto-nudged to AA 4.5:1 per theme.
- System font only (theme fonts not shipped). Submitted / Warn / Left colours stay fixed.
- Old literal greens now come from `--tint`/`--tint2` (same values in Default → no visual change).
- Tests: unit 174 (+7 `src/theme/palettes.test.ts`). New `tests/e2e/themes-live-shots.cjs` (20 checks, Night+Day, all 8) → `sow-mockups/themes-live-*.png`. All non-sheet probes green at 412×915.

## 0.34.1 — 2026-10-29 (Asia/Calcutta)

Joining a device needs only the code (Steve t47u "Why does joining ask for bridge url... beats the purpose of code", t48u "Please do it"). Rollback: tag `v0.34.0` / `dfa7e68`.

- Steve's bridge `/exec` address is built in (`src/sync/defaultBridge.ts`) and used whenever no URL is stored. Address only; the token is never built in and still arrives via pairClaim / setup file.
- **Join with a code** shows only the six digit boxes. A Bridge URL override field appears there only with Developer options › Sync › "Bridge URL override on Join".
- Sync status "Push: Connected" now also requires a token (the URL is always present now).
- Tests: unit 167 (+5 `src/sync/defaultBridge.test.ts`). `setup-pair-probe` updated (no URL field; built-in URL saved) — 21/21; all non-sheet probes green at 412×915.

## 0.34.0 — 2026-10-29 (Asia/Calcutta)

Set up another device without retyping the URL + token (Steve t36u setup file, t38u "Add the Pairdrop style as well please!"; mocks setuppair-mj1 **LOCKED t39u "Lock all"**). Turn t39u. Rollback: tag `v0.33.1` / `386a861` (app) — the old Code.gs keeps working with v0.34.0 apart from pairing/ping.

- Settings › Sync: **Other devices** card — Pair a device ›, Join with a code ›, Setup file [Export] [Import]. Bridge token field gets "Hidden · saved on this device only" (closes the token-field mock).
- **Pair a device** (host): asks the bridge for a 6-digit code, shows it large with a 5:00 countdown + bar, "One use · expires in 5 min", Cancel (cancels the code), New code once expired.
- **Join with a code** (new device): bridge URL + six 44px digit boxes (paste fills all), Pair → token saved on the device, then Sync now runs; wrong code shows tries left.
- **Setup file**: Export writes `sow-setup.sowsetup` (JSON kind sow-setup v1: URL, token, sheet URL, time) via the share sheet, else a download. Import validates it, shows a confirm sheet (URL, token masked to its last 4, export time); Apply pings the bridge first and changes nothing if the token is refused.
- Apps Script (needs re-paste + New version): `ping`, `pairStart` (token), `pairClaim` (code → token; salted SHA-256 in Script Properties `SOW_PAIR`, 300 s, single use, 5 wrong tries → locked, script lock), `pairCancel` (token). Every reply carries `version: "0.34.0"`.
- Plan: `docs/SETUP_PAIRING_PLAN.md`. Triangulation: `docs/CODE_TRIANGULATION_v0340.md`.
- Tests: unit 162 (+14: `apps-script/test/pair.test.ts` 7, `src/sync/setupPair.test.ts` 7). New real-touch `setup-pair-probe` (21 checks, routed fake bridge). 24/24 probes green at 412×915.

## 0.33.1 — 2026-10-29 (Asia/Calcutta)

Apps Script fix found reading the live copy after Steve's setup (t23u). Rollback: tag `v0.33.0` / `dc73c54`. Not deployed to Pages.

- **Fix: push would fail once Ticks passed 1000 rows** (new tabs are created with 1000 rows; about 15 more sessions). Writes, the Entry list and Remove-subject backups now add rows first. App code unchanged.
- Live copy checked read-only: 89 pupils (KGA 44 / KGB 45), 4 subjects, 7 sessions, 311 ticks, 3 Left, Dashboard shows numbers with no formula errors, 3 swapped dates flagged in _Meta.
- Bridge token field (Settings › Sync, from v0.33.0) ships ahead of its Night/Day mock by Steve's approval ("Ship v0.33.1 tonight, mock the token field later"); mock pending.
- Live e2e on the copy: pull, push, revert and older-ignored verified; 22/22 probes green.
- Tests: unit 148 (+1).

## 0.33.0 — 2026-10-29 (Asia/Calcutta)

Push bridge + clean sheet layout (Steve t13u "finish the push bridge today", t14u goals, Q-SHEET-1…6 LOCKED t17u/t18u). Rollback: tag `v0.32.1` / `83d79f9`. **Not deployed to Pages** until the bridge is verified end-to-end on the copy.

- New `apps-script/` (Code.js, appsscript.json, README with Steve's steps): one-time setup + migrate into Roster · Subjects · Sessions · Ticks · Entry · Dashboard · _Meta (formulas; locale en_IN); token bridge doPost/doGet with LockService and per-tick newer-wins; Entry checkboxes and hand edits stamp updatedAt; Remove subject backs up to Drive first and gives an .xlsx download link. Old `SoWSync.gs` kept as `apps-script/legacy/` (not deployed).
- App: Settings › Sync gets a **Bridge token** field. With URL + token, Sync now pushes ticks/Left changed since the last bridge sync, then applies the sheet state (newer tick wins per tick; Left per section; roster from the sheet; a class is purged only when Subjects no longer lists it). Bridge unreachable → read-only gviz of the new tabs, changes stay on the phone and stay unsynced. Without a token the app behaves exactly as v0.32.1.
- Submitted is not sent to the sheet (Q-SHEET-1: Set means submitted).
- Tests: unit 147 (+`apps-script/test/code.test.ts` 10, `src/sync/bridge.test.ts` 9).

## 0.32.1 — 2026-10-29 (Asia/Calcutta)

Push hints rewording (Steve t11s1). Rollback: tag `v0.32.0` / `3153c17`.

- **LOCKED (Steve, 2026-10-29 3:13 PM IST, t11s1 "Lock the proposed push hints"):** Sync top hint "…Push not set up yet." · under Sync now "Pulls selected tabs · marks save on this device · push not set up." · About "…push not set up yet." Mocks: `/workspace/sow-mockups/pushhints-mj1-*`.
- Text only; no behaviour change.

## 0.32.0 — 2026-10-29 (Asia/Calcutta)

Config/privacy, Q-FIX-4B LOCKED (t3u "4. B"): workbook URL blank by default, entered in Settings > Sync. Steve t6u "Also continue to other fixes or plans you had". Rollback: tag `v0.31.1` / `8c5cf8c`.

- **A fresh install no longer comes pointed at Steve's workbook.** Settings > Sync starts empty ("Sheet: Not set"); paste the URL there. Phones that already have the URL keep it (it's stored on the device, nothing is migrated or cleared).
- The workbook ID is gone from the app code and bundle (kept in docs/ and git history per Q-FIX-1C).
- Uses the existing Sync screen; no new UI. Mocks of the blank state Night+Day: `/workspace/sow-mockups/blankurl-mj1-*`.
- Tests: unit 128 (seed now expects a blank URL; sync tests set a test sheet). Sheet probes (`sync-flow`, `offline-sync`) enter the URL from `SOW_SHEET_URL` like Steve would. 23/23 probes green.

## 0.31.1 — 2026-10-29 (Asia/Calcutta)

Tidy, no visible change. Steve t6u "Also continue to other fixes or plans you had" (plan item v-next tidy, review t2u). Rollback: tag `v0.31.0` / `f8b4145`.

- Screen-reader names for the date pills ("Show date 28/10", pressed state) and the ↶/↷ buttons (Undo/Redo).
- Saving no longer starts from inside a React state update (it could fire twice under StrictMode); edits made back-to-back still chain.
- Dead code removed: `sync/bridge.ts` (placeholder push, unused since v0.29.2), `seedDemoMarks`, `toDdMm`, `selectedCount`.
- Tests: unit 128; new `a11y-probe` (every control on 12 screens has a name). 23/23 probes green.

## 0.31.0 — 2026-10-29 (Asia/Calcutta)

Version label + app updates (Steve t4u "Stuck in 0.29.0") and swipe from the name row (Steve t5u "Make the swipe recognised from about half the length of the name row. But checkboxes only respond when I cross over them."). Rollback: tag `v0.30.0` / `2db49a2`.

- **Fix: version shown.** Settings and About now read the version from `package.json` at build time (`__APP_VERSION__`); they had `0.29.0` hardcoded. Build fails if a version literal comes back (`scripts/check-version.mjs`).
- **Fix: installed app stuck on an old build.** The service worker now takes over at once (`clientsClaim`, `skipWaiting`, old caches cleaned) and the app checks for a new build every time it comes to the foreground or gains focus. When one arrives it saves pending ticks and reloads, never mid-touch.
- **Swipe from the name row.** A swipe can now start from the right half of the student's name. Nothing ticks until your finger crosses a box; only the boxes you cross change (same tick/clear rule as before). Vertical drags still scroll; long-press on the name still opens Select. Developer → **Swipe from name**: Off / 30% / 50% (default) / 70%.
- Swipe-confirm cues now show only on the boxes that will change.
- Tests: unit 128 (+`nameSwipe.test.ts`, `appVersion.test.ts`, `updateFlow.test.ts`); new real-touch `name-swipe-probe` (21 checks, all 6 cue styles × Set/Submitted) and `sw-update-probe` (old SW → new build on resume, no navigation). 22/22 probes green.
- Release plan shift: privacy & config → v0.32.0, push + Left → v0.33.0.

## 0.30.0 — 2026-10-29 (Asia/Calcutta)

Swipe-confirm styles as a Developer option. Steve t175u ("build ALL proposed swipe confirmations as Developer options"), t3s5 2:15 PM "Lock both. Do the swipe-confirm styles next." Rollback: tag `v0.29.2` / `36c4d5a`.

- **Developer → Swipe confirm** picks the cue shown while a swipe is held: **Blue ring (current, default)** · **A Soft tint** · **B Ghost ✓** (in the mode colour: green Set, purple Submitted) · **C Edge sliver** · **D Trailing wash** (follows your finger) · **B+A** (one row = ghost ✓ only; 2+ rows add a ~7% tint). Steve picks the default; blue stays until then.
- The new styles have no ring, glow or transition, so quick swipes don't strobe: the cue appears on engage and is gone on release in the same frame as the ticks.
- **LOCKED (t3s5, 2:15 PM):** the v0.29.2 Sync status line "Saved on this device · push not set up" and the Developer "Academic year starts" row.
- Tests: unit 117 (+6 `swipeConfirm.test.ts`); new real-touch `swipe-confirm-probe` (6 styles × Set/Submitted, held + quick). Crops Night+Day: `/workspace/sow-mockups/swipeconfirm-mj*` (generator `shot-v0300-swipe-confirm.cjs`).
- Release plan shift: privacy & config → v0.31.0, push + Left → v0.32.0.

## 0.29.2 — 2026-10-29 (Asia/Calcutta)

Sync/merge. Steve t3u: Q-FIX-2 "2. A", Q-FIX-6 "Keep academic year - April to March. Keep dev option.", Q-FIX-7 "Think the best concise way." Rollback: tag `v0.29.1` / `616829a`.

- **Per-tick merge (newer tick wins).** A tick changed on this phone since the last pull is kept; every other tick follows the sheet. One local tick no longer blocks Steve's sheet edits to the rest of the class. Saving now writes only the ticks that changed.
- **One-time migration** of existing ticks on the first pull: ticks untouched since the last pull get a per-tick baseline; ticks edited locally keep winning until they're resolved. No local tick is dropped.
- **Academic year April→March** for sheet dates without a year (28/12 seen in January stays last December). Developer → Sync → **Academic year starts** (default April).
- **Honest push status:** Sync now ends with "Saved on this device · push not set up" and never says "Pushed" (push isn't built yet; the placeholder request is no longer sent).
- **Fix (v0.29.1 regression):** a pull no longer flips "Local dirty" to Yes; sheet writes don't count as local changes.
- Tests: unit 111 (+13: `sync/mergeV2.test.ts` 6, `sync/academicYear.test.ts` 6, dataSafety +1). Mocks Night+Day in `/workspace/sow-mockups` (`yearstart-mj1-*`, `pushstatus-mj1-*`).

## 0.29.1 — 2026-10-29 (Asia/Calcutta)

Data-safety patch. Steve t2u (review agreed) + t3u (Q-FIX answers; Q-FIX-5 "missing classes where tabs fail to load should be confirmed from the source - Google Sheets. That is always the source of truth"). Rollback: tag `v0.29.0` / `f15060a`. No visual change.

- **Sync never deletes a class on a failed load.** A tab that errors (timeout, 500) keeps its class, chips and marks. A class that was pulled before is removed only when Google Sheets itself confirms the tab is gone (missing from the workbook's tab list, or gviz answers with the default-tab fingerprint). Its Submitted ticks are always kept. Demo-only classes (t158u) still clear as before.
- **Undo is cleared after a successful pull**, so ↶ can no longer bring back pre-pull marks over the sheet's data.
- **A pull no longer clears "Local dirty".** Only a successful push clears it.
- **Saves can't be lost:** the 280 ms delayed save keeps one pending save per class (editing class B no longer drops class A's), and flushes immediately when the app is hidden or closed (`visibilitychange`/`pagehide`).
- **Checklist Tools rows** (Pending only, Copy marks, Share, Done) now have a true ≥44px tap height (they were 42px). Invisible slop only, pixel-identical Night + Day.
- e2e: `share-shots` opens Settings → Sharing by route (the sheet's manage link was removed in v0.29.0); `tap-probe` checks Tools rows across their full width.
- e2e: `v029-probe` and `swipe-single-probe` now reset the real IndexedDB (`sow-app`, was `sow`).
- Docs: `AGENTS.md` push rule (t128u/t153u) and prefs key `sow-app.prefs.v1`; `docs/CODE_TRIANGULATION_v0291.md`, `docs/FIX_PLAN_v0291.md`.
- Tests: unit 98 (+8: `sync/dataSafety.test.ts` 5, `demo/persistQueue.test.ts` 3).

## 0.29.0 — 2026-10-29 (Asia/Calcutta)

Steve t170u + t171u. Rollback: tag `v0.28.0` / `8833b96`.

### Haptics — all points, graded strengths (t170u "All")
- Palette: selection 7 ms · light 10 · medium 18 · heavy 30 · success [12,40,12] · error [30,60,30]. Assigned per `HAPTICS_PLAN.md` (A–Z, ticks, swipe engage/extend/commit, roll-drag rows, Select start, Mark/Clear, tick-all, undo/redo, Set↔Submitted, Copy marks, Sync done/failed, back-to-exit toast, Copied/WhatsApp).
- Settings → Appearance → Haptics is now **Off / Light / Normal / Strong** (scales pulse lengths). An old "off" toggle migrates to Off.

### Share sheet (t170u #2, t171u)
- Removed the bottom instructions, the `＋ New` pill and the KGA/KGB prefix toggle (prefix stays in Settings → Sharing).
- New **×** close (44px, muted, Day+Night). The handle has a 28px-tall full-width hit area: **tap closes**, **drag follows the finger** and dismisses past 30% of the sheet or on a fling, else springs back. Tap-outside and Back still close.
- **Date:** Overview card → that card's session date. Checklist Tools → the date on screen; in two-date mode the sheet now shows a **28/10 · 2/11 toggle** (defaults to the first) instead of silently using the first.

### Swipe to check (t170u #3)
- Multi-row extension is now hesitant: the finger must go ≥28px past the start row AND ≥60% into the next row before other rows join; once armed it stays armed. Fast drags fill skipped rows.
- Vertical drags on ✓ columns and names stay pure native scroll with momentum (verified, no ticks).
- The blue pending ring is unchanged until Steve locks a softer option (`SWIPE_CONFIRM_PLAN.md`).

### Overview
- Filter chip tap area is a true 44px. The chip row was being shrunk by the flex column to 31px, which clipped the slop to ~32px.

### Tests
- Unit 90 (haptics palette/scaling, sheet drag, swipe hesitancy). New real-touch `v029-probe` (22 checks); share/haptics probes updated; all 20 probes pass.

## 0.28.0 — 2026-10-29 (Asia/Calcutta)

Share is back as named templates, built to the locked mocks share-mj1..mj5 (Steve t164u "Beautiful"). Rollback: tag `v0.27.0` / `45778d3`.

### Share (t162u/t164u)
- **One word, two places.** Every Overview card has a quiet `Open · Share` row (the big "Open Checklist" button became `Open`). Checklist Tools has `Share ›` for the current class and the date on screen.
- **Chooser sheet.** Shows the context (class · date · topic), template pills with the last used one preselected (then the default), `＋ New`, a live preview truncated to "…N more" with a names count, a KGA/KGB prefix toggle for this share only, **Copy** (proper icon; Clipboard API with a textarea fallback; "Copied" toast) and **WhatsApp** (`wa.me/?text=`). Long-press a pill to edit it. A warning appears over 1500 encoded chars, and an empty template disables both targets.
- **Seeded templates:** Pending (default, the exact old `{class} • {date} • not set/found ({count}):\n{names}`), Completed, Submitted, Not submitted.
- **Settings → Sharing** (`#settings/sharing`): drag-to-reorder by handle (touch), Default badge, Rename / Duplicate / Default / Delete (two-tap; the last template can't be deleted), a token editor with green highlights (unknown tokens shown amber and wavy), chips that insert at the caret (`{count.*}` expands), a live preview on the real latest session, the default prefix, and Restore default templates. Names are unique and capped at 24 chars.
- **Migration:** if a customised legacy `share.template` exists in `sow.prefs.v1`, it becomes Pending's text, the prefix setting carries over, and the old key is dropped. This runs once.
- **Back** closes the sheet first, and Day and Night both use tokens.

### Checklist
- **A–Z strip:** the top • is gone (t166u). The strip no longer filters, so there's nothing to reset, and names that don't start with a letter sit under A.
- **Dev → "Swipe ticks one row only"** (t167u, default OFF): when it's on, a horizontal swipe ticks only the row it started on, even if the finger drifts down. Long-press select and roll-drag aren't affected.

- **Blue pending highlight** (t168u): while you hold a swipe or roll-drag, every covered row's ✓ boxes and the row ring turn blue, which is distinct from Set green and Submitted purple and tuned for Day and Night. The blue clears the moment you release and the ticks commit. This respects the one-row option.
- **Haptics** (t169u): a central `haptic()` helper with a Settings → Appearance → Haptics toggle (default ON). The A–Z strip gives an 8ms tick per letter change; tapping a tick gives 10ms; swipe commit gives 15ms. iOS stays silent. The full candidate plan is in `HAPTICS_PLAN.md`.

### Tests
- Unit 80 (share core 19, prefs/migration, route, A–Z). New real-touch e2e: `share-probe` (49 checks), `swipe-single-probe` (incl. blue pending hold/release), `haptics-probe`. Seam, back, az-tween and the v0.27 probe set re-run.

## 0.27.0 — 2026-10-29 (Asia/Calcutta)

Systematic fix pass on the v0.26.3 dogfood (Steve t163u "B") + real-phone gesture regression (t165u). Share restore is not in this release (mocked separately). Rollback: tag `v0.26.3` / `f289eb8`.

### Gestures on ✓ columns (t165u, real Android Brave) — top priority
- Vertical drag on the ✓ columns now scrolls the list (was blocked by `touch-action: none`); the roll column scrolls too except while selecting.
- Horizontal swipe on a row ticks **both** dates on release (fully ticked row → clears both); horizontal-then-vertical drag covers more rows and ticks them all on release, one undo step, light haptic.
- No stuck rings on release or cancel. Verified with real CDP touch events (Android UA): `tests/e2e/touch-gesture-probe.cjs` (also covers tap, long-press select, roll-drag select, Mark/Clear).

### P0
- **First Sync: sheet wins.** The first pull for a class drops every demo mark, including the phantom "Submitted" ones; later pulls still keep your Submitted marks.

### P1
- **Reload keeps your screen.** Hash routes (`#checklist/KGB_Eng_HW`, `#settings/sync`, …) work with Back and the exit toast.
- **Offline Sync.** Keeps the last tabs and chips, shows "You're offline", and disables Sync now, Test sheet and Pull only. Nothing is written, so the dirty flag doesn't change.
- **Tick-all partial** shows a dash (aria "mixed"); all ticked shows ✓.
- **≥44px tap areas** on chips, undo/redo, search, tick-all, Back, Sync pills/inputs/buttons. Visual sizes are unchanged, except the column header, which is 10px taller.
- **AA contrast** (4.5:1) for faint text in both themes, plus Day semantic colours, eyebrow tags and Settings icon tiles.

### P2
- History: honest copy after Sync ("From your sheet · synced …") and one row per pulled date.
- Overview date chips: "Wed 28/10" (with month), a scrollable row with an edge fade.
- Checklist class title no longer navigates back to Overview.
- KGB Eng HW col D (ticks without a date): a quiet note on Sync replaces the sticky warning, and it clears itself once the sheet has a second Current date.
- Deep link to a class not on the sheet falls back to a sheet class.

### Tests
- Unit 54. New e2e: reload, offline-sync, tickall, tap (412/360), contrast (10 screens × 2 themes), touch-gesture, ovchips, title, sync-flow (live sheet), empty (fresh IDB), copy. Seam, back and az-tween probes re-run green.

## 0.26.3 — 2026-10-29 (Asia/Calcutta)

### Back button steps back; press back again to exit (t156u)
- Cause: the app never touched browser history (in-app nav was pure React state), so Android back/gesture back left the page (closed the tab/PWA).
- New `src/nav/backStack.ts`: history laid out as [base][guard][layer 1..n]. Each open layer (Checklist tab, More popup, Settings sub-pages, Tools, Copy, Search) is one entry; a reconcile pass pushes or `history.go(-k)`s so history depth always equals open layers (no double-push, in-app ← buttons stay in sync).
- `popstate` closes the topmost layer first (overlay → page → Overview).
- At root: back lands on base → Quiet Lucid toast "Press back again to exit" (~2s, bottom, non-blocking) and guard re-pushed; second back within window leaves (falls back to `window.close()` for standalone PWA at index 0).
- Reload mid-stack / bfcache restore unwind to the guard; `#checklist` deep link opens Checklist with Overview underneath.
- e2e: `tests/e2e/back-probe.cjs` (412×915).

### Day theme: light A–Z rail + tab bar (t157u)
- A–Z rail used hardcoded `#111318`; tab bar hardcoded `rgba(10,11,14,.92)` → now `--surface` / `--chrome-bar`. Active tab = accent green on `--accent-soft` pill (was dark-on-dark in Day).
- New tokens `--chrome-bar --accent --accent-soft --shadow-pop --scrim` (Night values unchanged); popup/sheet shadows and scrims softened in Day.
- e2e: `tests/e2e/theme-shots.cjs`.

### Only your sheet's classes (t158u)
- Roster, Overview filter chips, Subjects & sheets and Settings now derive from discovered/pulled sheet tabs — no hardcoded Eng/Math/Sci. Before first Sync: "Sync to load your classes".
- Pull purges demo classes not on the sheet (students, rosterMeta, sessions, marks) from IDB.
- Roster copy: source tab + last synced time (removed "Phase E" text). Demo Overview (pre-sync) shows Eng only.

## 0.26.2 — 2026-10-29 (Asia/Calcutta)

### A–Z scrub scroll: quick but smooth (t155u)
- Replaced native `scrollTo({behavior:'smooth'})` with a custom rAF tween (150ms, ease-out cubic), retargeted mid-flight from the current position when the finger moves to a new letter — no queueing, no restart jank.
- Mid-screen snap rule, near-top clamp, end-of-list clamp, first-child highlight, A–Z 42 and left-shift unchanged. `prefers-reduced-motion` → instant.
- Auto-hide chrome is suppressed while scrubbing (scroll listener ignores tween-driven scroll; baseline resynced after scrub end).
- Playwright 412×915: jump duration ~516–550ms → ~134ms. Probe: `tests/e2e/az-tween-probe.cjs`.
- Rollback: tag `v0.26.1` / `d39f183`

## 0.26.1 — 2026-10-29 (Asia/Calcutta)

### Chrome seam root-fix (t154u)
- Lean panel + `#`/`NAME` colhead are now **one opaque `.sw-chrome` block** outside the scroller; colhead no longer sticky. Always flush to panel whether shown, mid-hide, or hidden — names can't peek between them.
- Tick-all column register kept (colhead bar mirrors list insets, incl. A–Z left).
- Playwright seam probe 412×915: before 25/25 frames leak, after 0/25. Notes: `docs/CODE_TRIANGULATION_v0261.md`.
- Rollback: tag `v0.26.0` / `9e6819e`

## 0.26.0 — 2026-10-29 (Asia/Calcutta)

### Sync accuracy — real sheet data, real tabs
- **Parser**: tick dates from **Current** block paired by ordinal (date1→C, date2→D); row-2/header dates kept as fallback; collapsed KGB HW header parsed; unpaired columns warn instead of inventing marks. Live-shaped CSV fixtures in tests.
- **Merge pull (Sync A)**: `submitted` always kept; local `set` edited since last pull wins; first pull per class drops demo marks on non-sheet dates; `engSyncState` stamps `hash` · `sheetSeenAt` · `lastSyncAt`.
- **Sessions off IDB**: pull writes `putSession(<classKey>|current)`; Overview cards + Checklist date pills/topics bind pulled Current. Demo sessions only when nothing pulled.
- **Tab discovery**: rejects gviz default-tab fallback fingerprint → missing Math/Sci tabs never import Eng data.
- **Sync chips** from discovered tabs (`Eng · 4`), auto-discover on open; Subjects & sheets lists real tabs + "not on sheet".
- Docs: `SHEET_MAPPING.md` refreshed · triangulation `docs/CODE_TRIANGULATION_v026.md`.
- Still stub: push / `SoW_*` round-trip, `SoW_Marks` pull, year rollover (uses pull-clock year).
- Live: https://steph1420.github.io/sow/
- Rollback: git tag `v0.25.0` / `1160851`

## 0.25.0 — 2026-10-29 (Asia/Calcutta)

### Immersion pack — opaque chrome · A–Z mid-snap · Submitted purple · DD/MM
- **Opaque sticky chrome**: lean tools + `#`/`NAME` solid `--bg`; names never peek under.
- **A–Z scrub**: first-child highlight · **urgent** smooth list scroll · **mid-snap** (~50% viewport) with near-top clamp (no empty gap) · empty letter → latch next populated (HUD finger letter dim).
- **Lean title auto-hide**: `.sw-lean-main` only on scroll-down / show scroll-up; tools + col-head stay; Quiet ease; honor Reduce motion.
- **Two-date honesty**: pills **DD/MM** (`28/10` · `2/11`); lean topic lists both when two dates active.
- **Hide dimmed letters**: Appearance → Checklist feel toggle (`az.hideEmpty`); default off; Dev mirror.
- **Submitted accent**: Quiet purple `#8b7cf7` (`--sub`); Set stays soft-green `#30d158`.
- **Tick-all column register**: colhead horizontal insets match row (L10/R6); shared 44px tracks; header ✓ on body check axes.
- **Appearance air**: body gap 16 · surface cards · no mid-row cut.
- Coding triangulation: `/workspace/sow-mockups/CODE_TRIANGULATION_immersion.md` · plan `IMMERSION_PLAN.md` · remocks immersion-mj1…mj5 locked (Steve t149u).
- Live: https://steph1420.github.io/sow/
- Rollback: git tag `v0.24.0` / `8a58d64`

## 0.24.0 — 2026-10-28 (Asia/Calcutta)

### Pretty plug — accordion · Sync now · Settings craft · multi-subject
- **Overview accordion**: kill Now-marking promote; flat Classes list; `expandedId` expands in place; one open; stable order; subject tags; Eng·Math filters; **no Share** stub.
- **Multi-subject**: demo Math sessions (`KGA_Math_CW`, `KGB_Math_HW`) + Eng; Sync/Settings copy says subject tabs (not Eng-only).
- **Sync**: primary soft-green **Sync now** (pull selected · push iff bridge + dirty · else Quiet saved-on-device); ghosts Test sheet · Pull only; this-run subject chips; `+ tab` → Subjects.
- **Settings craft**: ColorOS-soft hero tiles (Sync · Appearance · Subjects & sheets) + Classroom/System rows; Appearance Night/Day phones + FAB · A–Z · Reduce motion; **no** Soft-green toggle · **no** Marking-defaults dup.
- **Subjects & sheets**: honest catalog stub (Sci = not on sheet yet).
- Coding triangulation: `/workspace/sow-mockups/CODE_TRIANGULATION_v024.md` · plans locked + plugged.
- Live: https://steph1420.github.io/sow/
- Rollback: git tag `v0.23.0` / `eec0375`


## 0.23.0 — 2026-10-28 (Asia/Calcutta)

### Portal IA — Overview entry · lean Checklist
- **Default landing = Overview** (Home / entry portal); tab order Overview · Checklist · More.
- Checklist chrome collapsed to lean panel: **class · topic · set-count** + micro tools (date pills · undo/redo · Tools ▾ · search).
- Fat dual date-card stack, modebar, Pending/Copy bands leave Checklist → Overview / **Tools sheet**.
- Class tap on lean panel returns to Overview. Wave A gestures, A–Z 42, tick C, soft-green, More popup unchanged.
- Remocks locked: `portal-mj1…mj3` · plan `PORTAL_IA_PLAN.md` (Steve t141u).
- Live: https://steph1420.github.io/sow/

## 0.22.0 — 2026-10-28 (Asia/Calcutta)

### Whole-app Lucid Quiet rewrite cutover (Phase F)
- Replaces MarkPage / `ck-*` hybrid with ground-up `/workspace/sow-app` rewrite (Phases A–E).
- Checklist Wave A (hold-paint, select, A–Z 42, pills), Overview Lucid cards, More popup, Settings/Dev, IDB persist + Sync screen.
- Visual north star: Lucid Quiet remocks (`lucid-mj*`); More = popup (Steve t137u).
- Rollback: git tag `v0.21.0` / `v0.21.0-pre-rewrite` (last pre-rewrite Pages dogfood).
- Eng push still needs Apps Script syncUrl for round-trip; pull works when Sheet is link-readable.
- Live: https://steph1420.github.io/sow/

## [0.21.0] — 2026-10-28
### Added
- Checklist rebuild Phase 2 on `ck-*`: hold-paint (mostly-horizontal), name-hold select (~800ms), roll-drag, Actions copy/clear, undo — when Dev `chrome.useRebuild`
- Design psychology: Perceived freedom & control (Steve t126u)
### Notes
- Dogfood: Settings → Dev → Use rebuild on /checklist. Production MarkPage still default off-toggle. Tests 60/60.

## [0.20.0] — 2026-10-28
### Added
- Ground-up Checklist chrome (`src/pages/checklist/*`, `ck-*` CSS) beside MarkPage
- Dogfood route **`/checklist-next`**; Dev **Use rebuild on /checklist** (`chrome.useRebuild`, default off)
- Pref **`chrome.showFab`** default **false** (FAB optional)
- A–Z idle width default **42** (anti-squish letter floor); Autofill-safe search (`type=search`, `autoComplete=off`)
### Notes
- Production **`/checklist`** still MarkPage until Dev toggle. Phase 0–1 chrome only — marking/Wave A paint land in Phase 2+. Tests 60/60. Ingenuity = craft in hand, not flash.


## [0.19.0] — 2026-10-28
### Added
- Date **pills** (day numbers) replace “1 date” chip — both on = 2-col; one on = 1-col; force ≥1 on
- Check mark **C**: plain geometric ~2px stroke SVG ✓ on row checks + tick-all (empty = outline only)
### Changed
- Col-h is **✓-only** — no day · count · ✓ pack
- Date cards: drop “focused” / “· focused” / “· active” wording — accent border/fill only
- A–Z default idleWidth **35**; full alphabet with missing letters **dim**
- Auto-migrate sticky `az.idleWidth` < 34 → 35 on load; one-shot `az.hideEmpty` on → off (Dev can re-enable)
### Notes
- Wave A tools kept (hold-paint, Copy, undo, A–Z scroll-to, search snap, cal swipe, forgiving hits). Quiet type unchanged.

## [0.18.0] — 2026-10-28
### Added
- Date cards packed: left Date n + day · right subdued topic + `n/N set`
- **1 date** filter (chip + Filters sheet) — not a view toggle; tap dim card swaps focus
- Date-card strip slides when >2 dates (max 2 ✓ cols / focused cards)
- Calendar: **swipe left/right** on sheet changes month (day tap + Cancel/Confirm unchanged)
- Search: open snaps search bar to top of scroll; names filter live as you type
- A–Z: mid-viewport latch + subtle first-letter row highlight; HUD just left of ✓ cols
- Dev **A–Z on left** (strip on left edge; right remains default)
### Changed
- A–Z idle ~28px / ~9pt; vertical span = 1st name row → just above Sort/Filters
- A–Z scrub scroll is instant/urgent (~2× feel vs smooth finger fling)
- Chrome: Copy just left of search; undo/redo beside Set|Submitted; **1|2 view toggle removed**
- Hold-paint: **no hold ms** — locks on mostly-horizontal drag; vertical pan scrolls through ✓ cols
- Whole checklist (incl. ✓ + name–✓ gap) accepts vertical pan-y scroll
### Notes
- Manifest stays `standalone`. Wave A select 800ms / 0=none unchanged. Quiet type tokens kept.

## [0.17.0] — 2026-10-28
### Added
- Checklist two-date **2-col** default when `date2` exists · **1|2** column toggle
- Easy date chip pair (date1/date2 topics + counts)
- **Copy…** chip only when 2 dates — opens Actions (copy date1↔date2 / clear)
- Hold-paint **~180ms**: hold either ✓, drag horizontal to opposite ✓ (either direction); no free diagonal
- Select mode: **800ms hold on name**; roll# drag-to-select; ✕ exit; Actions FAB → sheet
- Actions sheet **does not dismiss on tap-outside** (✕ / action only); **0 selected = none** (actions disabled)
### Changed
- A–Z is **scroll-to only** (list never letter-filters); quiet letter HUD; strip styled as vertical **pill**
- Quiet type/spacing on Checklist: name 15/550, roll tertiary, muted labels, hairline rows ~48px, softer FAB, wider gutters
- **Forgiving touch hit areas (all platforms)** — visual chrome stays compact; recognition/hit boxes grow: ✓ ~36 visual / ~48 hit, name & hold-paint finger slop, wider roll column, taller A–Z letter bands, ≥44px chips/FAB/Actions
### Notes
- Wave A + Quiet type blueprint plugged from sow-mockups locks; letter-filter not restored (optional Dev later)

## [0.16.1] — 2026-10-28
### Fixed
- A–Z strip no longer spaces letters apart while scrolling Checklist (`--az-top` is scroll-compensated)
- Shift left (`az.insetRight`) easier to find: clearer Dev label + Checklist → Developer link
### Notes
- Future Settings redesigns: pull full Android/iOS Settings menu references first (see BUGS.md)


## [0.16.0] — 2026-10-28
### Fixed
- Dev NumRow: local string draft; commit/clamp on blur & Enter (no more stepper-only glitch)
- A–Z strip top pinned below Checklist `.head` (no overlap of class/date/topic chrome)
- Checklist feels less squeezed: wider name rows, thinner idle A–Z gutter, reduced main/list side padding; press-widen overlays + dims list
### Added
- Dev `az.insetRight` (Shift left) — px inset of A–Z strip from right
- WA share detailed placeholders: `{names.set|notSet|submitted|notSubmitted|active|left}` + `{count.*}`; `{set}`/`{notSet}` aliases; `{names}`/`{count}` stay not-set
### Changed
- Removed AppShell top bar + Day/Night header toggle (theme only in Settings → Appearance); version in Settings footer
- Settings IA: root nav rows → Sheet & sync · Checklist · Share · Appearance · Developer; iOS/Android back bar on drill-ins
- Removed explicit Letter filter chip / sheet row / `filter.showLetter` / `filter.default=letter` (letter via A–Z only)
- Removed calendar icon under date — open calendar from date ▾ only
## [0.15.0] — 2026-10-28
### Added
- JB-R9 Themes: Day/Night + Night bold / Day bold / Day HC wired across Checklist · Overview · Roster · History · Settings · sheets/FAB; `theme-color` + apple status bar follow `--theme-meta` (incl. Day HC); `color-scheme` on html
### Changed
- Pinned bottom tab bar (app height/overflow + body `overflow: hidden`) so nav never scrolls away
- Dev `az.idleWidth` (default 22) for thin A–Z idle thickness
### Notes
- Bundles R7 Roster+History · R8 WA share · R9 themes completed locally (v0.13–0.15)

## [0.14.0] — 2026-10-28
### Added
- JB-R8 WA share: locked template `{class} • {date} • not set/found ({count}):` + `{names}`; Overview Share builds not-set pending list; Settings → Share template editor (variable chips, preview, Copy / WhatsApp); prefs `share.template` + `share.includeClassPrefix`

## [0.13.0] — 2026-10-28
### Added
- JB-R7 Roster + History: grade chips + search on Roster; Left badges + Active/Left toggle; History All|KGA|KGB|CW|HW filters with class·date cards (% / set·submitted / topic) opening Checklist
### Changed
- Roster/History back → More (no Home/Session wording); quiet chrome matching `full-roster` / `full-history`

## [0.12.0] — 2026-10-28
### Added
- JB-R6 Settings + Dev: Appearance Night/Day bold + Day HC (`data-*` tokens); Developer options for Overview filter A/B/C, undo icons|iconsLabel, A–Z physics; central `sow.prefs.v1` load/save/export/import
### Changed
- Settings restructured into Sheet & sync · Appearance · Checklist · A–Z · Developer drill-in


## [0.11.0] — 2026-10-28
### Added
- JB-R5 Calendar: month grid with Cancel + Confirm from Checklist date ▾ / cal icon (no “Use xyz”); session-date dots; Confirm selects session date or retargets active slot via putSession (+ mark migrate)


## [0.10.0] — 2026-10-28
### Added
- JB-R4 Checklist chrome: set count under class; calendar icon under date; Topic trunc → toast + pencil edit + X; undo/redo icons (per-class stacks); Set|Submitted always on; search icon→expand; Myntra Sort|Filters FAB + bottom sheets; list clears FAB; thin A–Z idle
- `undo.chrome` pref hook (default icons; iconsLabel CSS ready for Dev in JB-R6)


## [0.9.0] — 2026-10-28
### Added
- JB-R3 Overview: flat class×date session cards with progress ring %, soft-shade `{All|KGA|KGB}|{dates}` filter row, in-place expand (Set/Submitted + Open Checklist + Share), topic truncates when long
- `overview.filterStyle` pref hook (default shade; underline / boldColor CSS ready for Dev in JB-R6)


## [0.8.0] — 2026-10-27
### Added
- JB-R2 shell IA: 3-tab bar Checklist · Overview · More (popup → Roster / History / Settings)
- `/checklist` route (Mark renamed); `/overview` stub for JB-R3; redirects `/` `/session` `/mark` → Checklist

## [0.7.1] — 2026-10-27
### Docs
- Redesign locks documented (JB-R1): `JOB_BUNDLES_REDESIGN.md`, `LOCKED_UI.md`, extended `SETTINGS_STG.md` — Steve locked-in build phase 2026-10-27
### Fixed
- Mark A–Z strip: pinned to viewport (full height, no list scroll), exit letter filter (tap same letter, ∗ All, or Clear chip)
### Added
- iOS Contacts–style A–Z scrubber: press-drag fisheye + center HUD; full A–Z with unused letters dimmed

## [0.7.0] — 2026-10-27
### Added
- Sync A: pull Eng Current (F3/G3 + F4/G4) + tick columns → sessions/marks (`set` only)
- Eng block hash + `sheetSeenAt` / `lastSyncAt` per classKey in settings
- Merge: Eng `set` wins unless local `updatedAt` > last sync; `submitted` stays app-local
- Clear demo Left; locked Left only Ishita 19 / Riyaarth 31 (KGA) + Rudransh 33 (KGB)
### Changed
- Empty first-launch seed (no demo roster/session) — Sync pulls live Eng tabs
- Settings: warn when Sheet URL pasted into Sync Web App field (405)
- Sync without Apps Script runs full Eng pull path

## [0.6.2] — 2026-10-27
### Fixed
- Mark A–Z strip overlapped student rows; now an absolute right-edge overlay with list padding

## [0.6.1] — 2026-10-27
### Changed
- GitHub Pages base `/sow/`: Vite base, PWA start_url/scope/navigateFallback, Router basename

## [0.6.0] — 2026-10-27
### Added
- JB-7: Day theme token polish, PWA install prompt (Android) + iOS Add-to-Home hint, offline banner, Sync-offline guard, Mark→Session empty link, BUGS.md
### Changed
- Manifest maskable icon; theme-color follows Day/Night

## [0.5.1] — 2026-10-27
### Changed
- Prefer Google Sheets connector for SoW_* create/push; Apps Script demoted to optional fallback (`docs/SYNC_SETUP.md`)

## [0.5.0] — 2026-10-27
### Added
- JB-6: Sheet sync — gviz roster pull, SoW_* merge by updatedAt, offline dirty/queue, Apps Script bridge (`apps-script/SoWSync.gs`), Settings Test/Sync + syncUrl
- docs/SYNC_SETUP.md

## [JB-5] — 2026-10-27
### Docs
- Locked sheet mapping: `docs/SHEET_MAPPING.md` (roster tabs + SoW_Sessions / SoW_Marks / SoW_RosterMeta)

## [0.4.0] — 2026-10-27
### Added
- JB-4: Home class cards (pending), Session (≤2 dates), Roster (Left toggle), History (% set), Settings (Sheet URL UI-only, Hide left, Day theme)

## [0.3.0] — 2026-10-27
### Added
- JB-3: Mark screen — Tools panel (Set|Submitted), filters, date→single column, header check-all (skips Left), search + letter jump

## [0.2.0] — 2026-10-27
### Added
- JB-2: IndexedDB store (students, rosterMeta, sessions, marks, settings)
- Field names aligned with SHEET_MAPPING.md (`set`, `submitted`, `left`, `classKey`+`roll`)
- Seed: KGA/KGB CW/HW samples; Ishita, Riyaarth, Rudransh as Left
- Vitest CRUD coverage (toggle, setAll skips Left, settings)

## [0.1.0] — 2026-10-27
### Added
- JB-1: Vite + React + TypeScript PWA scaffold
- Night/Day CSS tokens (night default)
- Router shell: Home, Session, Mark, Roster, History, Settings stubs
- Bottom nav + theme toggle