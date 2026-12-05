# Release v0.48.2 — Stable (/sow/) · 2026-12-05 (IST)

Steve t237u ("PLEASE bake it in"). Replaces Stable **v0.48.1** (commit `490e196`, bundle `index-HS0_VIwY.js`). Beta gets the same app version (its own build, without the LIVE token). Fake values only in this file; the token is never written here.

## What changed
The LIVE bridge address was already built in. This release also bakes the LIVE bridge token into the Stable app, so a **new browser** (empty localStorage, no typing) already has the URL and token and can tap **Settings › Sync › Check connection** straight away.

- A value you type in Settings › Sync still wins.
- To go back to the built-in connection: clear the boxes and save, or tap **Use built-in**.
- The sheet still comes from the bridge (v0.48.1). A baked sheet link is only a fallback when no bridge is set.
- The Beta site / Beta channel never uses the LIVE token (it stays on the TEST copy). The Beta workflow does not receive these secrets.
- Steve accepted that the token is readable in the public Stable bundle. It can also write to the live sheet. Only Steve should use this app for now.

Nothing else changed. No bridge change: the built-in live bridge is still **0.46.2** until Steve deploys `Code.v0.48.0.js` (see `docs/RELEASE_v0.48.0.md` section 3 — Check connection › Open sheet, then edit the deployment that matches the built-in address). Check connection will say **bridge 0.46.2** until then.

## Backups
- `/workspace/backups/sow-stable-v0.48.1-live-20261205-1002.tgz` (+ `.NOTE.txt`)
- Tag `stable-v0.48.1-live-backup` → `490e196`

## Rollback to v0.48.1 (one revert)
Only `master` may deploy Pages. Revert just this release commit (leave later docs commits alone):
```
git checkout master && git pull
git revert v0.48.2
git push origin master
```
`git diff stable-v0.48.1-live-backup <the tree without the v0.48.2 commit>` should match the v0.48.1 app. Beta: set `BETA_REF` in steph1420/sow-beta back to `v0.48.1`. To go further back, see `docs/RELEASE_v0.48.1.md`.
