import { describe, expect, it } from 'vitest'
import { withBaked, BAKED } from './baked'

// v0.48.0 (t216u) F-CF-01 — fake values only
const B = { token: 'fake-baked-token', sheetUrl: 'https://docs.google.com/spreadsheets/d/FAKE_SHEET/edit' }
const s = (o: { sheetUrl?: string; bridgeToken?: string } = {}) => ({ id: 'app' as const, sheetUrl: '', ...o })

describe('baked LIVE defaults', () => {
  it('empty Settings → baked token and sheet link (Stable)', () => {
    expect(withBaked(s(), 'stable', B)).toMatchObject({ bridgeToken: B.token, sheetUrl: B.sheetUrl })
  })
  it('a Settings entry overrides; clearing it (blank) falls back', () => {
    expect(withBaked(s({ bridgeToken: 'fake-own', sheetUrl: 'https://x/own' }), 'stable', B)).toMatchObject({ bridgeToken: 'fake-own', sheetUrl: 'https://x/own' })
    expect(withBaked(s({ bridgeToken: '  ', sheetUrl: ' ' }), 'stable', B)).toMatchObject({ bridgeToken: B.token, sheetUrl: B.sheetUrl })
  })
  it('Beta never gets the LIVE defaults', () => {
    expect(withBaked(s(), 'beta', B)).toEqual(s())
  })
  it('nothing baked → unchanged (no token key added)', () => {
    expect(withBaked(s(), 'stable', { token: '', sheetUrl: '' })).toEqual(s())
  })
  it('test builds bake nothing', () => {
    expect(BAKED).toEqual({ token: '', sheetUrl: '' })
  })
})
