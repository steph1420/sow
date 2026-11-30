import { putSettings } from './api'
import { getDb } from './db'
import { loadWorkspaceFromIdb, seedDemoWorkspaceToIdb } from './persistWorkspace'

/**
 * First launch: settings + offline demo roster/marks into IDB.
 * Eng pull (when sheet reachable) can replace later via Sync.
 */
/** Diag fix: set once this device has real (non-demo) data; survives an IndexedDB-only wipe. */
export const HAD_DATA_KEY = 'sow.hadData'
const ls = () => { try { return localStorage } catch { return null } }

/** Ask the browser not to evict this site's storage (no-op where unsupported). */
export async function requestPersist(): Promise<boolean> {
  try { return (await navigator.storage?.persist?.()) ?? false } catch { return false }
}

export async function seedIfEmpty(): Promise<{ seeded: boolean; lost: boolean }> {
  void requestPersist()
  const db = await getDb()
  const settings = await db.get('settings', 'app')
  const { hasStudents } = await loadWorkspaceFromIdb()

  if (settings?.seededAt && hasStudents) {
    if ((settings.lastSyncAt || settings.bridgeToken) && !ls()?.getItem(HAD_DATA_KEY)) ls()?.setItem(HAD_DATA_KEY, new Date().toISOString())
    return { seeded: false, lost: false }
  }
  // Was used before (marker survived) but the database is empty → the browser lost it. Say so; don't pass demo off as real.
  const lost = !hasStudents && !!ls()?.getItem(HAD_DATA_KEY)

  const ts = new Date().toISOString()
  if (!settings?.seededAt) {
    await putSettings({
      hideLeft: false,
      sheetUrl:
        '', // v0.32.0 Q-FIX-4B (t3u): blank by default, entered in Settings > Sync
      syncUrl: '',
      theme: 'night',
      seededAt: ts,
    })
  }

  if (!hasStudents) {
    await seedDemoWorkspaceToIdb()
  }

  return { seeded: true, lost }
}
