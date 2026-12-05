// v0.48.2 (t237u): a fresh browser (empty storage) already has the built-in Stable URL + token; an override wins; clearing goes back.
// Fake token only — never the real one.
import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { BAKED } = vi.hoisted(() => ({ BAKED: { token: 'fake-baked-token', sheetUrl: 'https://docs.google.com/spreadsheets/d/FAKE_SHEET/edit' } }))
vi.mock('../config/baked', async (orig) => {
  const m = await orig<typeof import('../config/baked')>()
  return { ...m, BAKED, withBaked: (s: Parameters<typeof m.withBaked>[0], c: Parameters<typeof m.withBaked>[1], b = BAKED) => m.withBaked(s, c, b) }
})

import { getSettings, getStoredSettings, putSettings } from './api'
import { resetDbForTests } from './db'
import { DEFAULT_SYNC_URL } from '../sync/defaultBridge'

beforeEach(async () => { await resetDbForTests() })

describe('baked connection on a fresh device (F-CF-01 / v0.48.2)', () => {
  it('empty storage: getSettings already has the built-in URL and token (Stable)', async () => {
    const s = await getSettings()
    expect(s.syncUrl).toBe(DEFAULT_SYNC_URL)
    expect(s.bridgeToken).toBe('fake-baked-token')
    expect((await getStoredSettings()).bridgeToken).toBeFalsy() // not written back
  })
  it('a Settings entry overrides; clearing it falls back to the built-in values', async () => {
    await putSettings({ syncUrl: 'https://script.google.com/macros/s/FAKE_OWN/exec', bridgeToken: 'fake-own' })
    expect(await getSettings()).toMatchObject({ syncUrl: 'https://script.google.com/macros/s/FAKE_OWN/exec', bridgeToken: 'fake-own' })
    await putSettings({ syncUrl: '', bridgeToken: '' })
    expect(await getSettings()).toMatchObject({ syncUrl: DEFAULT_SYNC_URL, bridgeToken: 'fake-baked-token' })
  })
})
