/** v0.46.0: Settings › Sync "Check connection" — which sheet and which bridge version this phone talks to.
 *  v0.48.1 (t236u): the bridge's own sheet is the truth; an "Open sheet" link goes to it. LIVE = the sheet the built-in LIVE bridge reports (no hardcoded id). */
import { bridgeCall } from './bridge'
import { extractSheetId } from './sheetId'
import { TEST_SHEET_ID, TEST_EXEC_URL } from './sheets'
import { isLiveDefault } from './defaultBridge'
import { bridgeSheetPatch, sheetLink } from './bridgeSheetId'
import { getSettings, putSettings } from '../data'
import { currentChannel } from './channel'
export { TEST_SHEET_ID, TEST_EXEC_URL }

/** Where the phone syncs: the bridge address and whether this is the Stable channel. */
export type ConnCtx = { syncUrl: string; channel: 'stable' | 'beta' }

export function sheetLabel(id: string | null | undefined, ctx?: ConnCtx): string {
  if (!id) return 'Unknown sheet'
  if (id === TEST_SHEET_ID || ctx?.syncUrl.trim() === TEST_EXEC_URL) return 'TEST copy'
  if (ctx && ctx.channel === 'stable' && isLiveDefault(ctx.syncUrl)) return 'LIVE' // the built-in live bridge's own sheet
  return 'Other sheet'
}

export type Connection = { label: string; version: string; source: 'bridge' | 'settings'; note: string; sheetId?: string; link?: string }
export function describeConnection(ping: { version?: string; sheetId?: string }, sheetUrl: string, ctx?: ConnCtx): Connection {
  const version = ping.version ?? 'unknown'
  if (ping.sheetId) return { label: sheetLabel(ping.sheetId, ctx), version, source: 'bridge', note: '', sheetId: ping.sheetId, link: sheetLink(ping.sheetId) }
  const id = extractSheetId(sheetUrl)
  return { label: sheetLabel(id, ctx), version, source: 'settings', note: 'Sheet taken from Settings — update the bridge Code.js to 0.46 so it reports its own sheet.', ...(id ? { sheetId: id, link: sheetLink(id) } : {}) }
}

export async function checkConnection(url: string, token: string, sheetUrl: string, ctx: ConnCtx = { syncUrl: url, channel: currentChannel() }): Promise<Connection> {
  const r = await bridgeCall<{ version?: string; sheetId?: string }>(url, { action: 'ping', token })
  // the bridge answered → remember its sheet and version (the app's sheet link comes from here)
  const s = await getSettings()
  await putSettings(bridgeSheetPatch(s, url, r.sheetId, r.version, new Date().toISOString()))
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('sow:bridge-sheet'))
  return describeConnection(r, sheetUrl, ctx)
}
