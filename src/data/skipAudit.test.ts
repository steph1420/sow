import { describe, expect, it } from 'vitest'
import { applySkips, auditSkips } from './skipAudit'
import type { MarksMap } from '../checklist/types'

// v0.48.0 (t216u) F-SK-03 — fake data only
const NOW = Date.parse('2026-12-04T08:00:00.000Z')
const DATES = ['2026-11-26', '2026-11-27', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-04']

describe('skip audit on load (F-SK-03)', () => {
  const marks: MarksMap = {
    '1|2026-11-27': { set: true, submitted: false },
    '1|2026-12-01': { set: true, submitted: false },
    '1|2026-11-30': { set: false, submitted: true }, // hand-Submitted: left alone
    '2|2026-11-26': { set: false, submitted: false, skipped: true },
    '2|2026-11-30': { set: true, submitted: false },
    '3|2026-12-04': { set: true, submitted: false }, // today: earlier past dates skipped, today itself never
  }
  it('skips earlier, past, unticked, not-skipped, not-Submitted dates before each child latest Set tick', () => {
    const cells = auditSkips([1, 2, 3, 4], marks, DATES, NOW)
    expect(cells).toEqual([
      { roll: 1, date: '2026-11-26' },
      { roll: 2, date: '2026-11-27' },
      ...['2026-11-26', '2026-11-27', '2026-11-30', '2026-12-01', '2026-12-02'].map((date) => ({ roll: 3, date })),
    ])
  })
  it('children with no Set tick and Left children (not in rolls) are untouched', () => {
    expect(auditSkips([4], marks, DATES, NOW)).toEqual([])
    expect(auditSkips([], marks, DATES, NOW)).toEqual([])
  })
  it('is idempotent: after applying, a second audit finds nothing', () => {
    const once = applySkips(marks, auditSkips([1, 2, 3], marks, DATES, NOW), '2026-12-04T08:00:00.000Z')
    expect(once['1|2026-11-26']).toMatchObject({ set: false, submitted: false, skipped: true })
    expect(once['1|2026-11-30']).toBe(marks['1|2026-11-30'])
    expect(auditSkips([1, 2, 3], once, DATES, NOW)).toEqual([])
    expect(applySkips(once, [], 'x')).toBe(once)
  })
  it('a date whose day is not over is never skipped', () => {
    const m: MarksMap = { '1|2026-12-05': { set: true, submitted: false } }
    expect(auditSkips([1], m, [...DATES, '2026-12-05'], NOW).map((c) => c.date)).not.toContain('2026-12-04')
  })
})
