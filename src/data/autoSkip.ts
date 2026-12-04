/**
 * v0.48.0-beta.2 (t214u/t215u) F-SK-02 — auto-skip. Pure.
 * Ticking (Set) a child on a date skips that child's EARLIER dates that are still unticked, not Submitted by hand and
 * not already skipped. Ticked, already-skipped and later dates are untouched; a date whose day is not over (IST) is never skipped.
 */
import { isPastDue } from './late'
import { isSkipped } from './tickMeta'

type Cell = { set: boolean; submitted: boolean; skipped?: boolean }

export function autoSkipDates(tickedDate: string, dates: Iterable<string>, cellOf: (date: string) => Cell, nowMs: number): string[] {
  return [...new Set(dates)]
    .filter((d) => d < tickedDate && isPastDue(d, nowMs))
    .filter((d) => { const c = cellOf(d); return !c.set && !c.submitted && !isSkipped(c) })
    .sort()
}
