/**
 * v0.48.1 (t236u) F-CF-02 — the bridge is the single source of truth for "which sheet".
 * Whenever the bridge answers, its own sheet id is stored (Settings.bridgeSheet) and the sheet link is derived from it.
 * The old hand-typed Sheet URL only matters when no bridge is set (gviz-only path).
 * This file is the pure part (no storage, no network) so data/api.ts can use it.
 */
import type { Settings } from '../data/types'

export const sheetLink = (id: string): string => `https://docs.google.com/spreadsheets/d/${id}/edit`

/** Bridge URL and token both present → tabs, classes and the sheet all come from the bridge. */
export const bridgeIsSet = (s: { syncUrl: string; bridgeToken?: string }): boolean => !!s.syncUrl.trim() && !!s.bridgeToken?.trim()

/** The sheet id the bridge reported for THIS bridge address (a different address → unknown until asked). */
export function knownBridgeSheetId(s: Pick<Settings, 'syncUrl' | 'bridgeSheet'>): string | null {
  const b = s.bridgeSheet
  return b && b.id && b.url === s.syncUrl.trim() ? b.id : null
}

/** Errors left by the retired gviz tab check; cleared once the bridge answers. */
const GVIZ_NOISE = /^(Opened workbook but found no readable teaching tabs|No Sheet URL in settings)/

/** Remember what the bridge told us (id and, when given, version). Pure patch for putSettings. */
export function bridgeSheetPatch(s: Pick<Settings, 'lastSyncError'>, url: string, sheetId: string | undefined, version: string | undefined, nowIso: string): Partial<Settings> {
  return {
    ...(sheetId ? { bridgeSheet: { id: sheetId, url: url.trim(), at: nowIso } } : {}),
    ...(version ? { bridgeVersion: version } : {}),
    ...(s.lastSyncError && GVIZ_NOISE.test(s.lastSyncError) ? { lastSyncError: undefined } : {}),
  }
}

