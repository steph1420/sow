import { getDb } from './db'
import { noteHadData } from './hadData'
import type { ClassKey, Mark, RosterMeta, Session, Settings, Student } from './types'
import { markId as makeMarkId, studentId } from './types'
import { effectiveSyncUrl } from '../sync/defaultBridge'
import { withBaked } from '../config/baked'
import { knownBridgeSheetId, sheetLink } from '../sync/bridgeSheetId'
import { currentBetaUrl, currentChannel, currentOverride, syncUrlFor } from '../sync/channel'

const now = () => new Date().toISOString()

async function markDirty(): Promise<void> {
  const db = await getDb()
  const cur = (await db.get('settings', 'app')) ?? {
    id: 'app' as const,
    hideLeft: false,
    sheetUrl: '',
    syncUrl: '',
    theme: 'night' as const,
  }
  if (!cur.syncDirty) await db.put('settings', { ...cur, id: 'app', syncDirty: true })
}

/** What is stored, with defaults — no built-in / bridge-derived values (those are applied on read only, v0.48.1). */
/** Stored settings only (no baked token / derived sheet link). v0.48.2: used to detect an override vs the built-in connection. */
export async function getStoredSettings(): Promise<Settings> {
  const db = await getDb()
  const s = await db.get('settings', 'app')
  const base: Settings = {
    id: 'app',
    hideLeft: false,
    sheetUrl: '',
    syncUrl: '',
    theme: 'night',
  }
  return s ? { ...base, ...s, id: 'app' as const } : base
}

export async function getSettings(): Promise<Settings> {
  const out = await getStoredSettings()
  const ov = currentOverride() // v0.46.0 (t7u): Settings › Developer bridge URL override
  // v0.48.0 (t216u) F-CF-01: empty token / sheet link → baked LIVE defaults (Stable only)
  const merged = { ...withBaked(out, currentChannel()), syncUrl: currentChannel() === 'stable' ? syncUrlFor('stable', null, effectiveSyncUrl(out.syncUrl), ov) : syncUrlFor('beta', currentBetaUrl(), out.syncUrl, ov) }
  // v0.48.1 (t236u) F-CF-02: with a bridge set, the sheet link is the bridge's own sheet (a typed or baked Sheet URL is ignored)
  const sid = merged.bridgeToken?.trim() ? knownBridgeSheetId(merged) : null
  return sid ? { ...merged, sheetUrl: sheetLink(sid) } : merged
}

// v0.42.0: settings writes are read-modify-write; serialise them so concurrent patches (topic edit + picked pair) don't drop each other.
let settingsChain: Promise<unknown> = Promise.resolve()
export function updateSettings(fn: (cur: Settings) => Partial<Omit<Settings, 'id'>>): Promise<Settings> {
  const run = settingsChain.then(async () => {
    const db = await getDb()
    const cur = await getStoredSettings() // v0.48.1: stored values only, so a derived sheet link / built-in token is never written back
    const next: Settings = { ...cur, ...fn(cur), id: 'app' }
    await db.put('settings', next)
    noteHadData(next) // v0.47.2: paired or synced → remember this device held real data
    return next
  })
  settingsChain = run.catch(() => {})
  return run
}
export async function putSettings(patch: Partial<Omit<Settings, 'id'>>): Promise<Settings> {
  return updateSettings(() => patch)
}

export async function putStudent(s: Student): Promise<void> {
  const db = await getDb()
  await db.put('students', { ...s, id: studentId(s.classKey, s.roll) })
}

export async function listStudents(classKey?: ClassKey): Promise<Student[]> {
  const db = await getDb()
  if (classKey) return db.getAllFromIndex('students', 'by-class', classKey)
  return db.getAll('students')
}

export async function putRosterMeta(m: Omit<RosterMeta, 'id' | 'updatedAt'> & { updatedAt?: string }): Promise<RosterMeta> {
  const db = await getDb()
  const row: RosterMeta = {
    ...m,
    id: studentId(m.classKey, m.roll),
    updatedAt: m.updatedAt ?? now(),
  }
  await db.put('rosterMeta', row)
  await markDirty()
  return row
}

export async function listRosterMeta(classKey?: ClassKey): Promise<RosterMeta[]> {
  const db = await getDb()
  if (classKey) return db.getAllFromIndex('rosterMeta', 'by-class', classKey)
  return db.getAll('rosterMeta')
}

export async function setLeft(classKey: ClassKey, roll: number, left: boolean, name = ''): Promise<RosterMeta> {
  const db = await getDb()
  const id = studentId(classKey, roll)
  const existing = await db.get('rosterMeta', id)
  return putRosterMeta({
    classKey,
    roll,
    name: name || existing?.name || '',
    left,
  })
}

/** v0.42.0: persist (or clear) a class's picked date pair. */
export async function putPickedPair(classKey: string, pair: [string, string] | null): Promise<void> {
  await updateSettings((s) => {
    const cur = { ...(s.pickedPairs ?? {}) }
    if (pair) cur[classKey] = pair
    else delete cur[classKey]
    return { pickedPairs: cur }
  })
}

export async function putSession(
  s: Session,
  opts?: { keepUpdatedAt?: boolean; fromSheet?: boolean },
): Promise<Session> {
  const db = await getDb()
  const row = { ...s, updatedAt: opts?.keepUpdatedAt ? s.updatedAt : now() }
  await db.put('sessions', row)
  if (!opts?.fromSheet) await markDirty()
  return row
}

export async function deleteSession(sessionId: string): Promise<void> {
  const db = await getDb()
  await db.delete('sessions', sessionId)
}

export async function listSessions(classKey?: ClassKey): Promise<Session[]> {
  const db = await getDb()
  if (classKey) return db.getAllFromIndex('sessions', 'by-class', classKey)
  return db.getAll('sessions')
}

export async function getSession(sessionId: string): Promise<Session | undefined> {
  const db = await getDb()
  return db.get('sessions', sessionId)
}

export async function putMark(
  input: Omit<Mark, 'markId' | 'updatedAt'> & { markId?: string; updatedAt?: string },
  /** v0.29.2: sheet/sync writes are not local changes → don't mark the device dirty. */
  opts?: { fromSheet?: boolean },
): Promise<Mark> {
  const db = await getDb()
  const row: Mark = {
    ...input,
    markId: input.markId ?? makeMarkId(input.classKey, input.roll, input.date),
    updatedAt: input.updatedAt ?? now(),
  }
  await db.put('marks', row)
  if (!opts?.fromSheet) await markDirty()
  return row
}

export async function getMark(classKey: ClassKey, roll: number, date: string): Promise<Mark | undefined> {
  const db = await getDb()
  return db.get('marks', makeMarkId(classKey, roll, date))
}

export async function deleteMark(markId: string, opts?: { fromSheet?: boolean }): Promise<void> {
  const db = await getDb()
  await db.delete('marks', markId)
  if (!opts?.fromSheet) await markDirty()
}

export async function listMarks(classKey: ClassKey, date?: string): Promise<Mark[]> {
  const db = await getDb()
  if (date) return db.getAllFromIndex('marks', 'by-class-date', [classKey, date])
  return db.getAllFromIndex('marks', 'by-class', classKey)
}

export async function toggleMarkField(
  classKey: ClassKey,
  roll: number,
  date: string,
  field: 'set' | 'submitted',
  name: string,
  topic: string,
): Promise<Mark> {
  const existing = await getMark(classKey, roll, date)
  return putMark({
    classKey,
    roll,
    name,
    date,
    topic,
    set: field === 'set' ? !existing?.set : !!existing?.set,
    submitted: field === 'submitted' ? !existing?.submitted : !!existing?.submitted,
  })
}

/** Check/uncheck all visible active rows for one date + mode. */
export async function setAllMarks(
  classKey: ClassKey,
  date: string,
  topic: string,
  field: 'set' | 'submitted',
  value: boolean,
  students: { roll: number; name: string; left: boolean }[],
): Promise<number> {
  let n = 0
  for (const s of students) {
    if (s.left) continue
    const existing = await getMark(classKey, s.roll, date)
    await putMark({
      classKey,
      roll: s.roll,
      name: s.name,
      date,
      topic,
      set: field === 'set' ? value : !!existing?.set,
      submitted: field === 'submitted' ? value : !!existing?.submitted,
    })
    n++
  }
  return n
}

export async function rosterWithLeft(classKey: ClassKey): Promise<
  (Student & { left: boolean })[]
> {
  const [students, meta] = await Promise.all([listStudents(classKey), listRosterMeta(classKey)])
  const leftMap = new Map(meta.map((m) => [m.id, m.left]))
  return students
    .map((s) => ({ ...s, left: leftMap.get(s.id) ?? false }))
    .sort((a, b) => a.roll - b.roll)
}
