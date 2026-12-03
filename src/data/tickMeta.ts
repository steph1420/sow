/**
 * v0.48.0-beta.1 (t213u) — per-tick extras, pure.
 * F-LT-01 markedAt: when the Set tick was last turned on. F-LT-02 backDated: counts on time whenever it was marked.
 * F-SK-01 skipped: this child is excused for this date (only while unticked).
 */
export type TickMeta = { markedAt?: string; backDated?: boolean; skipped?: boolean }
export type TickCell = { set: boolean; submitted: boolean; subOff?: boolean } & TickMeta

/** Change one cell: `next` is the new Set/Submitted state; `backDate` marks it on time; `skip` sets/clears Skip. */
export function applyTickChange(
  prev: TickCell,
  next: { set: boolean; submitted: boolean; subOff?: boolean },
  o: { now: string; backDate?: boolean; skip?: boolean },
): TickCell {
  const out: TickCell = { set: next.set, submitted: next.submitted, subOff: !!next.subOff }
  if (next.set) {
    // a tick that stays on keeps its time (a sheet tick may have none: never invent one)
    const markedAt = prev.set ? prev.markedAt : o.now
    const backDated = o.backDate ? true : prev.set ? prev.backDated : false
    if (markedAt !== undefined) out.markedAt = markedAt
    if (backDated !== undefined) out.backDated = backDated
  } else if (!next.submitted) {
    // any tick (Set or Submitted) un-skips the child
    const skip = o.skip ?? prev.skipped
    if (skip) out.skipped = true
  }
  return out
}

/** A ticked cell is never skipped (ticking un-skips it). */
export const isSkipped = (m: { set?: boolean; submitted?: boolean; skipped?: boolean } | null | undefined): boolean => !!m && !m.set && !!m.skipped

/** True when the extras match (Set/Submitted ignored). */
export const sameMeta = (a: TickMeta & object, b: TickMeta & object): boolean =>
  (a.markedAt ?? '') === (b.markedAt ?? '') && !!a.backDated === !!b.backDated && !!a.skipped === !!b.skipped

/** Copy only the extras that are present (keeps stored rows small). */
export function metaOf(m: TickMeta): TickMeta {
  const o: TickMeta = {}
  if (m.markedAt) o.markedAt = m.markedAt
  if (m.backDated) o.backDated = true
  if (m.skipped) o.skipped = true
  return o
}
