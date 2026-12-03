import { describe, expect, it } from 'vitest'
import { describeUndo } from './undoLabel'
const c = { name: () => 'Demo Asha', dayNum: (d: string) => d.slice(8), rosterSize: 10 }
describe('v0.48.0-beta.1 undo labels', () => {
  it('skip / on time', () => {
    const s = { roll: 1, date: '2026-11-30', set: false, submitted: false }
    expect(describeUndo({ undo: [s], redo: [{ ...s, skipped: true }] }, 'undo', c)).toBe('Undid skip · Demo Asha · 30')
    const t = { ...s, set: true, markedAt: '2026-12-03T00:00:00.000Z' }
    expect(describeUndo({ undo: [t], redo: [{ ...t, backDated: true }] }, 'undo', c)).toBe('Undid on time · Demo Asha · 30')
  })
})
