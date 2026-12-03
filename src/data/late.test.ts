import { describe, expect, it } from 'vitest'
import { dueEndMs, isLate, isPastDue } from './late'

// v0.48.0-beta.1 (t209u/t213u) F-LT-01: late = marked at or after midnight IST at the END of the session's day.
describe('late rules (F-LT-01)', () => {
  it('due end is midnight IST after the scheduled day (18:30 UTC same day)', () => {
    expect(new Date(dueEndMs('2026-11-30')).toISOString()).toBe('2026-11-30T18:30:00.000Z')
  })
  it('a tick marked on the day is on time; after midnight IST it is late', () => {
    expect(isLate('2026-11-30T18:29:59.000Z', '2026-11-30')).toBe(false)
    expect(isLate('2026-11-30T18:30:00.000Z', '2026-11-30')).toBe(true)
  })
  it('no marked time is never guessed late', () => {
    expect(isLate(undefined, '2026-11-01')).toBeNull()
    expect(isLate('', '2026-11-01')).toBeNull()
    expect(isLate('not a date', '2026-11-01')).toBeNull()
  })
  it('a back-dated tick is always on time', () => {
    expect(isLate('2026-12-03T10:00:00.000Z', '2026-11-30', true)).toBe(false)
  })
  it('past due only once the day is over in IST', () => {
    const due = dueEndMs('2026-12-03')
    expect(isPastDue('2026-12-03', due - 1)).toBe(false)
    expect(isPastDue('2026-12-03', due)).toBe(true)
  })
})
