import type { UndoEntry } from './undoStack'
/** v0.41.0 (t101u): toast text naming what Undo / Redo just did. Pure. */
export type UndoCtx = { name: (roll: number) => string; dayNum: (iso: string) => string; rosterSize: number }
export function describeUndo(e: UndoEntry, kind: 'undo' | 'redo', c: UndoCtx): string {
  if (e.session) return e.session.label[kind]
  const verb = kind === 'undo' ? 'Undid' : 'Redid'
  let pairs = e.redo.map((after, i) => ({ after, before: e.undo[i]! }))
  // v0.48.0-beta.1 F-SK-01 / F-LT-02: Skip and on-time-only steps name themselves
  if (pairs.length === 1) {
    const { before: b, after: a } = pairs[0]!
    const who = `${c.name(a.roll)} · ${c.dayNum(a.date)}`
    if (!!b.skipped !== !!a.skipped && b.set === a.set) return `${verb} ${a.skipped ? 'skip' : 'unskip'} · ${who}`
    if (b.set && a.set && !b.backDated && a.backDated) return `${verb} on time · ${who}`
  }
  // v0.48.0-beta.2 F-SK-02: auto-skips ride along with a tick (name the tick) or stand alone (name the skips)
  const skipOnly = (p: (typeof pairs)[number]) => p.before.set === p.after.set && !!p.before.skipped !== !!p.after.skipped
  const skips = pairs.filter(skipOnly)
  if (skips.length && skips.length === pairs.length) {
    const a0 = pairs[0]!.after
    const dn = [...new Set(pairs.map((p) => p.after.date))].sort().map(c.dayNum).join(' + ')
    const sk = pairs.every((p) => p.after.skipped) ? 'skip' : 'unskip'
    const nr = new Set(pairs.map((p) => p.after.roll)).size // v0.48.0 (t216u): bulk Undo of skips spans children
    return nr > 1 ? `${verb} ${sk} ${pairs.length} dates · ${nr} pupils` : `${verb} ${sk} ${pairs.length} dates · ${c.name(a0.roll)} · ${dn}`
  }
  let extra = ''
  if (skips.length) { extra = ` · ${skips.length} auto-skip${skips.length === 1 ? '' : 's'}`; pairs = pairs.filter((p) => !skipOnly(p)) }
  const field = pairs.some((p) => p.before && p.before.submitted !== p.after.submitted) && !pairs.some((p) => p.before && p.before.set !== p.after.set) ? 'submitted' : 'set'
  const on = pairs.filter((p) => p.after[field]).length >= pairs.length / 2
  const what = field === 'set' ? (on ? 'tick' : 'untick') : on ? 'submitted' : 'unsubmitted'
  const rolls = [...new Set(pairs.map((p) => p.after.roll))]
  const dates = [...new Set(pairs.map((p) => p.after.date))].sort()
  const dn = dates.map(c.dayNum).join(' + ')
  if (rolls.length === 1) return `${verb} ${what} · ${c.name(rolls[0]!)} · ${dn}${extra}`
  if (dates.length === 1 && rolls.length >= c.rosterSize && field === 'set') return `${verb} ${what} all · ${dn} · ${rolls.length} pupils${extra}`
  const n = pairs.length
  return `${verb} ${n} ${what === 'tick' ? 'ticks' : what === 'untick' ? 'unticks' : what} · ${dn}${extra}`
}
