import { describe, expect, it } from 'vitest'
import { applyTickChange, isSkipped, sameMeta } from './tickMeta'

const NOW = '2026-12-03T08:00:00.000Z'
const empty = { set: false, submitted: false }

// v0.48.0-beta.1 (t213u) F-LT-01 / F-LT-02 / F-SK-01
describe('tick meta (F-LT-01, F-LT-02, F-SK-01)', () => {
  it('a new tick records when it was marked; late unless back-dated', () => {
    expect(applyTickChange(empty, { set: true, submitted: false }, { now: NOW })).toMatchObject({ set: true, markedAt: NOW, backDated: false })
    expect(applyTickChange(empty, { set: true, submitted: false }, { now: NOW, backDate: true })).toMatchObject({ set: true, markedAt: NOW, backDated: true })
  })
  it('an untick clears the marked time and back-date', () => {
    const on = { set: true, submitted: false, markedAt: NOW, backDated: true }
    const off = applyTickChange(on, { set: false, submitted: false }, { now: NOW })
    expect(off.markedAt).toBeUndefined(); expect(off.backDated).toBeUndefined()
  })
  it('a tick that stays on keeps its time; back-date promotes it to on time', () => {
    const on = { set: true, submitted: false, markedAt: '2026-12-01T05:00:00.000Z', backDated: false }
    expect(applyTickChange(on, { set: true, submitted: true }, { now: NOW })).toMatchObject({ markedAt: '2026-12-01T05:00:00.000Z', backDated: false })
    expect(applyTickChange(on, { set: true, submitted: false }, { now: NOW, backDate: true })).toMatchObject({ markedAt: '2026-12-01T05:00:00.000Z', backDated: true })
  })
  it('ticking a skipped cell un-skips it; skip only changes the skip flag', () => {
    const sk = { set: false, submitted: false, skipped: true }
    expect(applyTickChange(sk, { set: true, submitted: false }, { now: NOW }).skipped).toBeUndefined()
    expect(applyTickChange(empty, { set: false, submitted: false }, { now: NOW, skip: true })).toEqual({ set: false, submitted: false, subOff: false, skipped: true })
    expect(isSkipped({ set: false, submitted: false, skipped: true })).toBe(true)
    expect(isSkipped({ set: true, submitted: false, skipped: true })).toBe(false) // a ticked cell is never skipped
  })
  it('sameMeta compares only the new fields', () => {
    const a = { set: true, submitted: false, markedAt: NOW }, b = { set: false, submitted: true, markedAt: NOW }
    expect(sameMeta(a, b)).toBe(true)
    const c = { set: false, submitted: false }, d = { set: false, submitted: false, skipped: true }
    expect(sameMeta(c, d)).toBe(false)
  })
})
