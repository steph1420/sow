import { beforeEach, describe, expect, it } from 'vitest'
import { loadPrefs, PREFS_DEFAULTS } from './appPrefs'

// v0.48.0-beta.1 (t213u) F-LT-02: Settings › Hold to mark on time
const store = new Map<string, string>()
beforeEach(() => {
  store.clear()
  ;(globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k),
  }
})
describe('hold-to-mark-on-time pref', () => {
  it('defaults to Medium (300 ms)', () => {
    expect(PREFS_DEFAULTS['gestures.backDateHoldMs']).toBe(300)
    expect(loadPrefs()['gestures.backDateHoldMs']).toBe(300)
  })
  it('keeps Long; an unknown stored value falls back to Medium', () => {
    const put = (v: unknown) => { for (const k of ['sow-app.prefs.v1', 'sow-app.prefs.v1.beta']) store.set(k, JSON.stringify({ 'gestures.backDateHoldMs': v })) }
    put(480)
    expect(loadPrefs()['gestures.backDateHoldMs']).toBe(480)
    put(999)
    expect(loadPrefs()['gestures.backDateHoldMs']).toBe(300)
  })
})
