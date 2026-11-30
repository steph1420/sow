import { putSettings } from './api'
import { getDb } from './db'
import { loadWorkspaceFromIdb, seedDemoWorkspaceToIdb } from './persistWorkspace'
import { hadData, noteHadData, requestPersist } from './hadData'

/**
 * First launch: settings + offline demo roster/marks into IDB.
 * Eng pull (when sheet reachable) can replace later via Sync.
 */
export async function seedIfEmpty(): Promise<{ seeded: boolean; lost: boolean }> {
  void requestPersist()
  const db = await getDb()
  const settings = await db.get('settings', 'app')
  const { hasStudents } = await loadWorkspaceFromIdb()

  // v0.47.2: used before (marker survived) but the database is empty → the browser lost it. Warn; never pass demo off as real.
  const lost = !hasStudents && hadData()
  // v0.47.2: a device that is already paired/synced gets the marker on the first run of this build.
  noteHadData(settings)
  if (settings?.seededAt && hasStudents) return { seeded: false, lost: false }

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
