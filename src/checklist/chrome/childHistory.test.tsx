import { describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import { childHistoryRows, historySummary } from './childHistory'
import { ChildHistorySheet } from './ChildHistorySheet'

// v0.48.0-beta.1 (t213u) F-CH-01 / F-SK-01 / F-LT-01 — fake data only
const NOW = Date.parse('2026-12-03T10:00:00.000Z') // 3 Dec, 15:30 IST
const dates = new Map([['2026-11-27', 'Demo phonics'], ['2026-12-03', 'Demo today'], ['2026-11-30', 'Demo shapes'], ['2026-12-01', 'Demo colours']])
const cells: Record<string, { set: boolean; submitted: boolean; markedAt?: string; backDated?: boolean; skipped?: boolean }> = {
  '2026-11-27': { set: true, submitted: false, markedAt: '2026-11-27T09:00:00.000Z' },
  '2026-11-30': { set: true, submitted: false, markedAt: '2026-12-02T05:00:00.000Z' },
  '2026-12-01': { set: false, submitted: false, skipped: true },
}
const cellOf = (d: string) => cells[d] ?? { set: false, submitted: false }

describe('child history rows', () => {
  const rows = childHistoryRows(dates, cellOf, NOW)
  it('newest first, late flag, skip chip only on past unticked rows', () => {
    expect(rows.map((r) => r.date)).toEqual(['2026-12-03', '2026-12-01', '2026-11-30', '2026-11-27'])
    expect(rows.find((r) => r.date === '2026-11-30')!.late).toBe(true)
    expect(rows.find((r) => r.date === '2026-11-27')!.onTime).toBe(true)
    expect(rows.find((r) => r.date === '2026-12-03')!.canSkip).toBe(false) // today: not past due
    expect(rows.find((r) => r.date === '2026-12-01')!).toMatchObject({ skipped: true, canSkip: false })
  })
  it('summary', () => {
    expect(historySummary(rows)).toEqual({ ticked: 2, late: 1, skipped: 1, pending: 0 })
  })
  it('a tick with no marked time is never late', () => {
    const r = childHistoryRows(new Map([['2026-11-01', 'X']]), () => ({ set: true, submitted: false }), NOW)
    expect(r[0]!.late).toBe(false)
  })
  it('sheet renders SKIPPED, a late notch and no clock times', () => {
    const html = renderToString(<ChildHistorySheet name="Demo Asha" roll={4} classLabel="KG-A Eng CW" rows={rows} onTick={() => {}} onSkip={() => {}} onClose={() => {}} />)
    expect(html).toContain('SKIPPED')
    expect(html).toContain('late-notch')
    expect(html).not.toMatch(/\d{1,2}:\d{2}/)
  })
})
