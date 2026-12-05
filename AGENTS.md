# SoW PWA — agent notes

- Handover canon: `/workspace/lfps/sow-handover` (00_START_HERE → 11).
- Backup tgz before changes; triangulation doc + failing tests first; SemVer + CHANGELOG + BUGS + tag every release.
- **Push rule (Steve t128u/t153u, supersedes the old "no push without Steve OK"):** push to `master` (Pages) when dogfood-ready, never force-push, never rewrite tags; tell Steve only once the Actions run is green and the live bundle hash equals `dist`.
- Prefs live in localStorage `sow-app.prefs.v1` (`sow.prefs.v1` is the legacy v0.21 key, migrated once). IndexedDB is `sow-app`.
- Repo: `steph1420/sow`, branch `master`, local clone `/workspace/sow-pwa`.

## Giving code to Steve (t241u, 5 Dec 2026)
- Always give code (e.g. Apps Script bridge files) as a **raw GitHub link**: `https://raw.githubusercontent.com/steph1420/sow/master/<path>`. Push first, check it returns 200, then send the link. No attachments or pasted code.

## Live sheet
- LIVE = "SOW v2" `1f7T5wF_lHJcuLF16w5j4jqh18iZdcmdGJ_NMYiXBo_E` (bound to the `8PAD3` bridge). See handover/01_RULES.md.
