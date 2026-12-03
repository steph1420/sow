/**
 * v0.48.0-beta.1 (t209u/t213u) F-LT-01 — late / on-time rules. Pure, no I/O.
 * Ported from Driftline src/data/late.ts (v0.7d, Steve t70u/t72u/t79u): late = marked at or after midnight IST at the
 * END of the session's scheduled day. A tick with no known marked time is never guessed late.
 */
import { LATE } from '../config'

/** Epoch ms of midnight IST at the end of the scheduled day (the moment a copy becomes late). */
export function dueEndMs(dateIso: string): number {
  const [y, m, d] = dateIso.split('-').map(Number) as [number, number, number]
  return Date.UTC(y, m - 1, d + 1) - LATE.istOffsetMs
}

/** true = late, false = on time, null = no known marked time (never guess late). */
export function isLate(markedAtIso: string | null | undefined, dateIso: string, backDated = false): boolean | null {
  if (backDated) return false
  if (!markedAtIso) return null
  const t = Date.parse(markedAtIso)
  if (Number.isNaN(t)) return null
  return t >= dueEndMs(dateIso)
}

/** The scheduled day is over (IST): Skip and hold-to-mark-on-time apply only then. */
export const isPastDue = (dateIso: string, nowMs: number): boolean => nowMs >= dueEndMs(dateIso)
