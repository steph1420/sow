# SoW Stable: Features and how they connect

This sheet is the single reference for what the old Stable SoW app does. It lists every user-facing feature, its rules, the data it touches, and how the parts depend on each other. There are no mockups.

**App:** SoW Stable **v0.48.2**, served at the GitHub Pages site for this repo. Steve’s daily app. About shows “v0.48.2 Stable”. What changed since v0.47.2 and how to roll back: `docs/RELEASE_v0.48.0.md`; the sheet-follows-the-bridge fix: `docs/RELEASE_v0.48.1.md`; baked LIVE token: `docs/RELEASE_v0.48.2.md`.

A separate, older developer note (`docs/FEATURE_REFERENCE.md`) was written at v0.46.0-beta.1 and is out of date. This sheet is the features-only reference for v0.47.2.

Status tags:
- **LIVE on Stable v0.47.2** — in the app now (the “since” note is when it first landed).
- **Deferred** — agreed, parked.
- **Locked not built** — agreed, not in this app.
- **Stable v0.48.0** — new on Stable in v0.48.0 (2026-12-04): F-CH-01, F-LT-01, F-LT-02, F-SK-01, F-SK-02, F-SK-03, F-TO-01, F-CF-01 below (first tried on Beta v0.48.0-beta.1/.2).

House rules:
- Fake / demo names only in examples. Tokens, sheet IDs and admission numbers are never written in this sheet.
- Marks save on the phone first. The live sheet is reached only through Settings › Sync (a Bridge token and, when used, a Sheet URL).
- Tests and recovery use a test copy; this features sheet describes the Stable app as shipped.

---

## 1. Shell and navigation

### F-SH-01 Bottom tabs
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** Overview · Checklist · More. More opens Settings and the rest of the tools.
- **How to use it:** Tap a tab. On a keyboard, Mod+1/2/3 or Alt+1/2/3 also switch (Mod is ⌘ on a Mac, Ctrl elsewhere). `[` and `]` move to the previous or next tab.

### F-SH-02 Screens
- **Status:** LIVE on Stable v0.47.2.
- **What you see:**
  - Overview: class cards. Tap a card to open All dates, or open Checklist for that class.
  - Checklist: the ticking grid for one class.
  - More › Settings, and pages stacked under it (Sync, Appearance, Subjects & sheets, Roster, History, Sharing, Backups, Install, Dev options, Keyboard shortcuts, About). Overlays such as Search, Share and date sheets are not in the address bar.

### F-SH-03 Night / Day / Follow the phone
- **Status:** LIVE on Stable v0.47.2.
- **How to use it:** Settings › Appearance. Pick a colour palette (including Default — Quiet Lucid), then Day, Night, or follow the phone. Contrast is one slider for Night and Day (text and lines only; accent colours stay the same). Haptics: Off or a chosen strength.
- **Rules:** Remembered on this device. Keyboard: Mod+Shift+L toggles Night/Day.
- **Data:** preferences in localStorage (`sow-app.prefs.v1` on this site).

### F-SH-04 Footer / About
- **Status:** LIVE on Stable v0.47.2 (channel label since v0.46.1).
- **What you see:** About shows the version and “Stable” on this site. The separate Beta site always shows “Beta” and never shares this phone’s Stable data.

### F-SH-05 Desktop width
- **Status:** LIVE on Stable v0.47.2.
- **Rules:** A wide landscape window fills the width and scales to the height. Open tabs check for updates on a timer.

---

## 2. Overview (class cards)

### F-OV-01 Class cards
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** One card per class + subject + type that is actually on the sheet (or, before the first sync, the demo classes). Each card shows progress such as “18/42”, the topic, and dates. Past dates use the amber “past” look.
- **Rules:** Only classes present as real sheet tabs / subjects are shown once the sheet has been pulled. Demo-only classes that are not on the sheet are dropped after sync.
- **Data:** sessions, marks and roster in IndexedDB (`sow-app` on Stable).

### F-OV-02 All dates
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** Every date for that class, newest or in the app’s usual order. Tap a row to open that date in Checklist. Back restores the Overview you left.
- **Data:** sessions for that class.

### F-OV-03 Share from Overview
- **Status:** LIVE on Stable v0.47.2.
- **How to use it:** Share on a card or date uses the same Share sheet and templates as Checklist and Quick overview (F-SH-20).

---

## 3. Checklist and marks

### F-CL-01 Ticking grid
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** Each row is a roll number, a name, then one or two date tick boxes. Columns are oldest-first; picking the other column’s date swaps the columns. The topic is shown for the newest visible date. Date pills open the date popover.
- **How to use it:** Tap a box to tick or untick it (Set mode). Space or Enter ticks and can move to the next pupil (a Dev option). Keys 1 and 2 tick date 1 or 2.
- **Rules:** A mark is one cell (class + roll + date), with Set and a separate Submitted flag (F-CL-08). Left pupils are hidden from the grid. When the sheet and the phone disagree later, a newer time on the phone is kept and pushed; otherwise the sheet wins — except on a class’s **first** pull, when the sheet wins entirely (F-SY-08).
- **Data:** `marks` in IndexedDB `sow-app`.

### F-CL-02 One or two dates
- **Status:** LIVE on Stable v0.47.2.
- **Rules:** The 1/2-date view is per device (`sow.dateCols`). A new device starts on 1 date.

### F-CL-03 Pending and the grace
- **Status:** LIVE on Stable v0.47.2 (grace since v0.47.0).
- **What you see:** Pending-only hides pupils who are done on all visible dates. In Pending, a ticked row stays for 3 seconds (dimmed, struck through, with a draining bar), then collapses. Tap again to cancel the collapse. A finger on the list pauses it.
- **Rules:** The tick **saves at once**. The grace only changes which rows the Pending list still shows. The 3-second wait is a device preference and is not synced between phones.

### F-CL-04 Top panel, manual collapse
- **Status:** LIVE on Stable v0.47.2 (manual chevron since v0.47.1).
- **What you see:** The top panel (counts and date chrome) can sit over the table. A chevron in the column header hides or shows it. The choice is remembered on this device (`sow.panelCollapsed`).
- **Rules:** Scrolling and A–Z jumps never change it. The older “auto-hide as you scroll” behaviour was removed in v0.47.1.

### F-CL-05 Swipe to tick
- **Status:** LIVE on Stable v0.47.2.
- **How to use it:** Press a box and swipe along the row. Shift+Space swipes both visible dates on the focused row. A wash follows the swipe direction.
- **Rules:** The whole swipe is one Undo step.

### F-CL-06 A–Z strip
- **Status:** LIVE on Stable v0.47.2 (grip since v0.46.0-beta.4).
- **What you see:** A letter strip. Scrub or tap a letter to jump. A ≡ grip above A can be dragged sideways; on lift the strip snaps to the nearest edge. A plain tap on the grip does nothing.
- **Rules:** Left or right is saved in preferences (`az.leftSide`). A Dev option can push the strip down. The idle width and letter size have a comfortable minimum.

### F-CL-07 Find a name
- **Status:** LIVE on Stable v0.47.2.
- **How to use it:** `/` or Mod+F opens quick find. Type to match prefix, initials, part of a name, or one typo. The list stays whole; matches are highlighted. Esc closes.

### F-CL-08 Set and Submitted
- **Status:** LIVE on Stable v0.47.2.
- **How to use it:** Modes Set and Submitted (M, or the mode control). Submitted shows a manual Submitted mark **or** a Set tick. L marks Left (Undo can reverse it).
- **Rules:** Manual Submitted is kept as its own flag and syncs through the bridge when the live bridge supports it. It is not lost on an older bridge or during a migration.

### F-CL-09 Tick all / Untick all
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** A footer control to tick or untick all visible names for a date (A on the keyboard does this for the focused date).

### F-CL-10 Quick overview
- **Status:** LIVE on Stable v0.47.2 (Share row since v0.47.0).
- **How to use it:** O, or the quick-overview control. Cards summarise visible dates. The footer is Share | Close, using the same Share sheet and templates as Overview.

### F-CL-11 Undo / Redo (per class)
- **Status:** LIVE on Stable v0.47.2.
- **Rules:** Undo and redo are per class. A pull clears undo only when it actually changed a tick. Keyboard: Mod+Z / Mod+Shift+Z.

### F-CL-12 Keyboard (checklist)
- **Status:** LIVE on Stable v0.47.2.
- **Keys:** Arrows move; PgUp/PgDn jump ten rows; Home/End first or last; Space/Enter tick; 1/2 tick a date; L Left; D dates; M Set ⇄ Submitted; P pending only; O quick overview; A tick/untick all. `?` anywhere opens the shortcuts sheet. Settings › Keyboard shortcuts lists the same set.


### F-CH-01 Child history sheet (tap a name)
- **Status:** Stable v0.48.0 (Steve t211u Option B, t213u; Beta since v0.48.0-beta.1).
- **How to use it:** A short tap on a child's name opens a bottom sheet with that child's dates, newest first: date, topic, tick. Long-press on the name is still Select (800 ms); a swipe from the name still ticks.
- **Rules:** No clock times are shown. An amber notch marks a late tick (F-LT-01). Ticking a row here counts on time (a back-date, F-LT-02). Past unticked rows show a Skip chip (F-SK-01); tapping SKIPPED un-skips. Code: `src/checklist/chrome/ChildHistorySheet.tsx`, `childHistory.ts`.

### F-LT-01 Late ticks (amber notch)
- **Status:** Stable v0.48.0 (Beta since v0.48.0-beta.1).
- **Rules:** A Set tick is late when it was marked at or after midnight IST at the end of the date's scheduled day. Each tick keeps the time it was turned on (`markedAt`, never shown). A tick with no known marked time (older ticks, ticks from the sheet or another phone before bridge 0.48) is never guessed late. A back-dated tick is never late. Code: `src/data/late.ts`, `src/data/tickMeta.ts`.

### F-LT-02 Mark on time (back-date)
- **Status:** Stable v0.48.0 (Beta since v0.48.0-beta.1).
- **How to use it:** In Set mode, press and hold a past date's tick box: a ring grows, then the box ticks as on time and a "Marked on time" toast offers Undo. Moving more than 10 px cancels (swipe-to-tick takes over); lifting early is a normal tap (late if the date is past). Ignored on today and future dates.
- **Settings:** Settings › Classroom › Hold to mark on time: Short 160 ms · Medium 300 ms (default) · Long 480 ms. This device only (not synced).

### F-SK-01 Skip one child for one date
- **Status:** Stable v0.48.0 (Beta since v0.48.0-beta.1).
- **How to use it:** In the child history sheet, Skip on a past unticked row. Immediate, no confirm, no reason; the row greys and shows SKIPPED; the toast has Undo.
- **Rules:** For that date only, the child is not pending, not in Pending only, not in Share lists, and not counted in Quick overview or Overview progress. Ticking the child again clears the skip. In the grid a skipped box shows a dashed dash.

### F-SK-02 Auto-skip earlier dates when a child is ticked
- **Status:** Stable v0.48.0 (Steve t214u/t215u; every tick route t216u). Beta since v0.48.0-beta.2.
- **How it works:** Ticking (Set) a child on a date skips that child's earlier dates that are still unticked, not Submitted by hand, and not already skipped. Ticked, skipped and later dates, and other children, are untouched. Unticking does not un-skip. Works for every way of ticking (v0.48.0, t216u): a normal tap (and keyboard), hold-to-mark-on-time, a tick in the child sheet, swipe, Select › Mark, Tick all and Copy. Only a tick that turns Set on (Set mode) skips; unticking or a Submitted-mode tick never does. A date whose day is not over (IST) is never auto-skipped.
- **Toast:** "Marked · N earlier skipped" (hold: "On time · N earlier skipped") with Undo. Bulk routes show ONE toast for the whole action with the total across all children: swipe / Select "Marked · N earlier skipped", "Ticked all · N earlier skipped", "Copied · N earlier skipped". Toast Undo removes only the auto-skips (all children); the main Undo reverts the ticks and their auto-skips together (one step). Nothing skipped → no extra toast.
- **Submitted mode:** a Submitted-only tick never auto-skips (same rule as Skip: a child with a hand-ticked Submitted cannot be skipped for that date).
- **Data:** uses the F-SK-01 `skipped` flag; device-only until bridge 0.48.0 is deployed. Code: `src/data/autoSkip.ts`, `commitPlan.ts`.

### F-SK-03 Skip audit on sheet load
- **Status:** Stable v0.48.0 (Steve t216u).
- **How it works:** after the data loads (app start, after a sync pull, after a restore) each child (not Left) in each class gets the same rule as F-SK-02 against their LATEST Set tick: earlier dates whose day is over, still unticked, not Submitted and not skipped are skipped. Idempotent (a second run finds nothing). Saved through the normal debounced save, one batch per class; no extra sync. If anything was skipped, one quiet toast "N earlier skipped" (no Undo, no dots). Code: `src/data/skipAudit.ts`, `src/shell/SkipAudit.tsx`.

### F-TO-01 Toast duration
- **Status:** Stable v0.48.0 (Steve t216u).
- **Settings:** Settings › Classroom › Toast duration: Short · Medium (default) · Long — a toast with Undo stays 2.5 s / 4 s / 7 s; a plain toast the same share (≈1.1 s / 1.8 s / 3.2 s). Medium = the old fixed timings. Every toast in the app follows it. This device only (not synced), like Hold to mark on time. Code: `TOAST`, `TOAST_DURATION_OPTIONS` in `src/config`, `src/share/ShareContext.tsx`, `src/more/ChoiceRow.tsx`.

### F-CF-01 Baked LIVE connection defaults
- **Status:** Stable v0.48.2 (mechanism since v0.48.0, t216u; token actually baked t237u).
- **How it works:** the Stable build carries the LIVE bridge token and (optionally) a sheet link (repo secrets `SOW_BRIDGE_TOKEN`, `SOW_SHEET_URL`, read by the Pages workflow); the bridge address was already built in. A fresh browser already has the URL and token. A value typed in Settings › Sync overrides; clearing the field, or **Use built-in**, falls back. Since v0.48.1 a baked or typed sheet link is ignored while a bridge is set (F-CF-02). The Beta site / Beta channel never uses them. A built-in token is readable in the public bundle (Steve accepted, t216u / t237u). Code: `src/config/baked.ts`, `src/data/api.ts`, Settings › Sync in `src/more/SyncPage.tsx`.

### F-CF-02 The bridge decides the sheet
- **Status:** Stable v0.48.1 (Steve t236u).
- **How it works:** every time the bridge answers (Check connection, Test sheet, each successful Sync) the app stores the sheet the bridge reports and derives the sheet link from it. With a bridge URL + token set, Settings › Sync shows a read-only Sheet row (TEST copy / LIVE, Open sheet) and never runs the public-link tab check; a typed or baked Sheet URL is ignored. With no bridge, the editable Sheet URL box and the old read path remain. Check connection: `Sheet: <label> · bridge <version> · Open sheet`; LIVE = the sheet the built-in live bridge reports (Stable). Code: `src/sync/bridgeSheet.ts`, `bridgeSheetId.ts`, `connectionCheck.ts`, `src/data/api.ts`.

### Tick extras: where they are kept (v0.48.0-beta.1)
- `markedAt`, `backDated`, `skipped` (+ `extraAt`, when they last changed) are saved on this device with each mark.
- With the live bridge (0.46.2) they stay on this device only: an extras-only change keeps the tick's time stamp, so nothing new is pushed and Ticks A–J are untouched.
- Bridge 0.48.0 (`apps-script/Code.v0.48.0.js`, not deployed) stores them in Ticks K skipped · L markedAt · M backDated · N extraAt. The app sends them only when the bridge reports ≥ 0.48.

---

## 4. Dates

### F-DT-01 Date pills and the date popover
- **Status:** LIVE on Stable v0.47.2.
- **How to use it:** The date pills in the checklist header open a date popover to pick or inspect a date. Topics show on the newest visible date.

### F-DT-02 Topics
- **Status:** LIVE on Stable v0.47.2.
- **Rules:** A topic edited on the phone can be kept and later synced (topic edits are part of the sync path). The sheet remains the long-term home for the session list.

### F-DT-03 History (past mark sessions)
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** Settings › History lists past mark sessions from the sheet, when known. The sheet keeps only each class’s current dates, so older sessions may not be listed. Tap a row to open it in Checklist.
- **Rules:** This is not the same as Snapshots (F-BK-01). History is “dates the sheet still has.” Snapshots are on-device copies of ticks.

---

## 5. Snapshots and backups

### F-BK-01 Automatic snapshots and Back up now
- **Status:** LIVE on Stable v0.47.2 (since v0.45.0).
- **What you see:** Settings › Backups: “Automatic snapshots On”, **Back up now**, and a list of snapshots with Restore.
- **Rules:**
  - A snapshot of every tick is taken automatically after a change batch, on app open, and before every sync or update. **Back up now** takes a manual one.
  - An automatic snapshot that is identical to the latest one is skipped.
  - The app keeps the last 50, plus the newest per IST day for 30 days. Manual and “Before restore” snapshots inside 30 days are always kept.
  - Snapshots live in this data source’s own database, so Stable and Beta never share them.
- **Data:** `snapshots` store in IndexedDB `sow-app` (or `sow-app-beta` / `sow-beta` on a Beta data source).

### F-BK-02 Restore
- **Status:** LIVE on Stable v0.47.2.
- **How to use it:** Restore on a snapshot, or ⋮ › Restore snapshot… over the checklist. An amber confirm shows tick counts then and now. After restore, a toast offers Undo.
- **Rules:** Restore first saves the current state as “Before restore”, then rewrites every tick that differs with a time newer than anything already on the phone, so the next push wins on the sheet too and cleared ticks don’t come back on pull.

### F-BK-03 Before-update snapshot
- **Status:** LIVE on Stable v0.47.2 (since v0.46.0).
- **Rules:** Before an app update is applied, a confirmed snapshot is written and read back, so a bad update can be restored from this phone.

There is no automatic save of snapshots as files in a Downloads folder. Recovery is on-device Restore, or pull from the sheet after pasting the token.

---

## 6. Sync, bridge, token and Sheet

### F-SY-01 Settings › Sync
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** A Sync page with the Sheet URL, discovered tab chips, the Bridge URL and **Bridge token**, Pair a device, export/import a setup file, Test / Pull, and **Sync now**. A note explains that marks save on this device first.
- **Data:** `settings` in IndexedDB (sheet URL, sync URL, token, last sync time) plus discovered tabs. Sync toggles also use localStorage.

### F-SY-02 Sheet URL and subject tabs
- **Status:** LIVE on Stable v0.47.2.
- **How to use it:** Paste the Google Sheet URL. The app discovers real tabs and shows them as chips. Settings › Subjects & sheets is where you manage which subjects/tabs you work with.
- **Rules:** Only selected / present tabs are used. Tokens and sheet IDs are not displayed in this features sheet; you paste them in the app, they stay on the phone.

### F-SY-03 Bridge token
- **Status:** LIVE on Stable v0.47.2 (save-on-blur and Sync-now fix in this release).
- **How to use it:** Paste the token from the sheet menu **SoW › Show app token**. Leave the field (or tap Sync now) to save it.
- **Rules:**
  - In v0.47.2 the token is saved when you leave the field.
  - A typed token plus a bridge URL count as a push connection, so **Sync now** is no longer left grey after a paste (it saves them first).
  - Tokens are never built into the app or the repo.

### F-SY-04 Sync now
- **Status:** LIVE on Stable v0.47.2.
- **Rules:** Sync now is enabled when the app is online, not already busy, and either a push connection is in place (a saved or just-typed token + bridge URL) or at least one sheet tab is selected. Keyboard: Mod+S. It is the manual “do it now” button; auto-save still runs in the background.

### F-SY-05 Auto-save and auto-pull
- **Status:** LIVE on Stable v0.47.2.
- **Rules:** Marks save on the phone at once, then queue to the bridge. An automatic sync on open or when coming back is skipped only when nothing is waiting on this phone and the last successful sync was very recent (about a minute). Any local change, dirty flag or queued op always syncs.

### F-SY-06 Built-in LIVE bridge, with a safe move from the old address
- **Status:** LIVE on Stable v0.47.2 (since v0.46.0).
- **Rules:** This site has a built-in default bridge address for the live sheet. If a phone had only saved the retired old address, it is read as the new default so you don’t have to re-enter it. Any other saved URL is kept. A Developer override is never silently changed. The Beta data source never falls back to a live URL. The actual addresses are not listed here.

### F-SY-07 Data source (Stable / Beta) on this site
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** Settings › Sync › Data source. Stable uses the live bridge (built in) and IndexedDB `sow-app`. Beta on this same site uses a test-copy bridge URL you type, and IndexedDB `sow-app-beta`. The separate Beta website is always the test copy (`sow-beta`) and has no switch — it cannot flip this Stable app.
- **Rules:** The two sources do not share marks or snapshots. The choice is per device (`sow.channel`).

### F-SY-08 First pull: the sheet wins, demo is never pushed
- **Status:** LIVE on Stable v0.47.2 (since v0.45.0).
- **Rules:** Before any sync, an empty database is quietly filled with demo data (dates **Wed 28 Oct** and **Mon 2 Nov**, classes such as KGA Eng CW, made-up names). The first pull of a class from the sheet lets the sheet win entirely and drops those demo ticks, so they are never pushed. Later pulls keep a newer local tick (and keep manual Submitted).

### F-SY-09 Pair a device and setup files
- **Status:** LIVE on Stable v0.47.2.
- **How to use it:** Pair a device shows a 6-digit code for another phone, and can list other devices. You can export a setup file (bridge, token, optional Sheet URL) or import one, then tap Sync now.
- **Rules:** The token stays on the device. A setup file is a convenience for the same sheet you already use; it is not a way to point this app at a random spreadsheet.

### F-SY-10 Preferences sync
- **Status:** LIVE on Stable v0.47.2 on the app side, when the bridge offers prefs actions.
- **Rules:** Some preferences can sync between devices. The v0.47 pending-grace and panel-collapse preferences stay on this device only (they are not in the synced set).

---

## 7. Settings and teacher tools

### F-ST-01 Settings home
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** Hero tiles for Sync, Appearance, and Subjects & sheets. Classroom: Roster, History, Sharing. Backups (F-BK-*). App: Install as app (hidden once installed). System: Dev options, Keyboard shortcuts, About.

### F-ST-02 Roster
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** Settings › Roster — pupils and rolls per class, including who has Left. This is a view of the sheet/roster stored on the phone, not a place to invent a new class list.

### F-ST-03 Sharing templates
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** Settings › Sharing — templates, Copy, WhatsApp and the other share targets the phone has. Quick overview and Overview use the same sheet.
- **Data:** templates and share preferences on this device (and via prefs sync when that is on).

### F-ST-04 Subjects & sheets
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** Settings › Subjects & sheets — the tabs on your sheet and which subjects you work with.

### F-ST-05 Dev options
- **Status:** LIVE on Stable v0.47.2 (panel auto-hide options removed in v0.47.1).
- **What you see:** Demo / diagnostics, a Bridge URL override on Join (only when this toggle is on), Push A–Z strip down (default off), and Pending grace. These are device-local tools, not everyday settings.

### F-ST-06 Install as app
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** Settings › Install as app (hidden once installed). Android can prompt; iOS shows the usual steps sheet.

---

## 8. PWA and updates

### F-PW-01 Install
- **Status:** LIVE on Stable v0.47.2.
- **Rules:** The app is a PWA with its own icons and cache. See F-ST-06.

### F-PW-02 Updates
- **Status:** LIVE on Stable v0.47.2.
- **Rules:** Open tabs check for a new version. Before an update is applied, a confirmed snapshot is taken (F-BK-03). The app does not silently throw away marks to install.

---

## 9. Data safety (v0.47.2)

This is the urgent fix shipped in v0.47.2, after the phone’s browser cleared the on-device database (marks, pairing token, snapshots) while localStorage survived. The app then showed only the two demo dates, with no old snapshots left, and Sync now stayed grey after a pasted token.

### F-SA-01 Ask the browser to keep the data
- **Status:** LIVE on Stable v0.47.2.
- **Rules:** At startup the app asks the browser for persistent storage (`navigator.storage.persist()`), so the site is less likely to be evicted when the phone is low on space. This is a request, not a guarantee (private mode or a browser that refuses will no-op).

### F-SA-02 Lost-data warning (`sow.hadData`)
- **Status:** LIVE on Stable v0.47.2.
- **What you see:** An amber banner: the browser lost the marks saved on this phone, you are seeing demo data, don’t tick anything; go to Settings › Sync, paste the Bridge token (sheet menu SoW › Show app token), then tap Sync now. Tap the banner to hide it. It goes away for good once sheet data is back.
- **Rules:** A per-data-source marker in localStorage (`sow.hadData.<database>`) is set once the device is paired or has synced, and on the first run of this build for a phone that already is. If the database is empty but the marker is still there, the app **warns** instead of quietly showing demo data. Demo ticks queued in that state are not pushed.
- **Data:** marker in localStorage; marks and settings in IndexedDB.

### F-SA-03 Token saves on blur
- **Status:** LIVE on Stable v0.47.2.
- **Rules:** See F-SY-03. Together with F-SY-04, a pasted token is enough to enable Sync now.

Recovery after a loss is: paste the token, Sync now (the sheet wins on a first pull of each class), and optionally Restore if any snapshots survived. If something looks off, this release can be rolled back to v0.47.1 without a sheet-side change.

---

## 10. How features connect

```mermaid
flowchart TD
  classes[Classes and subjects] --> dates[Dates and topics]
  dates --> marks[Set / Submitted marks]
  marks --> overview[Overview cards]
  marks --> checklist[Checklist]
  overview --> checklist
  settings[Settings] --> appearance[Appearance]
  settings --> sync[Sync / token / Sheet]
  settings --> backups[Snapshots]
  settings --> history[History]
  sync --> sheet[Sheet and bridge]
  checklist --> sync
  checklist --> backups
  sync --> backups
  backups --> recover[Restore]
  recover --> marks
  safety[Persist and hadData warning] --> marks
  safety --> sync
```

In plain English:
- **Classes and subjects** come from the sheet tabs (or demo, until the first sync). They own **dates**, and dates own **marks** (Set and Submitted). Overview is a read of that tree; Checklist is where you change marks.
- **Sync** is the door to the sheet. The Bridge token (and optional Sheet URL) live in Settings › Sync. Auto-save and Sync now push and pull through the bridge. The first pull of a class drops demo data so it is never written to the sheet.
- **Snapshots** are on-phone copies of ticks. They are taken around changes, opens, syncs and updates. Restore writes marks back with a newer time so the next sync keeps them. History is a different list: dates the sheet still has.
- **Undo** on the checklist walks back recent ticks in that class. Restore is the larger “go back to a saved moment” path, and has its own Undo in the toast.
- **Settings › Appearance** only changes how the same data is shown (palette, Night/Day, contrast, haptics). Pending grace and panel collapse also stay on this device.
- **Share** reads current marks and templates; it does not write the sheet by itself.
- **Data safety** watches the IndexedDB / localStorage split: the `hadData` marker and the persist request protect against a silent wipe, and the token-on-blur fix is what lets you reconnect after one.

---

## 11. Data the app keeps

IndexedDB (Dexie), one database per data source:
- **`sow-app`** — Stable on this site.
- **`sow-app-beta`** — Beta data source on this site.
- **`sow-beta`** — the separate Beta website.

Stores: `students`, `rosterMeta`, `sessions`, `marks`, `settings` (including sheet URL, bridge URL, token, last sync time), `snapshots`.

localStorage (examples; the Beta website prefixes keys with `sow-beta.`):
- `sow.channel`, `sow.betaUrl`, `sow.bridgeOverride`
- `sow-app.prefs.v1`, `sow-app.prefsync.v1`
- `sow.dateCols`, `sow.panelCollapsed`
- `sow.hadData.sow-app` (and the matching key for each other database) — the v0.47.2 lost-data marker
- plus install and clock-skew helpers

Nothing in this list is a token or a sheet ID: those values live only in `settings` on the phone, or in a setup file you yourself export.

---

## 12. Demo data (only when the database is empty)

When the database has no pupils, the app seeds a demo class list so the grid isn’t blank. The demo dates are **Wed 28 Oct** and **Mon 2 Nov** (year 2026), with cards such as KGA Eng CW. Names in the demo are made-up. The first successful pull from the sheet replaces this, and demo ticks are never pushed (F-SY-08). If the `hadData` marker says this phone used to have real data, you also get the amber warning (F-SA-02) instead of a silent demo.

---

## 13. Feature tour order

1. F-OV-01 Your classes
2. F-OV-02 All dates
3. F-CL-01 Tap to tick
4. F-CL-03 Pending (and the 3-second grace)
5. F-CL-05 Swipe to tick
6. F-CL-06 A–Z and F-CL-07 Find a name
7. F-CL-08 Set and Submitted
8. F-CL-10 Quick overview / Share
9. F-SY-01 Sync, F-SY-03 the token, F-SY-04 Sync now
10. F-BK-01 Snapshots and F-BK-02 Restore
11. F-SA-02 The lost-data banner, if it ever appears
12. F-ST-01 Settings, Appearance, About (check 0.47.2)
