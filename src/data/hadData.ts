/**
 * v0.47.2 (Steve t185u/t190u): data-loss guard.
 * A marker in localStorage says "this device once held real (synced or paired) data" for this data source.
 * localStorage can survive when the browser clears IndexedDB; then the app warns instead of silently showing demo data.
 */
import { currentChannel, dbNameFor, flavorKey } from '../sync/channel'

const ls = () => { try { return typeof localStorage !== 'undefined' ? localStorage : null } catch { return null } }
export const hadDataKey = () => flavorKey(`sow.hadData.${dbNameFor(currentChannel())}`)
export const hadData = (): boolean => !!ls()?.getItem(hadDataKey())
export function noteHadData(s: { bridgeToken?: string; lastSyncAt?: string } | undefined | null): void {
  if (!s || !(s.bridgeToken?.trim() || s.lastSyncAt) || hadData()) return
  try { ls()?.setItem(hadDataKey(), new Date().toISOString()) } catch { /* private mode */ }
}

/** Ask the browser to keep this site's storage (not evict it under storage pressure). No-op where unsupported. */
export async function requestPersist(): Promise<boolean> {
  try {
    const st = typeof navigator !== 'undefined' ? navigator.storage : undefined
    if (!st?.persist) return false
    if (await st.persisted?.()) return true
    return await st.persist()
  } catch { return false }
}
