import { describe, expect, it } from 'vitest'
import { autoSkipDates } from './autoSkip'

// v0.48.0-beta.2 (t214u/t215u) F-SK-02 — fake dates only
const NOW = Date.parse('2026-12-04T08:00:00.000Z') // 4 Dec 13:30 IST
const D = ['2026-11-26', '2026-11-27', '2026-11-30', '2026-12-01', '2026-12-02']
const cells: Record<string, { set: boolean; submitted: boolean; skipped?: boolean }> = {
  '2026-11-27': { set: true, submitted: false },
  '2026-11-30': { set: false, submitted: false, skipped: true },
  '2026-12-01': { set: false, submitted: true }, // Submitted by hand only
}
const cellOf = (d: string) => cells[d] ?? { set: false, submitted: false }

describe('autoSkipDates', () => {
  it('earlier, unticked, not-skipped dates only (ticked / skipped / hand-Submitted left alone)', () => {
    expect(autoSkipDates('2026-12-02', D, cellOf, NOW)).toEqual(['2026-11-26'])
  })
  it('later dates and the ticked date itself are never touched; input order does not matter', () => {
    expect(autoSkipDates('2026-11-27', [...D].reverse(), cellOf, NOW)).toEqual(['2026-11-26'])
    expect(autoSkipDates('2026-11-26', D, cellOf, NOW)).toEqual([])
  })
  it('returns oldest first and de-duplicates', () => {
    expect(autoSkipDates('2026-12-02', ['2026-11-26', '2026-11-26', '2026-11-25'], () => ({ set: false, submitted: false }), NOW)).toEqual(['2026-11-25', '2026-11-26'])
  })
  it('a date whose day is not over yet (IST) is never auto-skipped', () => {
    expect(autoSkipDates('2026-12-05', ['2026-12-04', '2026-12-03'], () => ({ set: false, submitted: false }), NOW)).toEqual(['2026-12-03'])
  })
})
