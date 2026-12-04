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

describe('v0.48.0-beta.2 auto-skip undo labels', () => {
  const tk = { roll: 1, date: '2026-12-02', set: false, submitted: false }
  const sk = (d: string) => ({ roll: 1, date: d, set: false, submitted: false })
  it('a tick with auto-skips is named as the tick, with the skip count', () => {
    const e = { undo: [tk, sk('2026-11-26'), sk('2026-11-30')], redo: [{ ...tk, set: true }, { ...sk('2026-11-26'), skipped: true }, { ...sk('2026-11-30'), skipped: true }] }
    expect(describeUndo(e, 'undo', c)).toBe('Undid tick · Demo Asha · 02 · 2 auto-skips')
  })
  it('removing several auto-skips on their own is named as skips', () => {
    const e = { undo: [{ ...sk('2026-11-26'), skipped: true }, { ...sk('2026-11-30'), skipped: true }], redo: [sk('2026-11-26'), sk('2026-11-30')] }
    expect(describeUndo(e, 'redo', c)).toBe('Redid unskip 2 dates · Demo Asha · 26 + 30')
  })
})

describe('v0.48.0 bulk auto-skip undo labels (t216u)', () => {
  const cell = (roll: number, d: string) => ({ roll, date: d, set: false, submitted: false })
  it('Tick all with auto-skips keeps the skip count', () => {
    const rolls = Array.from({ length: 10 }, (_, i) => i + 1)
    const e = {
      undo: [...rolls.map((r) => cell(r, '2026-12-02')), cell(1, '2026-11-30'), cell(2, '2026-11-30')],
      redo: [...rolls.map((r) => ({ ...cell(r, '2026-12-02'), set: true })), { ...cell(1, '2026-11-30'), skipped: true }, { ...cell(2, '2026-11-30'), skipped: true }],
    }
    expect(describeUndo(e, 'undo', c)).toBe('Undid tick all · 02 · 10 pupils · 2 auto-skips')
  })
  it('the bulk toast Undo (skips of several children) counts pupils', () => {
    const e = { undo: [{ ...cell(1, '2026-11-30'), skipped: true }, { ...cell(2, '2026-11-30'), skipped: true }], redo: [cell(1, '2026-11-30'), cell(2, '2026-11-30')] }
    expect(describeUndo(e, 'undo', c)).toBe('Undid unskip 2 dates · 2 pupils')
  })
})
