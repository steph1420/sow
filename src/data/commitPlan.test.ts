import { describe, expect, it } from 'vitest'
import { planCommit, type Snap } from './commitPlan'
import type { TickCell } from './tickMeta'

// v0.48.0-beta.2 (t214u/t215u) F-SK-02 — fake data only
const NOW = Date.parse('2026-12-04T08:00:00.000Z')
const DATES = ['2026-11-26', '2026-11-27', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-04']
const E: TickCell = { set: false, submitted: false }
function store(init: Record<string, TickCell> = {}) {
  const m = { ...init }
  return { cellOf: (r: number, d: string) => m[`${r}|${d}`] ?? E, apply: (snaps: Snap[]) => snaps.forEach(({ roll, date, ...c }) => { m[`${roll}|${date}`] = c }), m }
}
const tick = (roll: number, date: string, o = {}) => ({ roll, date, set: true, submitted: false, ...o })

describe('auto-skip on tick (F-SK-02)', () => {
  it('skips every earlier unticked, not-skipped date of that child — ticked / skipped / later / other children untouched', () => {
    const s = store({ '5|2026-11-27': { set: true, submitted: false, markedAt: '2026-11-27T05:00:00.000Z' }, '5|2026-11-30': { set: false, submitted: false, skipped: true }, '6|2026-11-26': E })
    const p = planCommit(s.cellOf, [tick(5, '2026-12-02')], { autoSkip: true }, DATES, NOW)
    expect(p.autoSkipped.map((c) => c.date)).toEqual(['2026-11-26', '2026-12-01'])
    s.apply(p.after)
    expect(s.cellOf(5, '2026-11-26').skipped).toBe(true)
    expect(s.cellOf(5, '2026-12-01').skipped).toBe(true)
    expect(s.cellOf(5, '2026-11-27')).toMatchObject({ set: true, markedAt: '2026-11-27T05:00:00.000Z' })
    expect(s.cellOf(5, '2026-12-04').skipped).toBeUndefined() // later
    expect(s.cellOf(6, '2026-11-26').skipped).toBeUndefined() // other child
    expect(s.cellOf(5, '2026-12-02').set).toBe(true)
  })
  it('one undo step: undo snaps restore the tick AND the skips', () => {
    const s = store()
    const p = planCommit(s.cellOf, [tick(5, '2026-11-30')], { autoSkip: true }, DATES, NOW)
    expect(p.before).toHaveLength(3); expect(p.after).toHaveLength(3)
    s.apply(p.after); s.apply(p.before)
    for (const d of ['2026-11-26', '2026-11-27', '2026-11-30']) expect(s.cellOf(5, d)).toMatchObject({ set: false, submitted: false })
    expect(['2026-11-26', '2026-11-27'].every((d) => s.cellOf(5, d).skipped === undefined)).toBe(true)
  })
  it('nothing earlier to skip → nothing extra', () => {
    const p = planCommit(store().cellOf, [tick(5, '2026-11-26')], { autoSkip: true }, DATES, NOW)
    expect(p.autoSkipped).toEqual([]); expect(p.after).toHaveLength(1)
  })
  it('untick never un-skips; a tick that was already on does not re-skip', () => {
    const s = store({ '5|2026-11-26': { set: false, submitted: false, skipped: true }, '5|2026-12-02': { set: true, submitted: false } })
    const un = planCommit(s.cellOf, [{ roll: 5, date: '2026-12-02', set: false, submitted: false }], { autoSkip: true }, DATES, NOW)
    expect(un.autoSkipped).toEqual([]); s.apply(un.after)
    expect(s.cellOf(5, '2026-11-26').skipped).toBe(true)
    const again = planCommit(store({ '5|2026-12-02': { set: true, submitted: false } }).cellOf, [tick(5, '2026-12-02', { submitted: true })], { autoSkip: true }, DATES, NOW)
    expect(again.autoSkipped).toEqual([])
  })
  it('Submitted mode: a Submitted-only tick (Set stays off) does not auto-skip; a hand-Submitted earlier date is not skipped', () => {
    const sub = planCommit(store().cellOf, [{ roll: 5, date: '2026-12-02', set: false, submitted: true }], { autoSkip: true }, DATES, NOW)
    expect(sub.autoSkipped).toEqual([])
    const s = store({ '5|2026-11-26': { set: false, submitted: true } })
    expect(planCommit(s.cellOf, [tick(5, '2026-11-27')], { autoSkip: true }, DATES, NOW).autoSkipped).toEqual([])
  })
  it('autoSkip off (untick, Submitted-mode bulk) never auto-skips', () => {
    expect(planCommit(store().cellOf, [tick(5, '2026-12-02')], {}, DATES, NOW).autoSkipped).toEqual([])
  })
  // v0.48.0 (t216u): swipe / Tick all / Copy auto-skip too
  it('bulk tick (Tick all): each child skips its own earlier dates, one commit, totals per cell', () => {
    const s = store({ '6|2026-11-26': { set: true, submitted: false }, '7|2026-12-01': { set: false, submitted: false, skipped: true } })
    const p = planCommit(s.cellOf, [5, 6, 7].map((r) => tick(r, '2026-12-02')), { autoSkip: true }, DATES, NOW)
    expect(p.autoSkipped.filter((c) => c.roll === 5).map((c) => c.date)).toEqual(['2026-11-26', '2026-11-27', '2026-11-30', '2026-12-01'])
    expect(p.autoSkipped.filter((c) => c.roll === 6).map((c) => c.date)).toEqual(['2026-11-27', '2026-11-30', '2026-12-01'])
    expect(p.autoSkipped.filter((c) => c.roll === 7).map((c) => c.date)).toEqual(['2026-11-26', '2026-11-27', '2026-11-30'])
    expect(p.autoSkipped).toHaveLength(10)
    expect(p.before).toHaveLength(13); expect(p.after).toHaveLength(13)
  })
  it('swipe across two dates for one child: the earlier swiped date is ticked (not skipped), no date skipped twice', () => {
    const p = planCommit(store().cellOf, [tick(5, '2026-12-01'), tick(5, '2026-12-02')], { autoSkip: true }, DATES, NOW)
    expect(p.autoSkipped.map((c) => c.date)).toEqual(['2026-11-26', '2026-11-27', '2026-11-30'])
    expect(p.after.filter((a) => a.date === '2026-12-01')).toEqual([expect.objectContaining({ set: true })])
  })
  it('back-date hold ticks on time and still auto-skips earlier dates', () => {
    const p = planCommit(store().cellOf, [tick(5, '2026-12-01')], { backDate: true, autoSkip: true }, DATES, NOW)
    expect(p.after[0]).toMatchObject({ set: true, backDated: true })
    expect(p.autoSkipped.map((c) => c.date)).toEqual(['2026-11-26', '2026-11-27', '2026-11-30'])
  })
})
