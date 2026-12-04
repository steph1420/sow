/** v0.48.1 (t236u) F-CF-02 — ask the bridge which sheet it is on (see bridgeSheetId.ts). */
import { getSettings, putSettings } from '../data'
import { BRIDGE_SHEET } from '../config'
import { bridgeCall } from './bridge'
import { bridgeIsSet, bridgeSheetPatch, knownBridgeSheetId } from './bridgeSheetId'
export { sheetLink, bridgeIsSet, knownBridgeSheetId } from './bridgeSheetId'

/** Ask the bridge which sheet it is on (ping) and store it. force = ignore the recheck interval. Never throws. */
export async function learnBridgeSheet(force = false, nowMs = Date.now()): Promise<string | null> {
  try {
    const s = await getSettings()
    if (!bridgeIsSet(s)) return null
    const known = knownBridgeSheetId(s)
    if (known && !force && nowMs - Date.parse(s.bridgeSheet!.at) < BRIDGE_SHEET.recheckMs) return known
    const r = await bridgeCall<{ version?: string; sheetId?: string }>(s.syncUrl.trim(), { action: 'ping', token: s.bridgeToken })
    await putSettings(bridgeSheetPatch(s, s.syncUrl, r.sheetId, r.version, new Date(nowMs).toISOString()))
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('sow:bridge-sheet'))
    return r.sheetId ?? known
  } catch {
    return null
  }
}
