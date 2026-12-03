/**
 * v0.48.0-beta.1 (t211u/t213u) F-CH-01 — one child's date-wise history (pure).
 * Newest first. No clock times are shown; late is a flag only (F-LT-01), skip is per child per date (F-SK-01).
 */
import { isLate, isPastDue } from '../../data/late'
import { isSkipped } from '../../data/tickMeta'
import { dateSlotFromIso } from '../../demo/workspaceData'
import type { MarkState } from '../types'

export type HistoryRow = {
  date: string
  dayLabel: string
  dayNum: string
  topic: string
  set: boolean
  late: boolean
  onTime: boolean
  skipped: boolean
  past: boolean
  /** F-SK-01: Skip chip shows only on past, unticked, not-skipped rows */
  canSkip: boolean
}

export function childHistoryRows(
  sessionDates: ReadonlyMap<string, string>,
  cellOf: (date: string) => MarkState,
  nowMs: number,
): HistoryRow[] {
  return [...sessionDates.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0))
    .map(([date, topic]) => {
      const m = cellOf(date)
      const slot = dateSlotFromIso(date, topic)
      const past = isPastDue(date, nowMs)
      const late = m.set && isLate(m.markedAt, date, !!m.backDated) === true
      const skipped = isSkipped(m)
      return {
        date, dayLabel: slot.dayLabel, dayNum: slot.dayNum, topic,
        set: m.set, late, onTime: m.set && !late, skipped, past,
        canSkip: past && !m.set && !m.submitted && !skipped,
      }
    })
}

export function historySummary(rows: HistoryRow[]): { ticked: number; late: number; skipped: number; pending: number } {
  let ticked = 0, late = 0, skipped = 0, pending = 0
  for (const r of rows) {
    if (r.set) ticked++
    if (r.late) late++
    if (r.skipped) skipped++
    if (r.past && !r.set && !r.skipped) pending++
  }
  return { ticked, late, skipped, pending }
}
