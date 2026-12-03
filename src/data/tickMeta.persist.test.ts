import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { getSettings, listMarks, putSettings } from './api'
import { resetDbForTests } from './db'
import { loadWorkspaceFromIdb, persistClassMarks } from './persistWorkspace'
import { buildPushPayload } from '../sync/bridge'

beforeEach(async () => { await resetDbForTests() })
const roster = [1, 2].map((roll) => ({ roll, name: `Demo ${roll}`, left: false }))
const D = '2026-11-30'
const AT = '2026-12-03T08:00:00.000Z'

// v0.48.0-beta.1 (t213u) F-LT-01 / F-SK-01: the extras are stored on this device and survive a reload.
describe('tick extras on this device', () => {
  it('markedAt / backDated / skipped are stored and reloaded', async () => {
    await persistClassMarks('KGA_Eng_CW', { [`1|${D}`]: { set: true, submitted: false, markedAt: AT, backDated: true }, [`2|${D}`]: { set: false, submitted: false, skipped: true } }, roster, [])
    const map = (await loadWorkspaceFromIdb()).marksByClass.KGA_Eng_CW
    expect(map[`1|${D}`]).toMatchObject({ set: true, markedAt: AT, backDated: true })
    expect(map[`2|${D}`]).toMatchObject({ set: false, skipped: true })
  })
  it('a Skip-only change never reaches a 0.46 bridge push (no new FALSE row on the sheet)', async () => {
    await putSettings({ bridgeSyncAt: '2026-12-01T00:00:00.000Z' })
    await persistClassMarks('KGA_Eng_CW', { [`2|${D}`]: { set: false, submitted: false, skipped: true } }, roster, [])
    const marks = await listMarks('KGA_Eng_CW')
    const since = (await getSettings()).bridgeSyncAt
    expect(buildPushPayload(marks, [], since).ticks).toEqual([])
    const p = buildPushPayload(marks, [], since, { extras: true })
    expect(p.ticks).toHaveLength(1)
    expect(p.ticks[0]).toMatchObject({ roll: 2, set: false, skip: true })
    expect(typeof p.ticks[0]!.extraAt).toBe('string')
  })
  it('a 0.46 push carries exactly the old fields (no extras)', async () => {
    await putSettings({ bridgeSyncAt: '2026-12-01T00:00:00.000Z' })
    await persistClassMarks('KGA_Eng_CW', { [`1|${D}`]: { set: true, submitted: false, markedAt: AT, backDated: true } }, roster, [])
    const t = buildPushPayload(await listMarks('KGA_Eng_CW'), [], '2026-12-01T00:00:00.000Z').ticks[0]!
    expect(Object.keys(t).sort()).toEqual(['date', 'roll', 'set', 'sub', 'subOff', 'subjectKey', 'topic', 'updatedAt'])
  })
  it('extras-only change keeps the tick stamp (updatedAt) as it was', async () => {
    await persistClassMarks('KGA_Eng_CW', { [`1|${D}`]: { set: true, submitted: false, markedAt: AT } }, roster, [])
    const before = (await listMarks('KGA_Eng_CW'))[0]!.updatedAt
    await new Promise((r) => setTimeout(r, 5))
    await persistClassMarks('KGA_Eng_CW', { [`1|${D}`]: { set: true, submitted: false, markedAt: AT, backDated: true } }, roster, [])
    const after = (await listMarks('KGA_Eng_CW'))[0]!
    expect(after.updatedAt).toBe(before)
    expect(after.backDated).toBe(true)
    expect(after.extraAt! > before).toBe(true)
  })
})
