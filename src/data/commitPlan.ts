/**
 * v0.48.0-beta.1/2 — one commit of tick changes → undo snapshots (pure). Used by useChecklistModel.commitMarks.
 * F-LT-01/02 marked time + back-date, F-SK-01 skip, F-SK-02 auto-skip of earlier dates (same undo step) — v0.48.0 (t216u)
 * also for bulk ticks: each child whose Set turns on skips its own earlier dates; one commit = one undo step.
 */
import { autoSkipDates } from './autoSkip'
import { applyTickChange, metaOf, type TickCell } from './tickMeta'

export type Change = { roll: number; date: string; set: boolean; submitted: boolean; subOff?: boolean }
export type CommitOpts = { backDate?: boolean; skip?: boolean; autoSkip?: boolean }
export type Snap = { roll: number; date: string } & TickCell
/** v0.48.0 (t216u): one auto-skipped cell — bulk ticks (swipe, Tick all, Copy) can skip for several children at once. */
export type SkipCell = { roll: number; date: string }

const snapOf = (roll: number, date: string, c: TickCell): Snap => ({ roll, date, set: c.set, submitted: c.submitted, subOff: !!c.subOff, ...metaOf(c) })

export function planCommit(
  cellOf: (roll: number, date: string) => TickCell,
  changes: Change[],
  opts: CommitOpts,
  classDates: Iterable<string>,
  nowMs: number,
): { before: Snap[]; after: Snap[]; autoSkipped: SkipCell[] } {
  const now = new Date(nowMs).toISOString()
  const { autoSkip, ...tickOpts } = opts
  const before: Snap[] = [], after: Snap[] = [], autoSkipped: SkipCell[] = []
  const seen = new Set<string>() // two ticks for one child in one commit must not skip a date twice
  const dates = [...classDates]
  for (const c of changes) {
    const cur = cellOf(c.roll, c.date)
    before.push(snapOf(c.roll, c.date, cur))
    const a = { roll: c.roll, date: c.date, ...applyTickChange(cur, c, { now, ...tickOpts }) }
    after.push(a)
    // F-SK-02: Set turned on here (by any route that asks for it) → this child's earlier unticked, not-skipped dates are skipped
    if (autoSkip && a.set && !cur.set) {
      for (const d of autoSkipDates(c.date, dates, (x) => cellOf(c.roll, x), nowMs)) {
        if (changes.some((o) => o.roll === c.roll && o.date === d)) continue
        const k = `${c.roll}|${d}`
        if (seen.has(k)) continue
        seen.add(k)
        const e = cellOf(c.roll, d)
        before.push(snapOf(c.roll, d, e))
        after.push({ roll: c.roll, date: d, ...applyTickChange(e, { set: false, submitted: false, subOff: false }, { now, skip: true }) })
        autoSkipped.push({ roll: c.roll, date: d })
      }
    }
  }
  return { before, after, autoSkipped }
}
