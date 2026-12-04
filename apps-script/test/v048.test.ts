import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { describe, expect, it } from 'vitest'
import { MockSpreadsheet, makeGlobals } from './mockSheets'

// v0.48.0 bridge (t213u): Ticks K skipped · L markedAt · M backDated · N extraAt. Fake data, mock sheet only.
const NEW = readFileSync(new URL('../Code.v0.48.0.js', import.meta.url), 'utf8')
const LIVE = readFileSync(new URL('../Code.js', import.meta.url), 'utf8') // 0.46.2 as deployed
const SUBJ = ['KGA_Eng_CW', 'KGA_Eng_HW', 'KGB_Eng_CW']

function env(code: string) {
  const ss = new MockSpreadsheet('FAKE-TEST-SHEET')
  const { g } = makeGlobals(ss)
  const ctx = vm.createContext({ ...g, Date, JSON, Math, Object, Array, String, Number, Boolean, RegExp, Error, parseInt, isNaN })
  vm.runInContext(code, ctx)
  const c = ctx as Record<string, (...a: unknown[]) => any>
  c.buildTabs_(ss)
  ss.getSheetByName('Subjects')!.getRange(2, 1, 3, 7).setValues(SUBJ.map((k, i) => [k, k.slice(0, 3), 'Eng', k.slice(-2), true, i + 1, '2026-10-01']))
  const roster: unknown[][] = []
  for (const sec of ['KGA', 'KGB']) for (let r = 1; r <= 20; r++) roster.push([sec, r, `Demo ${sec} ${r}`, 'Active', '', '', '2026-10-01T00:00:00.000Z'])
  ss.getSheetByName('Roster')!.getRange(2, 1, roster.length, 7).setValues(roster)
  const ses: unknown[][] = [], tic: unknown[][] = []
  for (const k of SUBJ) for (const d of ['2026-10-20', '2026-10-21']) {
    const sid = `${k}|${d}`
    ses.push([sid, k, k.slice(0, 3), new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8)), 'Demo topic', 'Open', '2026-10-20T00:00:00.000Z', '2026-10-20T00:00:00.000Z'])
    for (let r = 1; r <= 20; r++) tic.push([`${sid}|${r}`, sid, k, k.slice(0, 3), r, r % 3 === 0, '2026-10-20T05:00:00.000Z', 'app'])
  }
  ss.getSheetByName('Sessions')!.getRange(2, 1, ses.length, 8).setValues(ses)
  ss.getSheetByName('Ticks')!.getRange(2, 1, tic.length, 8).setValues(tic)
  const token = c.token_()
  const post = (body: object) => JSON.parse(c.doPost({ postData: { contents: JSON.stringify({ token, ...body }) } }).text)
  return { ss, c, post }
}
const norm = (v: unknown) => (v instanceof Date ? v.toISOString() : v)
const cols = (ss: MockSpreadsheet, tab: string, from: number, n: number) => ss.getSheetByName(tab)!.rows().map((r) => r.slice(from, from + n).map(norm))
const tick = (k: string, d: string, roll: number, set: boolean, at: string, extra: object = {}) => ({ subjectKey: k, date: d, topic: 'Demo topic', roll, set, updatedAt: at, ...extra })
const rowOf = (ss: MockSpreadsheet, id: string) => ss.getSheetByName('Ticks')!.rows().find((r) => r[0] === id)!.map(norm)
const stateTick = (st: any, id: string) => st.ticks.find((t: any) => t.tickId === id)

const PUSHES = [
  { ticks: [tick('KGA_Eng_CW', '2026-10-20', 4, true, '2026-10-22T01:00:00.000Z', { sub: true }), tick('KGA_Eng_CW', '2026-10-20', 5, false, '2026-10-19T01:00:00.000Z')] },
  { ticks: [tick('KGB_Eng_CW', '2026-10-25', 2, true, '2026-10-25T01:00:00.000Z'), tick('KGB_Eng_CW', '2026-10-25', 3, true, '2026-10-25T01:00:00.000Z', { sub: false, subOff: true })] },
  { ticks: [tick('KGA_Eng_HW', '2026-10-21', 9, true, '2026-10-26T01:00:00.000Z')], roster: [{ classKey: 'KGA', roll: 7, status: 'Left', updatedAt: '2026-10-26T02:00:00.000Z' }] },
  { sessions: [{ subjectKey: 'KGA_Eng_CW', date: '2026-10-20', topic: 'New topic', updatedAt: '2026-10-27T01:00:00.000Z' }], ticks: [tick('KGA_Eng_CW', '2026-10-28', 1, true, '2026-10-28T01:00:00.000Z')] },
  { structs: [{ kind: 'rename', subjectKey: 'KGB_Eng_CW', from: '2026-10-25', to: '2026-10-26', at: '2026-10-29T00:00:00.000Z' }], ticks: [tick('KGB_Eng_CW', '2026-10-26', 4, true, '2026-10-29T01:00:00.000Z')] },
  { ticks: [tick('KGA_Eng_CW', '2026-10-20', 4, true, '2026-10-22T01:00:00.000Z')] },
  { subs: [{ subjectKey: 'KGA_Eng_CW', date: '2026-10-21', roll: 6, updatedAt: '2026-10-21T01:00:00.000Z' }] },
  { structs: [{ kind: 'delete', subjectKey: 'KGA_Eng_HW', date: '2026-10-20', at: '2026-10-30T00:00:00.000Z' }] },
]

describe('bridge 0.48.0', () => {
  it('reports version 0.48.0; Code.js (live) stays 0.46.2', () => {
    expect(env(NEW).post({ action: 'ping' }).version).toBe('0.48.0')
    expect(env(LIVE).post({ action: 'ping' }).version).toBe('0.46.2')
  })

  it('same pushes without extras → identical sheet (Ticks A–N, Sessions, Roster) and identical state as 0.46.2', () => {
    const a = env(LIVE), b = env(NEW)
    for (const p of PUSHES) {
      const ra = a.post({ action: 'push', ...p }), rb = b.post({ action: 'push', ...p })
      expect([rb.applied, rb.ignored, rb.rejected]).toEqual([ra.applied, ra.ignored, ra.rejected])
    }
    expect(cols(b.ss, 'Ticks', 0, 14)).toEqual(cols(a.ss, 'Ticks', 0, 14)) // K–N never touched (no header, no values)
    expect(cols(b.ss, 'Sessions', 0, 8)).toEqual(cols(a.ss, 'Sessions', 0, 8))
    expect(cols(b.ss, 'Roster', 0, 7)).toEqual(cols(a.ss, 'Roster', 0, 7))
    const sa = a.post({ action: 'pull' }), sb = b.post({ action: 'pull' })
    for (const s of [sa, sb]) { delete s.version; delete s.serverTime }
    expect(sa.ticks.length).toBeGreaterThan(100) // guard: a real pull, not two undefineds
    expect(sb.ticks).toEqual(sa.ticks)
    expect(sb.sessions).toEqual(sa.sessions)
  })

  it('Skip-only op (never-ticked stamp) creates the row with K skipped + N, and state reports skip', () => {
    const { ss, post } = env(NEW)
    const r = post({ action: 'push', ticks: [tick('KGA_Eng_CW', '2026-10-21', 2, false, '1970-01-01T00:00:00.000Z', { sub: false, subOff: false, skip: true, markedAt: '', back: false, extraAt: '2026-10-23T04:00:00.000Z' })] })
    expect(r.applied).toBe(1)
    const row = rowOf(ss, 'KGA_Eng_CW|2026-10-21|2')
    expect(row.slice(5, 6)).toEqual([false])
    expect(row.slice(10, 14)).toEqual([true, '', false, '2026-10-23T04:00:00.000Z'])
    expect(ss.getSheetByName('Ticks')!.rows()[0]!.slice(10, 14)).toEqual(['skipped', 'markedAt', 'backDated', 'extraAt'])
    expect(stateTick(post({ action: 'pull' }), 'KGA_Eng_CW|2026-10-21|2')).toMatchObject({ set: false, skip: true, back: false, extraAt: '2026-10-23T04:00:00.000Z' })
  })

  it('extras-only update applies when newer even if the tick stamp is not; older extras are ignored', () => {
    const { ss, post } = env(NEW)
    const id = 'KGA_Eng_CW|2026-10-20|3' // seeded set=TRUE at 2026-10-20T05:00Z
    const base = { sub: false, subOff: false, skip: false, markedAt: '2026-10-21T20:00:00.000Z' }
    expect(post({ action: 'push', ticks: [tick('KGA_Eng_CW', '2026-10-20', 3, true, '2026-10-20T05:00:00.000Z', { ...base, back: true, extraAt: '2026-10-22T00:00:00.000Z' })] }).applied).toBe(1)
    expect(rowOf(ss, id).slice(6, 7)).toEqual(['2026-10-20T05:00:00.000Z']) // G stamp unchanged
    expect(rowOf(ss, id).slice(10, 14)).toEqual([false, '2026-10-21T20:00:00.000Z', true, '2026-10-22T00:00:00.000Z'])
    expect(post({ action: 'push', ticks: [tick('KGA_Eng_CW', '2026-10-20', 3, true, '2026-10-20T05:00:00.000Z', { ...base, back: false, extraAt: '2026-10-21T00:00:00.000Z' })] }).ignored).toBe(1)
    expect(rowOf(ss, id)[12]).toBe(true)
  })

  it('an op without extras (0.47 app / Entry) keeps K–N; rename keeps them aligned; delete drops the row', () => {
    const { ss, post } = env(NEW)
    post({ action: 'push', ticks: [tick('KGB_Eng_CW', '2026-10-21', 5, false, '1970-01-01T00:00:00.000Z', { skip: true, extraAt: '2026-10-23T00:00:00.000Z' })] })
    post({ action: 'push', ticks: [tick('KGB_Eng_CW', '2026-10-21', 6, true, '2026-10-24T00:00:00.000Z')] })
    expect(rowOf(ss, 'KGB_Eng_CW|2026-10-21|5').slice(10, 14)).toEqual([true, '', false, '2026-10-23T00:00:00.000Z'])
    post({ action: 'push', structs: [{ kind: 'rename', subjectKey: 'KGB_Eng_CW', from: '2026-10-21', to: '2026-10-22', at: '2026-10-25T00:00:00.000Z' }] })
    const moved = rowOf(ss, 'KGB_Eng_CW|2026-10-22|5')
    expect(moved.slice(10, 14)).toEqual([true, '', false, '2026-10-23T00:00:00.000Z'])
    expect(rowOf(ss, 'KGB_Eng_CW|2026-10-22|6').slice(10, 14)).toEqual(['', '', '', ''])
    post({ action: 'push', structs: [{ kind: 'delete', subjectKey: 'KGB_Eng_CW', date: '2026-10-22', at: '2026-10-26T00:00:00.000Z' }] })
    expect(ss.getSheetByName('Ticks')!.rows().some((r) => String(r[0]).startsWith('KGB_Eng_CW|2026-10-22'))).toBe(false)
    expect(ss.getSheetByName('Ticks')!.rows().slice(1).every((r) => r[13] === '' || r[13] == null)).toBe(true)
  })

  it('a later tick turns skip off when it carries newer extras; a bad extraAt is ignored (core still applies)', () => {
    const { ss, post } = env(NEW)
    post({ action: 'push', ticks: [tick('KGA_Eng_CW', '2026-10-21', 7, false, '1970-01-01T00:00:00.000Z', { skip: true, extraAt: '2026-10-23T00:00:00.000Z' })] })
    post({ action: 'push', ticks: [tick('KGA_Eng_CW', '2026-10-21', 7, true, '2026-10-24T00:00:00.000Z', { skip: false, markedAt: '2026-10-24T00:00:00.000Z', back: true, extraAt: '2026-10-24T00:00:00.000Z' })] })
    expect(rowOf(ss, 'KGA_Eng_CW|2026-10-21|7').slice(5, 6).concat(rowOf(ss, 'KGA_Eng_CW|2026-10-21|7').slice(10, 14))).toEqual([true, false, '2026-10-24T00:00:00.000Z', true, '2026-10-24T00:00:00.000Z'])
    const r = post({ action: 'push', ticks: [tick('KGA_Eng_CW', '2026-10-21', 8, true, '2026-10-24T00:00:00.000Z', { skip: true, extraAt: 'not a date' })] })
    expect(r.applied).toBe(1)
    expect(rowOf(ss, 'KGA_Eng_CW|2026-10-21|8').slice(10, 14)).toEqual(['', '', '', ''])
  })
  // v0.48.0 (t216u): a live Ticks tab trimmed to A–J still works — K–N are added at the end, A–J untouched
  it('Ticks tab with only 10 columns: pull works, a push with extras adds K–N without touching A–J', () => {
    const { ss, post } = env(NEW)
    const ticks = ss.getSheetByName('Ticks')! as any
    const before = ticks.rows().map((r: unknown[]) => r.slice(0, 10).map(norm))
    ticks.maxCols = 10
    expect(post({ action: 'pull' }).ticks.length).toBeGreaterThan(0)
    expect(ticks.getMaxColumns()).toBe(14)
    expect(ticks.rows().map((r: unknown[]) => r.slice(0, 10).map(norm))).toEqual(before)
    const r = post({ action: 'push', ticks: [tick('KGA_Eng_CW', '2026-10-21', 2, false, '1970-01-01T00:00:00.000Z', { sub: false, subOff: false, skip: true, markedAt: '', back: false, extraAt: '2026-10-23T04:00:00.000Z' })] })
    expect(r.applied).toBe(1)
    expect(rowOf(ss, 'KGA_Eng_CW|2026-10-21|2').slice(10, 14)).toEqual([true, '', false, '2026-10-23T04:00:00.000Z'])
  })
})
