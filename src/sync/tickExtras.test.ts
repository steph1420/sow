import { describe, expect, it } from 'vitest'
import { mergeTickExtras } from './tickExtras'
import { buildPushPayload, stateToApp } from './bridge'

const A = '2026-12-02T10:00:00.000Z', B = '2026-12-03T10:00:00.000Z'
describe('v0.48.0-beta.1 tick extras merge on pull', () => {
  it('a 0.46 bridge (no extras) keeps this device\'s extras', () => {
    expect(mergeTickExtras({ markedAt: A, backDated: true, extraAt: A }, { set: true })).toEqual({ markedAt: A, backDated: true, extraAt: A })
    expect(mergeTickExtras({ skipped: true, extraAt: A }, { set: false })).toEqual({ skipped: true, extraAt: A })
  })
  it('newer sheet extras win; older ones lose', () => {
    expect(mergeTickExtras({ skipped: true, extraAt: A }, { set: false, skipped: false, extraAt: B })).toEqual({ extraAt: B })
    expect(mergeTickExtras({ skipped: true, extraAt: B }, { set: false, skipped: false, extraAt: A })).toEqual({ skipped: true, extraAt: B })
  })
  it('ticked elsewhere → skip drops; unticked elsewhere → marked time drops', () => {
    expect(mergeTickExtras({ skipped: true, extraAt: A }, { set: true })).toEqual({ extraAt: A })
    expect(mergeTickExtras({ markedAt: A, extraAt: A }, { set: false })).toEqual({ extraAt: A })
  })
})

describe('bridge state with extras (0.48 bridge)', () => {
  it('stateToApp reads skip / markedAt / back only when extraAt is present', () => {
    const base = { tickId: 't', sessionId: 'KGA_Eng_CW|2026-11-30', subjectKey: 'KGA_Eng_CW', classKey: 'KGA', roll: 1, updatedAt: A }
    const st = {
      version: '0.48.0', subjects: [{ subjectKey: 'KGA_Eng_CW', active: true }], roster: [], sessions: [{ sessionId: 'KGA_Eng_CW|2026-11-30', subjectKey: 'KGA_Eng_CW', date: '2026-11-30', topic: 'Demo', status: 'Open', updatedAt: A }],
      ticks: [{ ...base, set: true, markedAt: B, back: true, skip: false, extraAt: B }, { ...base, roll: 2, tickId: 'u', set: false }],
    }
    const marks = stateToApp(st as never).marks
    expect(marks.find((m) => m.roll === 1)).toMatchObject({ markedAt: B, backDated: true, skipped: false, extraAt: B })
    expect(marks.find((m) => m.roll === 2)!.extraAt).toBeUndefined()
  })
  it('first push to a 0.48 bridge (no since) sends extras rows', () => {
    const m = { markId: 'x', classKey: 'KGA_Eng_CW', roll: 3, name: 'Demo', date: '2026-11-30', topic: 'T', set: false, submitted: false, updatedAt: new Date(0).toISOString(), skipped: true, extraAt: B } as never
    expect(buildPushPayload([m], [], undefined, { extras: true }).ticks[0]).toMatchObject({ skip: true, extraAt: B })
    expect(buildPushPayload([m], [], undefined).ticks).toEqual([])
  })
})
