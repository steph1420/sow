import { uniqueCols } from '../pickDate'
import { DATE_COLS_KEY, readDateCols } from '../../dates/sessionEdit'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { prettyClassLabel, type ClassKey } from '../../data/types'
import { useWorkspace } from '../../demo/WorkspaceContext'
import { dateSlotFromIso } from '../../demo/workspaceData'
import {
  canRedo,
  canUndo,
  popRedo,
  popUndo,
  pushUndo,
  type UndoEntry,
  type MarkSnap,
} from '../../lib/undoStack'
import type { ColPills, DateSlot, MarkMode, MarksMap, StudentRow } from '../types'
import { markKey } from '../types'
import { usePrefs } from '../../prefs/PrefsContext'
import { TIMINGS } from '../../config'
import { cancelGrace, startGrace, type GraceMap } from '../pendingGrace'
import { fieldValue, isDerivedTap, paintField, submittedSource, toggleField } from '../../data/submitted'
import { isSkipped, metaOf } from '../../data/tickMeta'
import { isLate, isPastDue } from '../../data/late'
import { planCommit, type Change, type CommitOpts, type SkipCell } from '../../data/commitPlan'

function getMark(marks: MarksMap, roll: number, date: string) {
  return marks[markKey(roll, date)] ?? { set: false, submitted: false }
}

function fieldOf(m: { set: boolean; submitted: boolean; subOff?: boolean }, mode: MarkMode): boolean {
  return fieldValue(m, mode) // v0.46.0: Submitted shows manual OR Set
}
/** v0.48.0-beta.1 F-SK-01: a skipped child counts as done for that date (not pending). */
const doneOf = (m: ReturnType<typeof getMark>, mode: MarkMode) => fieldOf(m, mode) || isSkipped(m)

function classLabelOf(key: ClassKey): string {
  return prettyClassLabel(key)
}

export function useChecklistModel() {
  const { activeClassKey, marksByClass, setMarksForClass, rosterFor, datesFor, pastView, sessionDatesFor } = useWorkspace()
  const classKey = activeClassKey
  const classLabel = classLabelOf(classKey)
  const current: [DateSlot, DateSlot] = useMemo(() => datesFor(classKey), [datesFor, classKey])
  // v0.44.0: a past date shows alone; the saved pair/pills are not touched, so Back restores them exactly.
  const past = pastView && pastView.k === classKey ? dateSlotFromIso(pastView.date, sessionDatesFor(classKey).get(pastView.date) ?? '') : null
  const dates: [DateSlot, DateSlot] = useMemo(() => (past ? [past, past] : current), [past?.date, past?.topic, current]) // eslint-disable-line react-hooks/exhaustive-deps
  const roster: StudentRow[] = rosterFor(classKey)
  const marks = marksByClass[classKey]

  const setMarks = useCallback(
    (next: MarksMap | ((prev: MarksMap) => MarksMap)) => {
      setMarksForClass(classKey, next)
    },
    [classKey, setMarksForClass],
  )

  const [mode, setMode] = useState<MarkMode>('set')
  // v0.43.0 (Q-V43 #7): 1|2 date view is remembered on this device only. v0.44.0: a new device starts with 1 date.
  const [pills, setPills] = useState<ColPills>(() => { try { return readDateCols(localStorage.getItem(DATE_COLS_KEY), false) === 1 ? [false, true] : [true, true] } catch { return [true, true] } })
  useEffect(() => { try { localStorage.setItem(DATE_COLS_KEY, pills[0] && pills[1] ? '2' : '1') } catch { /* private mode */ } }, [pills])
  const [pendingOnly, setPendingOnly] = useState(false)
  const leftRef = useRef<Set<number>>(new Set())
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [undoTick, setUndoTick] = useState(0)

  const showTwoCol = !past && pills[0] && pills[1]
  const activeDateIndex: 0 | 1 = past ? 0 : pills[0] ? 0 : 1
  const visibleDates: DateSlot[] = showTwoCol
    ? uniqueCols([dates[0], dates[1]])
    : [dates[activeDateIndex]]

  const togglePill = useCallback((i: 0 | 1) => {
    setPills((prev) => {
      const next: ColPills = [...prev] as ColPills
      next[i] = !next[i]
      if (!next[0] && !next[1]) next[i === 0 ? 1 : 0] = true
      return next
    })
  }, [])

  const applySnaps = useCallback(
    (snaps: MarkSnap[]) => {
      setMarks((prev) => {
        const next = { ...prev }
        for (const s of snaps) {
          next[markKey(s.roll, s.date)] = { set: s.set, submitted: s.submitted, subOff: !!s.subOff, ...metaOf(s) }
        }
        return next
      })
    },
    [setMarks],
  )

  // F-SK-02: every date this class has (sheet sessions + the two on screen)
  const classDates = useMemo(() => [...sessionDatesFor(classKey).keys(), ...dates.map((d) => d.date)], [sessionDatesFor, classKey, dates])
  const commitMarks = useCallback(
    (changes: Change[], opts: CommitOpts = {}): SkipCell[] => {
      if (!changes.length) return []
      const { before, after, autoSkipped } = planCommit((roll, date) => getMark(marks, roll, date), changes, opts, classDates, Date.now())
      setMarks((prev) => {
        const next = { ...prev }
        for (const a of after) {
          const { roll, date, ...cell } = a
          next[markKey(roll, date)] = cell
        }
        return next
      })
      pushUndo(classKey, { undo: before, redo: after })
      setUndoTick((t) => t + 1)
      return autoSkipped
    },
    [classKey, marks, setMarks, classDates],
  )

  const toggleCell = useCallback(
    (roll: number, date: string, opts: { backDate?: boolean } = {}) => {
      const cur = getMark(marks, roll, date)
      const next = toggleField(cur, mode)
      const skipped = commitMarks([{ roll, date, ...next }], { ...opts, autoSkip: true }).map((c) => c.date)
      // t16u: caller shows the warning toast with Undo · F-SK-02: dates auto-skipped by this tick
      return { derived: isDerivedTap(cur, mode), skipped }
    },
    [marks, mode, commitMarks],
  )

  /** v0.48.0-beta.1 F-CH-01: child sheet tick — sets Set (any mode); a past date's tick counts on time (back-date). */
  const setSetCell = useCallback(
    (roll: number, date: string, value: boolean): string[] => {
      const cur = getMark(marks, roll, date)
      return commitMarks([{ roll, date, ...paintField(cur, 'set', value) }], { backDate: value && isPastDue(date, Date.now()), autoSkip: value }).map((c) => c.date)
    },
    [marks, commitMarks],
  )

  /** v0.48.0-beta.1 F-LT-02: hold on a past date's tick box → Set ticked and counted on time. null = nothing to do; else the dates auto-skipped (F-SK-02). */
  const backDateCell = useCallback(
    (roll: number, date: string): string[] | null => {
      const cur = getMark(marks, roll, date)
      if (cur.set && cur.backDated) return null
      return commitMarks([{ roll, date, set: true, submitted: cur.submitted, subOff: !!cur.subOff }], { backDate: true, autoSkip: true }).map((c) => c.date)
    },
    [marks, commitMarks],
  )

  /** v0.48.0-beta.1 F-SK-01: Skip / un-skip this child for this date (unticked rows only). Returns the new state, or null. */
  const toggleSkip = useCallback(
    (roll: number, date: string): boolean | null => {
      const cur = getMark(marks, roll, date)
      if (cur.set || cur.submitted) return null
      const skip = !cur.skipped
      commitMarks([{ roll, date, set: false, submitted: false, subOff: false }], { skip })
      return skip
    },
    [marks, commitMarks],
  )

  /** F-LT-01: amber notch — a Set tick marked after its day ended (IST), not back-dated. Unknown time → never late. */
  const isLateCell = useCallback((roll: number, date: string) => {
    const m = getMark(marks, roll, date)
    return m.set && isLate(m.markedAt, date, !!m.backDated) === true
  }, [marks])
  const isSkippedCell = useCallback((roll: number, date: string) => isSkipped(getMark(marks, roll, date)), [marks])
  const pastDue = useCallback((date: string) => isPastDue(date, Date.now()), [])

  /** t16u Undo: put the auto (derived) Submitted back — clears the off override, Set untouched. */
  // The toast's Undo runs after later renders: read the newest marks/commit through refs, not the tap-time closure.
  const latest = useRef({ marks, commitMarks })
  latest.current = { marks, commitMarks }
  const restoreDerived = useCallback((roll: number, date: string) => {
    const { marks: mk, commitMarks: commit } = latest.current
    const cur = getMark(mk, roll, date)
    if (cur.set && cur.subOff) commit([{ roll, date, set: cur.set, submitted: cur.submitted, subOff: false }])
  }, [])
  /** F-SK-02: the toast's Undo — remove the auto-skips only (the tick stays). One undo step; skips already removed are left alone. */
  const unskipCells = useCallback((cells: SkipCell[]) => {
    const { marks: mk, commitMarks: commit } = latest.current
    // skips already removed, or dates ticked since, are left alone
    const still = cells.filter((c) => { const m = getMark(mk, c.roll, c.date); return isSkipped(m) && !m.set && !m.submitted })
    if (!still.length) return
    // one commit for all cells = one undo step
    commit(still.map(({ roll, date }) => ({ roll, date, set: false, submitted: false, subOff: false })), { skip: false })
  }, [])
  const unskipDates = useCallback((roll: number, dts: string[]) => unskipCells(dts.map((date) => ({ roll, date }))), [unskipCells])
  /** v0.46.0-beta.3 (t16u Q1 option A): derived (auto) Submitted is drawn faded. */
  const isDerived = useCallback(
    (roll: number, date: string) => mode === 'submitted' && submittedSource(getMark(marks, roll, date)) === 'derived',
    [marks, mode],
  )

  // v0.48.0 (t216u) F-SK-02: bulk ticks (swipe, select, Tick all) auto-skip too — Set mode only; returns every skipped cell.
  const setCellsValue = useCallback(
    (targets: { roll: number; date: string }[], value: boolean): SkipCell[] => {
      const changes = targets.map(({ roll, date }) => {
        const cur = getMark(marks, roll, date)
        return { roll, date, ...paintField(cur, mode, value) }
      })
      return commitMarks(changes, { autoSkip: value && mode === 'set' })
    },
    [marks, mode, commitMarks],
  )

  const paintCells = useCallback(
    (rolls: number[], date: string, value: boolean): SkipCell[] =>
      setCellsValue(
        rolls.map((roll) => ({ roll, date })),
        value,
      ),
    [setCellsValue],
  )

  const copyField = useCallback(
    (fromDate: string, toDate: string): SkipCell[] => {
      const active = roster.filter((r) => !r.left)
      const changes = active.map((r) => {
        const src = getMark(marks, r.roll, fromDate)
        const dst = getMark(marks, r.roll, toDate)
        return {
          roll: r.roll,
          date: toDate,
          ...(mode === 'set'
            ? paintField(dst, 'set', src.set)
            : { set: dst.set, submitted: src.submitted, subOff: dst.set ? !!src.subOff : false }),
        }
      })
      return commitMarks(changes, { autoSkip: mode === 'set' })
    },
    [roster, marks, mode, commitMarks],
  )

  /** v0.41.0: return the entry so the page can name it in a toast (t101u). */
  const undo = useCallback((): UndoEntry | null => {
    const e = popUndo(classKey)
    if (!e) return null
    applySnaps(e.undo)
    e.session?.run('undo')
    setUndoTick((t) => t + 1)
    return e
  }, [classKey, applySnaps])

  const redo = useCallback((): UndoEntry | null => {
    const e = popRedo(classKey)
    if (!e) return null
    applySnaps(e.redo)
    e.session?.run('redo')
    setUndoTick((t) => t + 1)
    return e
  }, [classKey, applySnaps])

  // v0.47.0 (t116u/t118u): Pending only — a just-ticked row lingers for the grace, then collapses.
  const { prefs } = usePrefs()
  const graceMs = prefs['pending.graceMs']
  const [grace, setGrace] = useState<GraceMap>(() => new Map())
  const [leaving, setLeaving] = useState<ReadonlySet<number>>(() => new Set())
  const [graceHeld, setGraceHeld] = useState(false)
  const shownRef = useRef<{ key: string; rolls: Set<number> }>({ key: '', rolls: new Set() })
  const viewKey = `${classKey}|${mode}|${pendingOnly}|${visibleDates.map((d) => d.date).join(',')}`

  const filteredRoster = useMemo(() => {
    const q = query.trim().toLowerCase()
    const prev = shownRef.current.key === viewKey ? shownRef.current.rolls : null
    const out = roster.filter((r) => {
      if (r.left) return false
      if (q) {
        const hit = r.name.toLowerCase().includes(q) || String(r.roll).includes(q)
        if (!hit) return false
      }
      if (pendingOnly) {
        const allDone = visibleDates.every((d) => doneOf(getMark(marks, r.roll, d.date), mode))
        if (allDone && !(graceMs > 0 && prev?.has(r.roll) && !leftRef.current.has(r.roll))) return false
      }
      return true
    })
    for (const r of out) leftRef.current.delete(r.roll)
    shownRef.current = { key: viewKey, rolls: new Set(out.map((r) => r.roll)) }
    return out
  }, [roster, query, pendingOnly, visibleDates, marks, mode, viewKey, grace, leaving, graceMs]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Rows shown in Pending only whose marks are all done (= lingering). */
  const doneShown = useMemo(() => (pendingOnly ? filteredRoster.filter((r) => visibleDates.every((d) => doneOf(getMark(marks, r.roll, d.date), mode))).map((r) => r.roll) : []), [filteredRoster, pendingOnly, visibleDates, marks, mode])
  // Start grace for newly done rows; cancel grace when a row is unticked again.
  useEffect(() => {
    const done = new Set(doneShown)
    setGrace((g) => {
      let n = g
      for (const r of g.keys()) if (!done.has(r)) n = cancelGrace(n, r)
      const now = Date.now()
      for (const r of done) if (!n.has(r) && !leaving.has(r)) n = startGrace(n, r, now, graceMs)
      return n
    })
    setLeaving((l) => { const n = new Set([...l].filter((r) => done.has(r))); return n.size === l.size ? l : n })
  }, [doneShown, graceMs]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { leftRef.current = new Set(); setGrace(new Map()); setLeaving(new Set()) }, [viewKey])
  // Expire: grace over → fade/collapse (leaving) → gone. Paused while a finger is down.
  useEffect(() => {
    if (graceHeld || grace.size === 0) return
    const now = Date.now()
    const next = Math.min(...[...grace.values()].map((v) => v.end))
    const id = window.setTimeout(() => {
      const t = Date.now()
      const exp = [...grace].filter(([, v]) => t >= v.end).map(([r]) => r)
      if (!exp.length) return
      setGrace((g) => { const n = new Map(g); for (const r of exp) n.delete(r); return n })
      setLeaving((l) => new Set([...l, ...exp]))
      window.setTimeout(() => { for (const r of exp) leftRef.current.add(r); setLeaving((l) => new Set([...l])) }, TIMINGS.pendingCollapseMs)
    }, Math.max(0, next - now))
    return () => window.clearTimeout(id)
  }, [grace, graceHeld])

  const counts = useMemo(() => {
    const active = roster.filter((r) => !r.left)
    const d0 = dates[0].date
    const d1 = dates[1].date
    let set0 = 0
    let set1 = 0
    for (const r of active) {
      if (getMark(marks, r.roll, d0).set) set0++
      if (getMark(marks, r.roll, d1).set) set1++
    }
    return { active: active.length, set0, set1, submitted0: 0 }
  }, [roster, marks, dates])

  const isOn = useCallback(
    (roll: number, date: string) => fieldOf(getMark(marks, roll, date), mode),
    [marks, mode],
  )

  const progressFor = useCallback(
    (date: string) => {
      // v0.48.0-beta.1 F-SK-01: a skipped child is out of that date's count
      const active = roster.filter((r) => !r.left && !isSkipped(getMark(marks, r.roll, date)))
      let n = 0
      for (const r of active) if (fieldOf(getMark(marks, r.roll, date), mode)) n++
      return { n, total: active.length }
    },
    [roster, marks, mode],
  )

  return {
    classKey,
    classLabel,
    dates,
    roster,
    marks,
    mode,
    setMode,
    pills,
    setPills,
    togglePill,
    pendingOnly,
    setPendingOnly,
    grace,
    leaving,
    graceMs,
    setGraceHeld,
    query,
    setQuery,
    searchOpen,
    setSearchOpen,
    showTwoCol,
    past,
    currentNewest: current[1],
    activeDateIndex,
    visibleDates,
    filteredRoster,
    counts,
    isOn,
    progressFor,
    toggleCell,
    backDateCell,
    setSetCell,
    toggleSkip,
    isLateCell,
    isSkippedCell,
    pastDue,
    restoreDerived,
    unskipDates,
    unskipCells,
    isDerived,
    setCellsValue,
    paintCells,
    copyField,
    undo,
    redo,
    canUndo: canUndo(classKey),
    canRedo: canRedo(classKey),
    undoTick,
    getMark: (roll: number, date: string) => getMark(marks, roll, date),
  }
}

export type ChecklistModel = ReturnType<typeof useChecklistModel>
