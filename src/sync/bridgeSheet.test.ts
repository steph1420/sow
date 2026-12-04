// v0.48.1 (t236u) F-CF-02 — the bridge is the single source of truth for the sheet. Fake ids / tokens only.
import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getSettings, putSettings } from '../data/api'
import { resetDbForTests } from '../data/db'
import { seedIfEmpty } from '../data/seed'
import { discoverAndStore, probeSheet, syncViaBridge } from './engine'
import { checkConnection } from './connectionCheck'
import { learnBridgeSheet, sheetLink } from './bridgeSheet'
import { bridgeSheetPatch, knownBridgeSheetId } from './bridgeSheetId'

const URL_A = 'https://script.google.com/macros/s/FAKE_A/exec'
const URL_B = 'https://script.google.com/macros/s/FAKE_B/exec'
const STATE = { ok: true, schema: 1, subjects: [], roster: [], sessions: [], ticks: [], version: '0.46.2' }
const calls: string[] = []
function bridge(sheetId: string | undefined, version = '0.46.2') {
  vi.stubGlobal('fetch', async (_u: string, init: { body: string }) => {
    const b = JSON.parse(init.body); calls.push(b.action)
    return new Response(JSON.stringify(b.action === 'ping' ? { ok: true, schema: 1, version, ...(sheetId ? { sheetId } : {}) } : { ...STATE, version }), { status: 200 })
  })
}
beforeEach(async () => {
  calls.length = 0
  await resetDbForTests(); await seedIfEmpty()
  await putSettings({ syncUrl: URL_A, bridgeToken: 'fake-token', sheetUrl: 'https://docs.google.com/spreadsheets/d/fake-typed-old/edit' })
})
afterEach(() => vi.unstubAllGlobals())

describe('bridge sheet is the truth', () => {
  it('Check connection stores the bridge\'s sheet + version; the app sheet link is derived from it (a typed Sheet URL is ignored)', async () => {
    bridge('fake-bridge-sheet')
    const c = await checkConnection(URL_A, 'fake-token', '', { syncUrl: URL_A, channel: 'stable' })
    expect(c.link).toBe(sheetLink('fake-bridge-sheet'))
    const s = await getSettings()
    expect(s.bridgeSheet).toMatchObject({ id: 'fake-bridge-sheet', url: URL_A })
    expect(s.bridgeVersion).toBe('0.46.2')
    expect(s.sheetUrl).toBe(sheetLink('fake-bridge-sheet'))
  })
  it('a different bridge address forgets the old sheet until asked again; no token → typed Sheet URL stays', async () => {
    bridge('fake-bridge-sheet'); await learnBridgeSheet(true)
    await putSettings({ syncUrl: URL_B })
    expect(knownBridgeSheetId(await getSettings())).toBeNull()
    expect((await getSettings()).sheetUrl).toContain('fake-typed-old')
    await putSettings({ syncUrl: URL_A, bridgeToken: '' })
    expect((await getSettings()).sheetUrl).toContain('fake-typed-old')
  })
  it('every successful sync keeps it current (ping), but not more often than the recheck interval', async () => {
    bridge('fake-s1')
    expect((await syncViaBridge(await getSettings())).ok).toBe(true)
    expect(calls).toEqual(['pull', 'ping'])
    expect((await getSettings()).sheetUrl).toBe(sheetLink('fake-s1'))
    await syncViaBridge(await getSettings())
    expect(calls.filter((c) => c === 'ping')).toHaveLength(1) // within the interval: no second ping
    expect(calls).toHaveLength(3)
    bridge('fake-s2'); await learnBridgeSheet(true)
    expect((await getSettings()).sheetUrl).toBe(sheetLink('fake-s2'))
  })
  it('a failing ping never fails the sync', async () => {
    vi.stubGlobal('fetch', async (_u: string, init: { body: string }) => { const a = JSON.parse(init.body).action; return a === 'ping' ? new Response('nope', { status: 500 }) : new Response(JSON.stringify(STATE), { status: 200 }) })
    expect((await syncViaBridge(await getSettings())).ok).toBe(true)
  })
  it('an old bridge without sheetId in its ping leaves the stored sheet alone', async () => {
    bridge(undefined); await learnBridgeSheet(true)
    expect((await getSettings()).bridgeSheet).toBeUndefined()
  })
  it('bridge set → no gviz tab discovery, no gviz error; tabs stay as the bridge gave them', async () => {
    const f = vi.fn(async () => { throw new Error('gviz must not be called') }); vi.stubGlobal('fetch', f)
    await putSettings({ discoveredTabs: [{ name: 'KGA Eng CW', classKey: 'KGA_Eng_CW', subject: 'Eng' }] as never })
    const r = await discoverAndStore()
    expect(r.error).toBeUndefined(); expect(r.tabs).toHaveLength(1); expect(f).not.toHaveBeenCalled()
  })
  it('Test sheet with a bridge asks the bridge, not gviz', async () => {
    bridge('fake-s1')
    const r = await probeSheet()
    expect(r.message).not.toMatch(/Opened workbook/)
    expect(calls).toContain('pull')
  })
  it('without a bridge the old gviz path and the typed Sheet URL still work', async () => {
    await putSettings({ bridgeToken: '' })
    vi.stubGlobal('fetch', async () => new Response('', { status: 500 }))
    const r = await discoverAndStore()
    expect(r.error || r.tabs.length === 0).toBeTruthy() // gviz tried (and failed here); not skipped
  })
  it('the stale "found no readable teaching tabs" error is cleared once the bridge answers', () => {
    expect(bridgeSheetPatch({ lastSyncError: 'Opened workbook but found no readable teaching tabs.' }, URL_A, 'x', '0.46.2', 'now')).toHaveProperty('lastSyncError', undefined)
    expect(bridgeSheetPatch({ lastSyncError: 'Bridge unreachable: x' }, URL_A, 'x', '0.46.2', 'now')).not.toHaveProperty('lastSyncError')
  })
})
