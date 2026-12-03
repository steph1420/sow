import type { MarksMap, StudentRow } from '../checklist/types'
import { markKey } from '../checklist/types'
import { metaOf, sameMeta, type TickMeta } from './tickMeta'
import { ROSTERS, seedAllMarks, WORKSPACE_DATES } from '../demo/workspaceData'
import { CLASS_KEYS, type ClassKey, markId as makeMarkId, studentId } from './types'
import {
  getSettings,
  listMarks,
  listRosterMeta,
  listStudents,
  putMark,
  putSettings,
  putStudent,
} from './api'

export type MarksByClass = Record<ClassKey, MarksMap>
export type RostersByClass = Record<ClassKey, StudentRow[]>

export function marksToMap(marks: ({ roll: number; date: string; set: boolean; submitted: boolean; subOff?: boolean } & TickMeta)[]): MarksMap {
  const m: MarksMap = {}
  for (const row of marks) {
    m[markKey(row.roll, row.date)] = { set: row.set, submitted: row.submitted, ...(row.subOff ? { subOff: true } : {}), ...metaOf(row) }
  }
  return m
}

/** v0.48.0-beta.1: stamp for a row that only ever had extras (never a tick) — older than any sync, so a 0.46 bridge never gets it. */
const NEVER_TICKED_AT = new Date(0).toISOString()

export function emptyMarksByClass(): MarksByClass {
  const out = {} as MarksByClass
  for (const key of CLASS_KEYS) out[key] = {}
  return out
}

/** Load workspace marks + rosters from IDB. Missing class → empty. */
export async function loadWorkspaceFromIdb(): Promise<{
  marksByClass: MarksByClass
  rosters: RostersByClass
  hasStudents: boolean
}> {
  const marksByClass = emptyMarksByClass()
  const rosters = emptyRosters()
  let hasStudents = false

  for (const key of CLASS_KEYS) {
    const students = await listStudents(key)
    if (students.length) {
      hasStudents = true
      // v0.46.0 (t5u): Left comes back from rosterMeta (sheet pull or this phone) — it was always false here
      const left = new Map((await listRosterMeta(key)).map((m) => [m.roll, m.left]))
      rosters[key] = students
        .map((s) => ({ roll: s.roll, name: s.name, left: left.get(s.roll) ?? false }))
        .sort((a, b) => a.roll - b.roll)
    }
    const marks = await listMarks(key)
    marksByClass[key] = marksToMap(marks)
  }

  return { marksByClass, rosters, hasStudents }
}

function emptyRosters(): RostersByClass {
  const out = {} as RostersByClass
  for (const key of CLASS_KEYS) out[key] = []
  return out
}

/** Seed demo roster + marks into IDB (offline-first dogfood). */
export async function seedDemoWorkspaceToIdb(): Promise<void> {
  const allMarks = seedAllMarks()
  const ts = new Date().toISOString()
  for (const key of CLASS_KEYS) {
    const roster = ROSTERS[key]
    for (const r of roster) {
      await putStudent({
        id: studentId(key, r.roll),
        classKey: key,
        roll: r.roll,
        name: r.name,
      })
    }
    const map = allMarks[key]
    for (const r of roster) {
      for (const d of WORKSPACE_DATES) {
        const cell = map[markKey(r.roll, d.date)] ?? { set: false, submitted: false }
        await putMark({
          markId: makeMarkId(key, r.roll, d.date),
          classKey: key,
          roll: r.roll,
          name: r.name,
          date: d.date,
          topic: d.topic,
          set: cell.set,
          submitted: cell.submitted,
          subOff: !!cell.subOff,
          updatedAt: ts,
        })
      }
    }
  }
  await putSettings({
    sheetUrl:
      '', // v0.32.0 Q-FIX-4B (t3u): blank by default, entered in Settings > Sync
    syncUrl: '',
    syncDirty: false,
  })
}

/** Persist one class marks map to IDB (overwrite those dates). */
export async function persistClassMarks(
  classKey: ClassKey,
  marks: MarksMap,
  roster: StudentRow[],
  slots: { date: string; topic: string }[] = WORKSPACE_DATES,
): Promise<number> {
  const ts = new Date().toISOString()
  const nameByRoll = new Map(roster.map((r) => [r.roll, r.name]))
  const dates = new Set<string>()
  for (const k of Object.keys(marks)) {
    const date = k.split('|')[1]
    if (date) dates.add(date)
  }
  for (const d of slots) dates.add(d.date)

  // v0.29.2 (Q-FIX-2 A): per-tick — write and stamp only ticks that actually changed.
  const existing = new Map((await listMarks(classKey)).map((m) => [m.markId, m]))
  let changed = 0
  for (const roll of nameByRoll.keys()) {
    for (const date of dates) {
      const cell = marks[markKey(roll, date)] ?? { set: false, submitted: false }
      const id = makeMarkId(classKey, roll, date)
      const prev = existing.get(id)
      const coreSame = !!prev && prev.set === cell.set && prev.submitted === cell.submitted && !!prev.subOff === !!cell.subOff
      const metaSame = sameMeta(prev ?? {}, cell)
      if (coreSame && metaSame) continue
      if (!prev && !cell.set && !cell.submitted && !cell.skipped) continue // v0.44.1: no blank row per pupil for a new/moved date (TEST copy: 2 ticks → 45 rows)
      const topic = slots.find((x) => x.date === date)?.topic ?? prev?.topic ?? ''
      const base = { ...(prev ?? {}) }
      delete base.markedAt; delete base.backDated; delete base.skipped
      await putMark({
        ...base,
        markId: id,
        classKey,
        roll,
        name: nameByRoll.get(roll) ?? prev?.name ?? '',
        date,
        topic,
        set: cell.set,
        submitted: cell.submitted,
        subOff: !!cell.subOff,
        ...metaOf(cell),
        // v0.48.0-beta.1: an extras-only change keeps the tick stamp, so a 0.46 bridge never sees it (F-SK-01 stays on this device)
        updatedAt: coreSame ? prev!.updatedAt : prev || cell.set || cell.submitted ? ts : NEVER_TICKED_AT,
        ...(metaSame ? (prev?.extraAt ? { extraAt: prev.extraAt } : {}) : { extraAt: ts }),
      })
      changed++
    }
  }
  if (changed) await putSettings({ syncDirty: true })
  return changed
}

export async function readSyncStatus(): Promise<{
  sheetUrl: string
  syncUrl: string
  lastSyncAt?: string
  lastSyncError?: string
  syncDirty?: boolean
  connectedSheet: boolean
  connectedPush: boolean
}> {
  const s = await getSettings()
  return {
    sheetUrl: s.sheetUrl,
    syncUrl: s.syncUrl,
    lastSyncAt: s.lastSyncAt,
    lastSyncError: s.lastSyncError,
    syncDirty: s.syncDirty,
    connectedSheet: Boolean(s.sheetUrl && /spreadsheets/i.test(s.sheetUrl)),
    connectedPush: Boolean(s.syncUrl && /script\.google\.com/i.test(s.syncUrl) && s.bridgeToken?.trim()),
  }
}
