# Release v0.48.1 — Stable (/sow/) · 2026-12-05 (IST)

Steve t236u ("It shouldn't be so convoluted"). Replaces Stable **v0.48.0** (commit `fff6e67`, bundle `index-DT3raJgg.js`). Beta gets the same build. Fake ids only; no tokens, no /exec addresses.

## What went wrong
The Settings › Sync **Sheet URL** box and the **bridge** were two unrelated links. A sheet opened from the old link was not the sheet the phone's built-in bridge is bound to, so bridge 0.48.0 was pasted into the wrong script. Check connection then said "Other sheet" (it compared against a stale hard-coded id), and the Sheet URL box ran a public-link tab check that fails on a private sheet ("Opened workbook but found no readable teaching tabs.").

## What changed (plain words)
1. **The bridge decides the sheet.** Whenever the bridge answers — Check connection, Test sheet, and every successful Sync (a cheap ping, at most every 10 minutes) — the app stores the sheet the bridge reports and builds the sheet link from it.
2. **Settings › Sync** shows a read-only **Sheet** row — label (TEST copy / LIVE) and **Open sheet** — instead of the editable Sheet URL box, whenever a bridge URL and token are set. The editable box only appears with no bridge (the old public-link read path).
3. **Check connection** shows: `Sheet: <label> · bridge <version> · Open sheet`. TEST copy = the TEST sheet or the TEST bridge. On the Stable channel the sheet the built-in LIVE bridge reports is **LIVE** (no hard-coded id; the old `LIVE_SHEET_ID` is removed). Anything else = "Other sheet".
4. **No public-link tab check** while a bridge is set: no gviz discovery, no "found no readable teaching tabs" error (a leftover one is cleared the first time the bridge answers). Tabs and classes come from the bridge. **Test sheet** asks the bridge; **Pull only** is hidden (Sync now does both ways).
5. Settings writes now store only what the user set — a derived sheet link or a built-in token is never saved back.
6. **Baked config (F-CF-01):** unchanged, but a baked `SOW_SHEET_URL` is **ignored while a bridge is set** (the sheet is the bridge's). It only matters with no bridge. The bridge address and token baking are unaffected.

Nothing else changed. No bridge change: `Code.v0.48.0.js` is exactly as in v0.48.0; the old 0.46.2 ping already reports its sheet id, so the fix works before and after the bridge is updated.

## What Steve does now
Settings › Sync › **Check connection** › **Open sheet** → that is the sheet the app uses. Open its **Extensions › Apps Script** and edit the deployment whose URL matches the app's built-in address (steps: `docs/RELEASE_v0.48.0.md` section 3). Check connection should then say bridge 0.48.0.

## Backups
- `/workspace/backups/sow-stable-v0.48.0-live-20261205-0000.tgz` (+ `.NOTE.txt`), tag `stable-v0.48.0-live-backup` → `fff6e67`.

## Rollback to v0.48.0
Only `master` may deploy Pages, so use a revert commit (no force-push):
```
git checkout master && git pull
git revert --no-commit fff6e67..HEAD
git commit -m "Rollback Stable to v0.48.0"
git push origin master
```
`git diff stable-v0.48.0-live-backup HEAD` must be empty afterwards. Beta: set `BETA_REF` in steph1420/sow-beta back to `v0.48.0`. Data: no data format changed; the extra stored field `bridgeSheet` is ignored by v0.48.0. To go back further, see `docs/RELEASE_v0.48.0.md` section 5.
