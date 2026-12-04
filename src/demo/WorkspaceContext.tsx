import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { MarksMap } from '../checklist/types'
import type { ClassKey } from '../data/types'
import { parseRoute } from '../nav/route'
import {
  loadWorkspaceFromIdb,
  persistClassMarks,
  type MarksByClass,
  type RostersByClass,
} from '../data/persistWorkspace'
import type { DateSlot } from '../checklist/types'
import { createPersistQueue, type PersistQueue } from './persistQueue'
import { autoSaver, installAutoSave, noteChange } from '../sync/autoSaveRuntime'
import type { Session } from '../data/types'
import { getSettings, listSessions, putPickedPair, setLeft, updateSettings } from '../data/api'
import { applyTopicEdits, topicEditFor, topicKey, type TopicEdits } from '../sync/topicEdits'
import { healPair, type Pair } from '../checklist/pickDate'
import { queueStruct } from '../sync/structOps'
import { pushUndo, purgeDate, remapDate, takeEntry, type UndoEntry } from '../lib/undoStack'
import { fromIso, weekdayShort } from '../dates/dial'
import { DATE_COLS_KEY, dropMarks, moveMarks, pairAfterDelete, pairAfterMove, readDateCols } from '../dates/sessionEdit'
import type { DiscoveredTab } from '../data/types'
import {
  DEMO_SESSIONS,
  ROSTERS,
  WORKSPACE_DATES,
  datesFromSession,
  dateSlotFromIso,
  sessionsFromIdb,
  historyFromIdb,
  type DemoSession,
} from './workspaceData'

type WorkspaceValue = {
  ready: boolean
  activeClassKey: ClassKey
  setActiveClassKey: (k: ClassKey) => void
  marksByClass: MarksByClass
  setMarksForClass: (classKey: ClassKey, next: MarksMap | ((prev: MarksMap) => MarksMap)) => void
  sessions: DemoSession[]
  /** P2-1: History rows — every pulled date per class (demo sessions before first Sync). */
  historySessions: DemoSession[]
  /** True when Overview/Checklist bind pulled sheet sessions (not demo). */
  fromSheet: boolean
  /** Checklist date slots for a class — pulled Current, else demo. */
  datesFor: (k: ClassKey) => [DateSlot, DateSlot]
  rosterFor: (k: ClassKey) => RostersByClass[ClassKey]
  /** Classes on the user's sheet (pulled/discovered). Empty until first Sync. */
  classKeys: ClassKey[]
  sheetTabs: DiscoveredTab[]
  lastSyncAt?: string
  /** Reload marks/rosters from IDB (after sync pull). */
  reloadFromIdb: () => Promise<void>
  /** v0.48.0 (t216u) F-SK-03: +1 after every load from IDB (first load, after a sync pull, after a restore). */
  loadTick: number
  /** v0.38.0: mark a pupil Left / Active (IDB rosterMeta → pushed by Sync). */
  setPupilLeft: (k: ClassKey, roll: number, left: boolean) => void
  /** v0.40.0 (t83u): edit a session topic locally (synced to the Sessions tab on next Sync). */
  setTopic: (k: ClassKey, date: string, topic: string) => void
  /** v0.42.0 (Q-DATES-A): the picked Date 1 / Date 2 pair (oldest first, saved in IDB). null = sheet dates. */
  pickDate: (k: ClassKey, pair: Pair | null) => void
  pickedFor: (k: ClassKey) => Pair | null
  /** v0.44.0: a past date opened from Overview › All dates (LOCKED amber look). Pills/picked are untouched. */
  pastView: { k: ClassKey; date: string; prevClass: ClassKey } | null
  openPast: (k: ClassKey, date: string) => void
  /** restore=true (Back pill) returns to the class you were on; false just leaves the past view. */
  closePast: (restore?: boolean) => void
  /** Session dates known for a class (sheet history, current, added) → topic. */
  sessionDatesFor: (k: ClassKey) => Map<string, string>
  /** Add a session on a date with no session (pushed as a sessions op on the next Sync). */
  addSession: (k: ClassKey, date: string, topic: string) => void
  /** v0.43.0: move a session to another date (marks move with it) and/or change its topic. */
  moveSession: (k: ClassKey, from: string, to: string, topic: string) => void
  /** v0.43.0: delete a session and its marks; returns a snapshot for Undo. */
  deleteSession: (k: ClassKey, date: string) => SessionSnap
  restoreSession: (snap: SessionSnap) => void
}
export type SessionSnap = { k: ClassKey; date: string; topic: string; marks: MarksMap; pair: Pair | null; entry?: UndoEntry }

const WorkspaceContext = createContext<WorkspaceValue | null>(null)

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [loadTick, setLoadTick] = useState(0)
  const [activeClassKey, setActiveClassKey] = useState<ClassKey>(
    () => (typeof window !== 'undefined' ? parseRoute(window.location.hash).classKey : undefined) ?? 'KGA_Eng_CW',
  )
  const [marksByClass, setMarksByClass] = useState<MarksByClass>(() => {
    const empty = {} as MarksByClass
    for (const k of Object.keys(ROSTERS) as ClassKey[]) empty[k] = {}
    return empty
  })
  const [rosters, setRosters] = useState<RostersByClass>(() => ({ ...ROSTERS }))
  const [pulledSessions, setPulledSessions] = useState<Session[]>([])
  const [sheetTabs, setSheetTabs] = useState<DiscoveredTab[]>([])
  const [lastSyncAt, setLastSyncAt] = useState<string | undefined>()
  const [topicEdits, setTopicEdits] = useState<TopicEdits>({})
  const [picked, setPicked] = useState<Partial<Record<ClassKey, Pair>>>({})
  const [deleted, setDeleted] = useState<Record<string, string>>({})
  useEffect(() => { void getSettings().then((s) => { setTopicEdits(s.topicEdits ?? {}); setDeleted(s.deletedSessions ?? {}); setPicked((s.pickedPairs ?? {}) as Partial<Record<ClassKey, Pair>>) }).catch(() => {}) }, [])

  const marksRef = useRef(marksByClass)
  useEffect(() => {
    marksRef.current = marksByClass
  }, [marksByClass])

  const reloadFromIdb = useCallback(async () => {
    const loaded = await loadWorkspaceFromIdb()
    const st = await getSettings()
    setSheetTabs(st.discoveredTabs ?? [])
    setLastSyncAt(st.lastSyncAt)
    setTopicEdits(st.topicEdits ?? {})
    setPulledSessions((await listSessions()).filter((s) => s.sessionId.endsWith('|current')))
    if (loaded.hasStudents) {
      setRosters(loaded.rosters)
      marksRef.current = loaded.marksByClass // newest marks for setMarksForClass before the ref effect runs (F-SK-03 audit)
      setMarksByClass(loaded.marksByClass)
    } else {
      setRosters({ ...ROSTERS })
    }
    setLoadTick((n) => n + 1)
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        await reloadFromIdb()
      } finally {
        if (!cancelled) setReady(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [reloadFromIdb])

  // v0.29.1: per-class queue (no class's edits dropped) + flush on pagehide / hidden.
  const rostersRef = useRef(rosters)
  rostersRef.current = rosters
  const queueRef = useRef<PersistQueue<ClassKey, MarksMap> | null>(null)
  const inflight = useRef(0)
  // v0.45.0: auto-save (A) — reload sheet state after a sync only when no local edit is waiting.
  useEffect(() => {
    installAutoSave()
    const onSynced = () => {
      if (inflight.current || queueRef.current?.size() || autoSaver.state().pending) return
      void reloadFromIdb().then(() => getSettings()).then((st) => { setDeleted(st.deletedSessions ?? {}); setPicked((st.pickedPairs ?? {}) as Partial<Record<ClassKey, Pair>>) }).catch(() => {})
    }
    const onRestored = () => { void reloadFromIdb() }
    window.addEventListener('sow:synced', onSynced)
    window.addEventListener('sow:restored', onRestored)
    return () => { window.removeEventListener('sow:synced', onSynced); window.removeEventListener('sow:restored', onRestored) }
  }, [reloadFromIdb])
  if (!queueRef.current) {
    queueRef.current = createPersistQueue<ClassKey, MarksMap>((key, marks) => {
      const r = rostersRef.current[key]
      const roster = r?.length ? r : ROSTERS[key]
      inflight.current++
      void persistClassMarks(key, marks, roster, datesForRef.current(key))
        .then((n) => { if (n) noteChange(n) })
        .catch(() => {})
        .finally(() => { inflight.current-- })
    }, 280)
  }
  useEffect(() => {
    const flush = () => queueRef.current?.flushAll()
    const onVis = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    window.addEventListener('pagehide', flush)
    window.addEventListener('sow:flush', flush) // v0.30.1: before an update reload
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.removeEventListener('pagehide', flush)
      window.removeEventListener('sow:flush', flush)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])
  const flushPersist = useCallback((classKey: ClassKey, marks: MarksMap) => {
    queueRef.current?.schedule(classKey, marks)
  }, [])

  const datesFor = useCallback((k: ClassKey): [DateSlot, DateSlot] => datesForImpl.current(k), [pulledSessions, topicEdits, picked, deleted]) // eslint-disable-line react-hooks/exhaustive-deps
  const datesForImpl = useRef<(k: ClassKey) => [DateSlot, DateSlot]>(() => [WORKSPACE_DATES[0]!, WORKSPACE_DATES[1] ?? WORKSPACE_DATES[0]!])
  const datesForRef = useRef(datesFor)
  datesForRef.current = datesFor

  const setPupilLeft = useCallback((k: ClassKey, roll: number, left: boolean) => {
    let name = ''
    setRosters((prev) => {
      const base = prev[k]?.length ? prev[k] : ROSTERS[k]
      return { ...prev, [k]: base.map((r) => (r.roll === roll ? ((name = r.name), { ...r, left }) : r)) }
    })
    void setLeft(k, roll, left, name).then(() => noteChange(1)).catch(() => {}) // v0.46.0: Left is auto-saved + synced like ticks
  }, [])

  const sessionDatesRef = useRef<(k: ClassKey) => Map<string, string>>(() => new Map())
  const writeEdit = useCallback((k: ClassKey, date: string, topic: string) => {
    const map = sessionDatesRef.current(k)
    const edit = topicEditFor(topic, { exists: map.has(date), current: map.get(date) ?? '' }, new Date().toISOString())
    if (!edit) return
    setTopicEdits((prev) => ({ ...prev, [topicKey(k, date)]: edit }))
    void updateSettings((s) => ({ topicEdits: { ...(s.topicEdits ?? {}), [topicKey(k, date)]: edit }, syncDirty: true })).then(() => noteChange(1)).catch(() => {})
  }, [])
  const markDeleted = useCallback((k: ClassKey, date: string, on: boolean) => {
    const key = topicKey(k, date)
    const apply = (prev: Record<string, string>) => { const n = { ...prev }; if (on) n[key] = new Date().toISOString(); else delete n[key]; return n }
    setDeleted(apply)
    void updateSettings((s) => ({ deletedSessions: apply(s.deletedSessions ?? {}), syncDirty: true })).then(() => noteChange(1)).catch(() => {})
  }, [])
  const queue = useCallback((op: Parameters<typeof queueStruct>[1]) => {
    void updateSettings((s) => ({ structOps: queueStruct(s.structOps ?? [], op), syncDirty: true })).then(() => noteChange(1)).catch(() => {})
  }, [])
  /** Force-write a topic for a (re)created session (writeEdit skips unchanged/empty). */
  const forceTopic = useCallback((k: ClassKey, date: string, topic: string) => {
    const edit = { topic: topic.trim().slice(0, 200), updatedAt: new Date().toISOString() }
    setTopicEdits((prev) => ({ ...prev, [topicKey(k, date)]: edit }))
    void updateSettings((s) => ({ topicEdits: { ...(s.topicEdits ?? {}), [topicKey(k, date)]: edit }, syncDirty: true })).then(() => noteChange(1)).catch(() => {})
  }, [])
  // v0.42.0: one rule (topicEditFor) — empty/unchanged never wipes a session topic; a new session may be blank.
  const setTopic = writeEdit
  const addSession = useCallback((k: ClassKey, date: string, topic: string) => {
    if (deletedRef.current[topicKey(k, date)]) { markDeleted(k, date, false); forceTopic(k, date, topic) } else writeEdit(k, date, topic)
  }, [writeEdit, markDeleted, forceTopic])
  const deletedRef = useRef(deleted); deletedRef.current = deleted
  const pickedRef = useRef(picked); pickedRef.current = picked
  const pickDate = useCallback((k: ClassKey, pair: Pair | null) => {
    setPicked((prev) => { const n = { ...prev }; if (pair) n[k] = pair; else delete n[k]; return n })
    void putPickedPair(k, pair).catch(() => {})
  }, [])
  const pickedFor = useCallback((k: ClassKey) => picked[k] ?? null, [picked])
  const [pastView, setPastView] = useState<{ k: ClassKey; date: string; prevClass: ClassKey } | null>(null)
  const activeRef = useRef(activeClassKey); activeRef.current = activeClassKey
  const openPast = useCallback((k: ClassKey, date: string) => {
    setPastView((pv) => ({ k, date, prevClass: pv ? pv.prevClass : activeRef.current }))
    setActiveClassKey(k)
  }, [])
  const pastRef = useRef(pastView); pastRef.current = pastView
  const closePast = useCallback((restore = true) => {
    const pv = pastRef.current
    setPastView(null)
    if (pv && restore) setActiveClassKey(pv.prevClass)
  }, [])

  const rosterFor = useCallback(
    (k: ClassKey) => (rosters[k]?.length ? rosters[k] : ROSTERS[k]),
    [rosters],
  )

  const sessions = useMemo(
    () =>
      (pulledSessions.length
        ? sessionsFromIdb(pulledSessions, (k) => rosterFor(k).length)
        : DEMO_SESSIONS.filter((s) => s.subject === 'Eng')
      ).map((s) => { const e = topicEdits[topicKey(s.classKey, s.date.date)]; return e ? { ...s, date: { ...s.date, topic: e.topic } } : s }), // no demo Math/Sci (t158u)
    [pulledSessions, rosterFor, topicEdits],
  )
  const historySessions = useMemo(
    () => (pulledSessions.length ? historyFromIdb(pulledSessions, (k) => rosterFor(k).length) : sessions),
    [pulledSessions, rosterFor, sessions],
  )

  const sessionDatesFor = useCallback((k: ClassKey) => {
    const m = new Map<string, string>()
    for (const h of historySessions) if (h.classKey === k) m.set(h.date.date, h.date.topic)
    const s = pulledSessions.find((x) => x.classKey === k)
    for (const d of s ? datesFromSession(s) : WORKSPACE_DATES) m.set(d.date, d.topic)
    for (const [key, e] of Object.entries(topicEdits)) { const [ck, date] = key.split('|'); if (ck === k && date) m.set(date, e.topic) }
    for (const key of Object.keys(deleted)) { const [ck, date] = key.split('|'); if (ck === k && date) m.delete(date) }
    return m
  }, [historySessions, pulledSessions, topicEdits, deleted])
  sessionDatesRef.current = sessionDatesFor
  datesForImpl.current = (k: ClassKey): [DateSlot, DateSlot] => {
    const s = pulledSessions.find((x) => x.classKey === k)
    const base = s ? datesFromSession(s) : (WORKSPACE_DATES as [DateSlot, DateSlot])
    const map = sessionDatesFor(k)
    // v0.44.3 (t55u): heal stale/bad stored pairs (deleted, nonexistent, duplicate, unsorted dates).
    // v0.44.4 (t56u): in 2-date mode a collapsed pair takes the nearest other date, and the healed pair is saved.
    let two = true; try { two = readDateCols(localStorage.getItem(DATE_COLS_KEY)) === 2 } catch { /* private mode */ }
    const pk = map.size ? healPair(picked[k], (d) => map.has(d), { two, all: [...map.keys()] }) : picked[k]
    const was = picked[k]
    if (was && map.size && (!pk || pk[0] !== was[0] || pk[1] !== was[1])) queueMicrotask(() => { const cur = pickedRef.current[k]; if (cur === was) pickDate(k, pk ?? null) })
    if (!pk) {
      const all = applyTopicEdits(k, base, topicEdits) as DateSlot[]
      const live = all.filter((d) => !deleted[topicKey(k, d.date)])
      return (live.length ? [live[0]!, live[live.length - 1]!] : all) as [DateSlot, DateSlot]
    }
    return [dateSlotFromIso(pk[0], map.get(pk[0]) ?? ''), dateSlotFromIso(pk[1], map.get(pk[1]) ?? '')]
  }

  const classKeys = useMemo<ClassKey[]>(() => {
    const ks = new Set<ClassKey>()
    for (const t of sheetTabs) ks.add(t.classKey)
    for (const s of pulledSessions) ks.add(s.classKey)
    return [...ks]
  }, [sheetTabs, pulledSessions])

  // v0.27.0: a deep link / stale hash to a class that isn't on the sheet (e.g. demo Math) falls back.
  useEffect(() => {
    if (!ready) return
    const allowed = classKeys.length ? classKeys : DEMO_SESSIONS.filter((x) => x.subject === 'Eng').map((x) => x.classKey)
    if (allowed.length && !allowed.includes(activeClassKey)) setActiveClassKey(allowed[0]!)
  }, [ready, classKeys, activeClassKey])

  const setMarksForClass = useCallback(
    (classKey: ClassKey, next: MarksMap | ((prev: MarksMap) => MarksMap)) => {
      // v0.31.1 tidy: no side effects inside the state updater (StrictMode runs updaters twice).
      // marksRef holds the newest marks (incl. not-yet-rendered ones) so back-to-back edits chain.
      const cur = marksRef.current[classKey]
      const resolved = typeof next === 'function' ? next(cur) : next
      marksRef.current = { ...marksRef.current, [classKey]: resolved }
      setMarksByClass((prev) => ({ ...prev, [classKey]: resolved }))
      flushPersist(classKey, resolved)
    },
    [flushPersist],
  )

  const clearOld = (marks: MarksMap, from: MarksMap) => { const n = { ...marks }; for (const key of Object.keys(from)) n[key] = { set: false, submitted: false }; return n }
  const moveImpl = useCallback((k: ClassKey, from: string, to: string, topic: string) => {
    if (from === to) { setTopic(k, from, topic); return }
    const cur = marksRef.current[k] ?? {}
    const { removed } = dropMarks(cur, from)
    // marks move with the date (Q-V43-3, app-side re-key): new date gets them, old date cells are cleared so they push as clears.
    const moved = moveMarks(cur, from, to)
    setMarksForClass(k, clearOld(moved, removed))
    markDeleted(k, from, true)
    queue({ kind: 'rename', subjectKey: k, from, to, at: new Date().toISOString() })
    if (deletedRef.current[topicKey(k, to)]) markDeleted(k, to, false)
    forceTopic(k, to, topic)
    const pk = pickedRef.current[k] ?? (datesForRef.current(k).map((d) => d.date) as Pair)
    const np = pairAfterMove(pk, from, to)
    if (np !== pk) pickDate(k, np)
  }, [setMarksForClass, markDeleted, forceTopic, pickDate, setTopic, queue])
  const deleteImpl = useCallback((k: ClassKey, date: string): SessionSnap => {
    const cur = marksRef.current[k] ?? {}
    const { next, removed } = dropMarks(cur, date)
    const pk = pickedRef.current[k] ?? null
    const snap: SessionSnap = { k, date, topic: sessionDatesRef.current(k).get(date) ?? '', marks: removed, pair: pk }
    setMarksForClass(k, clearOld(next, removed))
    markDeleted(k, date, true)
    queue({ kind: 'delete', subjectKey: k, date, at: new Date().toISOString() })
    const base = pk ?? (datesForRef.current(k).map((d) => d.date) as Pair)
    if (base.includes(date)) {
      const left = pairAfterDelete(base, date)
      const rest = [...sessionDatesRef.current(k).keys()].filter((d) => d !== date).sort()
      pickDate(k, left ?? (rest.length ? [rest[rest.length - 1]!, rest[rest.length - 1]!] : null))
    }
    return snap
  }, [setMarksForClass, markDeleted, pickDate, queue])
  const restoreImpl = useCallback((snap: SessionSnap) => {
    markDeleted(snap.k, snap.date, false)
    queue({ kind: 'undelete', subjectKey: snap.k, date: snap.date, at: new Date().toISOString() })
    forceTopic(snap.k, snap.date, snap.topic)
    setMarksForClass(snap.k, (prev) => ({ ...prev, ...snap.marks }))
    pickDate(snap.k, snap.pair)
  }, [markDeleted, forceTopic, setMarksForClass, pickDate, queue])

  // v0.44.2 (t52u): delete / move are ONE step in the toolbar undo stack — date + topic + ticks together.
  const dayLabel = (iso: string) => { const y = fromIso(iso); return `${weekdayShort(y)} ${y.d}/${y.m}` }
  const moveSession = useCallback((k: ClassKey, from: string, to: string, topic: string) => {
    if (from === to) { moveImpl(k, from, to, topic); return }
    const oldTopic = sessionDatesRef.current(k).get(from) ?? topic
    moveImpl(k, from, to, topic); remapDate(k, from, to)
    pushUndo(k, { undo: [], redo: [], session: { date: to, label: { undo: `Moved back to ${dayLabel(from)}`, redo: `Moved to ${dayLabel(to)} again` }, run: (kind) => {
      if (kind === 'undo') { moveImpl(k, to, from, oldTopic); remapDate(k, to, from) } else { moveImpl(k, from, to, topic); remapDate(k, from, to) }
    } } })
  }, [moveImpl]) // eslint-disable-line react-hooks/exhaustive-deps
  const deleteSession = useCallback((k: ClassKey, date: string): SessionSnap => {
    const snap = deleteImpl(k, date); purgeDate(k, date)
    const n = Object.entries(snap.marks).filter(([key, v]) => key.endsWith(`|${date}`) && v.set).length
    const entry: UndoEntry = { undo: [], redo: [], session: { date, keepOnSync: true, label: { undo: `Restored ${dayLabel(date)}${n ? ` · ${n} tick${n === 1 ? '' : 's'}` : ''}`, redo: `Deleted ${dayLabel(date)} again` }, run: (kind) => {
      if (kind === 'undo') restoreImpl(snap); else { deleteImpl(k, date); purgeDate(k, date) }
    } } }
    pushUndo(k, entry)
    return { ...snap, entry }
  }, [deleteImpl, restoreImpl]) // eslint-disable-line react-hooks/exhaustive-deps
  /** Toast "Undo" after a delete: the same single undo step as the toolbar (moves it to Redo). */
  const restoreSession = useCallback((snap: SessionSnap) => {
    if (snap.entry && takeEntry(snap.k, snap.entry)) snap.entry.session!.run('undo')
    else if (!snap.entry) restoreImpl(snap)
  }, [restoreImpl])

  const value = useMemo<WorkspaceValue>(
    () => ({
      ready,
      activeClassKey,
      setActiveClassKey,
      marksByClass,
      setMarksForClass,
      sessions,
      historySessions,
      fromSheet: pulledSessions.length > 0,
      classKeys,
      sheetTabs,
      lastSyncAt,
      datesFor,
      setTopic,
      pickDate,
      pickedFor,
      pastView,
      openPast,
      closePast,
      sessionDatesFor,
      addSession,
      moveSession,
      deleteSession,
      restoreSession,
      rosterFor,
      reloadFromIdb,
      loadTick,
      setPupilLeft,
    }),
    [setPupilLeft, classKeys, sheetTabs, lastSyncAt, ready, activeClassKey, marksByClass, setMarksForClass, sessions, historySessions, pulledSessions, datesFor, setTopic, pickDate, pickedFor, pastView, openPast, closePast, sessionDatesFor, addSession, moveSession, deleteSession, restoreSession, rosterFor, reloadFromIdb, loadTick],
  )

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}

export function useWorkspace(): WorkspaceValue {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) throw new Error('useWorkspace outside WorkspaceProvider')
  return ctx
}
