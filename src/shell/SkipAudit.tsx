/**
 * v0.48.0 (t216u) F-SK-03: after the sheet data loads (first load, after a sync pull, after a restore) skip each
 * child's earlier unticked past dates (skipAudit.ts). Writes go through setMarksForClass → the normal debounced save
 * (one batch per class, no extra sync). One quiet toast when anything was skipped; no dots, no Undo.
 * Only when the data came from the sheet (not demo). Renders nothing. Lives inside ShareProvider for the toast.
 */
import { useEffect } from 'react'
import { useWorkspace } from '../demo/WorkspaceContext'
import { useShare } from '../share/ShareContext'
import { applySkips, auditSkips } from '../data/skipAudit'
import type { ClassKey } from '../data/types'

export function SkipAudit() {
  const ws = useWorkspace()
  const { toast } = useShare()
  const { ready, loadTick } = ws
  useEffect(() => {
    // sheet data only: demo / lost-data (empty database) marks are never audited, so nothing demo-made can reach the sheet
    if (!ready || !ws.fromSheet) return
    const nowMs = Date.now(), nowIso = new Date(nowMs).toISOString()
    let total = 0
    const keys = new Set<ClassKey>([...ws.classKeys, ...(Object.keys(ws.marksByClass) as ClassKey[])])
    for (const k of keys) {
      const rolls = (ws.rosterFor(k) ?? []).filter((r) => !r.left).map((r) => r.roll)
      const dates = [...ws.sessionDatesFor(k).keys(), ...ws.datesFor(k).map((d) => d.date)]
      let n = 0
      // the updater sees the newest marks (just reloaded); unchanged classes are not written at all
      const cur = ws.marksByClass[k] ?? {}
      if (!auditSkips(rolls, cur, dates, nowMs).length) continue
      ws.setMarksForClass(k, (prev) => {
        const cells = auditSkips(rolls, prev ?? {}, dates, nowMs)
        n = cells.length
        return applySkips(prev ?? {}, cells, nowIso)
      })
      total += n
    }
    if (total) toast(`${total} earlier skipped`)
    // run once per load only — not on every mark change
  }, [ready, loadTick]) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}
