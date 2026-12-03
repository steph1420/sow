/**
 * v0.48.0-beta.1 (t213u) F-LT-01 / F-LT-02 / F-SK-01 — merge the tick extras on a pull.
 * The sheet's extras win only when it has them (bridge ≥ 0.48, Ticks N extraAt) and they are at least as new as this
 * device's; otherwise this device keeps its own (until the 0.48 bridge is deployed they live only here).
 * Extras that no longer fit the tick are dropped: markedAt/backDated need a Set tick, skipped needs it unticked.
 */
import type { Mark } from '../data/types'

type Extras = Pick<Mark, 'markedAt' | 'backDated' | 'skipped' | 'extraAt'>

export function mergeTickExtras(cur: Extras | undefined | null, sheet: Extras & { set: boolean }): Extras {
  const sheetWins = !!sheet.extraAt && (!cur?.extraAt || sheet.extraAt >= cur.extraAt)
  const src = sheetWins ? sheet : cur ?? {}
  const out: Extras = {}
  if (src.extraAt) out.extraAt = src.extraAt
  if (sheet.set) {
    if (src.markedAt) out.markedAt = src.markedAt
    if (src.backDated) out.backDated = true
  } else if (src.skipped) out.skipped = true
  return out
}
