/**
 * v0.48.0 (t216u) F-SK-03 — skip audit on sheet load. Pure.
 * For each child (not Left): every date of the class earlier than that child's LATEST Set tick whose day is over (IST),
 * still unticked, not Submitted and not already skipped → skipped. Same rule as auto-skip on tick (F-SK-02), so a
 * second run finds nothing (idempotent). Nothing is ever un-skipped or ticked here.
 */
import { autoSkipDates } from './autoSkip'
import { applyTickChange } from './tickMeta'
import { markKey, type MarksMap, type MarkState } from '../checklist/types'
import type { SkipCell } from './commitPlan'

const EMPTY: MarkState = { set: false, submitted: false }

export function auditSkips(rolls: Iterable<number>, marks: MarksMap, classDates: Iterable<string>, nowMs: number): SkipCell[] {
  const latest = new Map<number, string>()
  for (const [k, v] of Object.entries(marks)) {
    if (!v?.set) continue
    const bar = k.indexOf('|')
    const roll = Number(k.slice(0, bar)), date = k.slice(bar + 1)
    if ((latest.get(roll) ?? '') < date) latest.set(roll, date)
  }
  const dates = [...new Set(classDates)]
  const out: SkipCell[] = []
  for (const roll of new Set(rolls)) {
    const last = latest.get(roll)
    if (!last) continue
    for (const date of autoSkipDates(last, dates, (d) => marks[markKey(roll, d)] ?? EMPTY, nowMs)) out.push({ roll, date })
  }
  return out
}

/** The audit's cells applied as skips (same flag + extraAt as a hand skip). Untouched marks keep their objects. */
export function applySkips(marks: MarksMap, cells: SkipCell[], nowIso: string): MarksMap {
  if (!cells.length) return marks
  const next = { ...marks }
  for (const { roll, date } of cells) {
    const k = markKey(roll, date)
    next[k] = applyTickChange(next[k] ?? EMPTY, { set: false, submitted: false, subOff: false }, { now: nowIso, skip: true })
  }
  return next
}
