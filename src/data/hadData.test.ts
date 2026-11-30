import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Node test env: a minimal in-memory localStorage (survives the IndexedDB wipe, like a real browser can).
const mem = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, String(v)),
  removeItem: (k: string) => void mem.delete(k), clear: () => mem.clear(), key: (i: number) => [...mem.keys()][i] ?? null,
  get length() { return mem.size },
})
import { getSettings, listRosterMeta, putSettings } from './api'
import { getDb, resetDbForTests } from './db'
import { seedIfEmpty } from './seed'
import { hadData, hadDataKey } from './hadData'
import { buildPushPayload, bridgeAtLeast, subMigrations } from '../sync/bridge'
import { sessionOps } from '../sync/topicEdits'
import { canSyncNow, typedPush } from '../sync/syncGate'

/** Simulates the browser clearing IndexedDB while localStorage survives (Steve t185u). */
async function wipeIdbOnly() { await resetDbForTests() }

beforeEach(async () => { await resetDbForTests(); localStorage.clear() })

describe('v0.47.2 data-loss guard (t185u/t190u)', () => {
  it('fresh device: demo seed, no warning, no marker', async () => {
    const r = await seedIfEmpty()
    expect(r).toEqual({ seeded: true, lost: false })
    expect(hadData()).toBe(false)
  })
  it('pairing (token saved) sets the marker', async () => {
    await seedIfEmpty()
    await putSettings({ bridgeToken: 'fake-token-for-test' })
    expect(hadData()).toBe(true)
  })
  it('a successful sync (lastSyncAt) sets the marker', async () => {
    await seedIfEmpty()
    await putSettings({ lastSyncAt: new Date().toISOString() })
    expect(hadData()).toBe(true)
  })
  it('an already-paired device gets the marker on the first run of the fixed build', async () => {
    await seedIfEmpty()
    const db = await getDb()
    await db.put('settings', { ...(await db.get('settings', 'app'))!, bridgeToken: 'fake-token-for-test' }) // written by an old build
    localStorage.removeItem(hadDataKey())
    const r = await seedIfEmpty()
    expect(r.lost).toBe(false)
    expect(hadData()).toBe(true)
  })
  it('IndexedDB wiped but marker kept → lost: true (warning, not silent demo)', async () => {
    await seedIfEmpty()
    await putSettings({ bridgeToken: 'fake-token-for-test', lastSyncAt: new Date().toISOString() })
    await wipeIdbOnly()
    const r = await seedIfEmpty()
    expect(r).toEqual({ seeded: true, lost: true })
  })
  it('after a wipe the demo seed queues nothing to push on the first bridge sync', async () => {
    localStorage.setItem(hadDataKey(), 'x')
    await seedIfEmpty()
    const all = await (await getDb()).getAll('marks')
    const s = await getSettings()
    expect(all.length).toBeGreaterThan(0)
    const p = buildPushPayload(all, await listRosterMeta(), s.bridgeSyncAt)
    expect(p.ticks).toHaveLength(0)
    expect(p.roster).toHaveLength(0)
    expect(sessionOps(s.topicEdits ?? {})).toHaveLength(0)
    expect(s.structOps ?? []).toHaveLength(0)
    expect(bridgeAtLeast(s.bridgeVersion, '0.46') ? subMigrations(all) : []).toHaveLength(0)
  })
})

describe('v0.47.2 typed token enables Sync now (t189u)', () => {
  it('typed bridge URL + token count as a push connection', () => {
    expect(typedPush('https://script.google.com/macros/s/FAKE/exec', 'tok')).toBe(true)
    expect(typedPush('https://script.google.com/macros/s/FAKE/exec', ' ')).toBe(false)
    expect(typedPush('', 'tok')).toBe(false)
    expect(canSyncNow({ busy: false, online: true, selected: 0, connectedPush: typedPush('https://script.google.com/macros/s/FAKE/exec', 'tok') })).toBe(true)
  })
})
