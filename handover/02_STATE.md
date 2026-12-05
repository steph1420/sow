# STATE (updated 2026-11-01 23:12 IST, v0.46.1 Stable — label from build, t43u)
LIVE app /sow/: v0.46.1, tag v0.46.1 (v0.46.0 = previous) (see CHANGELOG). Rollback: tag v0.45.0 / 2282bdc / index-tFWxJPmk.js (needs the old LIVE deployment kept alive). Backups: branch backup/pre-v0.46.0-stable, /workspace/sow-build/backup-pre-v0.46.0-stable.tgz.
LIVE bridge: Code.js 0.46.2 at a NEW deployment URL (built-in default in src/sync/defaultBridge.ts). The old URL is in RETIRED_SYNC_URLS, so phones that saved it follow the new default; Developer overrides are never rewritten.
Beta site /sow-beta/: v0.46.0-beta.4 (BETA_REF), TEST bridge 0.46.2. TEST baseline 7/311/216/89/4, restore after every test (tests/adv/bridgeLib.mjs).
Tests: docs/TEST_CATALOG.md, tests/adv/run-all.sh. Open bug: B-B4-1 (two tabs overwrite), fix waits for Steve's ok.
Git identity in /workspace/sow: LFPS SOW <steph1420@users.noreply.github.com> (t32u).

## Earlier state (12:10 IST)
LIVE: v0.45.0, commit 2282bdc, tag v0.45.0, bundle index-tFWxJPmk.js. Rollback: v0.44.5 / 6ea96a1 (branch backup/pre-v0.45.0).
Release history today: v0.44.1 2a750a4 (resurrection-on-sync fix, dial fixes, Cancel) · v0.44.2 270b529 (delete/move = one undo step) · v0.44.3 36b2427 + v0.44.4 0d804ca (duplicating header-date columns; 2-date mode fill/swap; healPair) · v0.44.5 6ea96a1 (option A selected-date style, probes fixed, amber header tint, masked URLs) · v0.45.0 2282bdc (auto-save, autosave icon, snapshots, restore).
Stack: React 19 + Vite + TS PWA, IndexedDB. Tests: Vitest (337 pass) + Playwright real-touch probes tests/e2e/*.cjs (412x915).
Sync: Apps Script bridge Code.js v0.44.0 (pull/push/prefs/pair/renameSession/deleteSession, tombstones in SOW_TOMBS script property, newer timestamp wins). Source: apps-script/Code.js in repo.
> **LIVE sheet (confirmed by Steve, t240u, 5 Dec 2026): "SOW v2" `1f7T5wF_lHJcuLF16w5j4jqh18iZdcmdGJ_NMYiXBo_E`. This is the workbook bound to the built-in live bridge (DEFAULT_SYNC_URL ending `8PAD3`). "Notebook Status SOW" 1vGXlt… is NOT live.**
> **CORRECTION v0.48.1 (t236u): the LIVE id below is STALE — it is NOT the workbook the built-in live bridge is bound to. The LIVE sheet is whatever the built-in bridge reports (Settings › Sync › Check connection › Open sheet). Never use this id to find the live sheet or bridge.**
Sheets: LIVE "Notebook Status SOW" 1vGXltIwxto-KGZr1ygSDk9EEM0m5rkLySXshZMdv4UQ = READ-ONLY, never touch destructively; still on OLD bridge (Steve deploys v0.44 Code.js when happy with Beta). TEST copy 1iIGXOzdW9NTqLxWnBwI6UkpwOKyihQxvrG8L1v6njYI = all sync tests; baseline 7 sessions / 311 tick rows / 216 ticked / 89 roster / 4 subjects — restore after every test.
Stable/Beta data switch: Beta = TEST /exec URL + token entered per device (never built in). Tokens: ask Steve via a secret request; store only as env (SOW_TEST_BRIDGE_TOKEN / SOW_BRIDGE_TOKEN); never print/commit.
Locked UX: see 03_NEXT.md "Locked".
