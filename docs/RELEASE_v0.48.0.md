# Release v0.48.0 — Stable (/sow/) · 2026-12-04 (IST)

Steve t216u. Replaces Stable **v0.47.2** (commit `feb87a3`, bundle `index-C0OEjAP4.js`). Beta gets the same build.
Fake names only in this file; no sheet IDs, no tokens, no /exec addresses.

## 1. What changes since Stable v0.47.2 (plain words)

1. **Child history sheet.** A short tap on a child's name opens their dates, newest first (date, topic, tick). Long-press on a name is still Select; swiping from a name still ticks.
2. **Skip one child for one date.** On a past, unticked row in that sheet: Skip. The child stops counting as pending for that date only (Pending, Share lists, Quick overview / Overview). Tap SKIPPED to un-skip; ticking the child clears it too. In the grid a skipped box shows a dashed dash.
3. **Hold to mark on time** (Set mode). Press and hold a past date's tick box: it ticks and counts as on time ("Marked on time" + Undo). Ticking inside the child sheet also counts as on time. Setting: Settings › Classroom › Hold to mark on time — Short / Medium (default) / Long.
4. **Late notch.** A small amber notch on a tick made after its day was over (midnight IST). No clock times are shown. Ticks with no known time are never shown late.
5. **Auto-skip on every way of ticking.** When a child is ticked (Set) on a date, that child's earlier dates that are still unticked, not Submitted and not skipped, and whose day is over, are skipped. This works for tap, keyboard, hold, the child sheet, swipe, Select › Mark, Tick all and Copy. A Submitted-mode tick never skips. Unticking never un-skips.
   - Toast: one per action, e.g. "Marked · 3 earlier skipped", "Ticked all · 40 earlier skipped", "Copied · 12 earlier skipped". Its **Undo** removes those skips (for all children) and keeps the ticks. The main **Undo** button undoes the ticks *and* their skips together.
6. **Skip audit on load.** After the sheet data loads (app start, after each sync pull, after a restore) the app applies the same rule once per child, using that child's latest tick. It is safe to run any number of times (a second run changes nothing). Changes go through the normal save (no extra sync burst). When anything was skipped you get one quiet toast, e.g. "5 earlier skipped". It runs on sheet data only, never on demo data.
7. **Toast duration.** Settings › Classroom › Toast duration — Short / Medium (default) / Long. Every toast follows it. Medium = the old timing (4 s with Undo, 1.8 s plain). Short = 2.5 s / ~1.1 s, Long = 7 s / ~3.2 s. This device only, like the hold setting.
8. **Baked connection defaults.** The LIVE bridge address was already built in. The Stable build can now also carry the bridge token and sheet link from two repo secrets, `SOW_BRIDGE_TOKEN` and `SOW_SHEET_URL`. A value typed in Settings › Sync wins; clearing the field falls back to the built-in value. The Beta site never uses them. **When the secrets are not set, nothing is built in** and the app behaves as before. A built-in token can be read by anyone who opens the public bundle (Steve accepted this).
9. **New sheet columns, Ticks K–N** (bridge 0.48.0 only): K `skipped`, L `markedAt`, M `backDated`, N `extraAt`. They hold the skip / on-time / marked-time info. Columns A–J are unchanged.

**The app runs fine on the old bridge (0.46.2).** It sends the new fields only when the bridge reports version ≥ 0.48. Until then skips and on-time info stay on the phone, and pushes are byte-for-byte what 0.46.2 expects.

## 2. Backups made before the release

- App repo at the live state: `/workspace/backups/sow-stable-v0.47.2-live-20261204-2246.tgz` (+ `.NOTE.txt`). It holds the source of `feb87a3` and a full git bundle.
- Git tag **`stable-v0.47.2-live-backup`** → `feb87a3` (pushed).
- Live sheet: **not snapshotted by the agent.** Reading it needs the LIVE bridge token, which is not on the build machine. Before deploying the bridge, back it up yourself:
  1. Open the LIVE sheet › **File › Make a copy** (name it e.g. `SoW LIVE backup 2026-12-04`).
  2. **File › Download › Microsoft Excel (.xlsx)** and keep the file.
  3. Google also keeps **File › Version history** — note the time just before the deploy.

## 3. Deploy the bridge 0.48.0 (Steve) — TEST copy first, then LIVE

> **Which bridge? (added in v0.48.1)** The right script is the one **the app's own sheet** belongs to — NOT whatever sheet you happen to have open or an old link. On the phone: **Settings › Sync › Check connection › Open sheet** opens the sheet the app's built-in bridge is bound to. Open that sheet, then **Extensions › Apps Script**, and edit **the deployment whose web-app URL matches the app's built-in address** (Manage deployments › the Web app URL ends with the same last characters as the address shown, masked, in Settings › Sync › Apps Script sync URL). A deployment on another sheet, or a retired one, changes nothing for the phone. After deploying, Check connection must say **bridge 0.48.0**.

File: `apps-script/Code.v0.48.0.js` in the repo. `apps-script/Code.js` stays 0.46.2 as the rollback copy.
Pasting new code keeps the Script properties, so **the token does not change**. Always **edit the existing deployment**. A *new* deployment gets a new /exec address, and the app would not find it.

### 3a. TEST copy
1. Open the TEST copy sheet › **Extensions › Apps Script**.
2. **Deploy › Manage deployments**: note the current **Version** number of the web app (this is your rollback target).
3. Open `Code.gs`, select all, paste the whole of `Code.v0.48.0.js`, then **Save**.
4. **Deploy › Manage deployments** › pencil (edit) on the existing web-app deployment › **Version: New version** › description `0.48.0` › **Deploy**.
5. Verify on the Beta site (it uses the TEST copy):
   - Settings › Sync › **Connection check** shows bridge **0.48.0**.
   - Skip one child on a past date (child sheet › Skip), then **Sync now**.
   - In the TEST sheet, the **Ticks** tab gets headers `skipped · markedAt · backDated · extraAt` in K–N, and that row has TRUE in K. A–J are unchanged.
   - Open the Beta site in a second browser and Sync: the child shows SKIPPED.

### 3b. LIVE
1. Back up the LIVE sheet first (section 2).
2. On the phone open **Settings › Sync › Check connection › Open sheet**. From that sheet repeat steps 1–4 above (Extensions › Apps Script). Edit the **existing** deployment whose URL matches the app's built-in address.
3. Quick check on Stable (/sow/):
   - Settings › Sync › Connection check shows **0.48.0**.
   - Sync now succeeds.
   - Skip one child on a past date and Sync: Ticks K–N appear in the LIVE sheet.
   - Un-skip it again if it was only a test.

The bridge adds missing K–N columns itself (only at the end of the Ticks tab, existing data untouched). It writes the K–N headers the first time it has something to store.

## 4. Optional: bake in the LIVE token and sheet link

1. GitHub › steph1420/sow › **Settings › Secrets and variables › Actions › New repository secret**:
   - `SOW_BRIDGE_TOKEN` = the LIVE token (Apps Script › Project Settings › Script properties › `SOW_TOKEN`).
   - `SOW_SHEET_URL` = the LIVE sheet link (optional). **Since v0.48.1 this is ignored while a bridge is set** — the sheet is whatever the bridge reports. Leave it unset.
2. **Actions › Deploy GitHub Pages › Run workflow** (branch `master`). The bundle name changes.
3. On a phone: Settings › Sync. Leave the token field empty to use the built-in one, or type one to override it.
4. To remove it: delete the secret(s), then Run workflow again.

## 5. Rollback

### App (Stable /sow/)
Only `master` may deploy Pages, so roll back with a revert commit (no force-push, tags untouched):
```
git checkout master && git pull
git revert --no-commit feb87a3..HEAD
git commit -m "Rollback Stable to v0.47.2"
git push origin master
```
- The push redeploys v0.47.2 (bundle `index-C0OEjAP4.js`). Phones update on the next open (close the app and reopen it twice).
- The backup tag `stable-v0.47.2-live-backup` is the reference for that state: `git diff stable-v0.47.2-live-backup HEAD` must be empty afterwards.
- Beta: set `BETA_REF` in steph1420/sow-beta back to `v0.48.0-beta.2` (or `v0.47.1`).
- Data: the old app ignores the new skip / on-time fields. Skipped children just look unticked again. Nothing on the sheet changes.

### Bridge
- **Fast:** Apps Script › Deploy › Manage deployments › edit › **Version:** pick the version you noted (0.46.2) › Deploy.
- **Or:** paste `apps-script/Code.js` (0.46.2) back into `Code.gs` › Save › edit deployment › New version › Deploy.
- Columns K–N can stay; 0.46.2 never reads them. To remove them, make a copy first, then delete columns K–N of the Ticks tab.

### Sheet (optional restore)
- **File › Version history › See version history**: pick the version from just before the deploy › **Restore this version**.
- Or copy the tabs back from the copy made in section 2 (right-click a tab › Copy to › the LIVE sheet), or import the .xlsx.

## 6. Checks done for this release
- Full unit suite, typecheck and build (see the CHANGELOG entry for counts).
- Bridge mock tests, `apps-script/test/v048.test.ts`: same sheet as 0.46.2 without extras; a Ticks tab trimmed to A–J gets K–N added without touching A–J.
- Headless phone check at 360×652 (3×, night, demo names): swipe auto-skip, Tick all auto-skip with one toast and both Undo paths, the load audit (one toast, none on the second load), and the toast duration setting (Long persists; an Undo toast stays more than 5 s).
