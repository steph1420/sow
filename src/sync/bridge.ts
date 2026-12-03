import { noteServerNow } from './clockSkew'
/**
 * v0.33.0 push bridge client (Q-FIX-9 → A). Talks to apps-script/Code.js (schema 1).
 * Sheet layout: docs/SHEET_LAYOUT_PLAN.md — Roster · Subjects · Sessions · Ticks.
 * Ids: sessionId = subjectKey|yyyy-mm-dd, tickId = sessionId|roll; subjectKey == app ClassKey,
 * the Roster's classKey is the section (KGA) — Left applies to every subject of that section (Q-SHEET-3A).
 */
import {
  CLASS_KEYS,
  CLASS_LABELS,
  markId,
  studentId,
  subjectOf,
  type ClassKey,
  type DiscoveredTab,
  type Mark,
  type RosterMeta,
  type Session,
  type Student,
} from '../data/types'
import { fetchSheetCsv } from './gviz'

export type BridgeSubject = { subjectKey: string; classKey: string; subject: string; kind: string; active: boolean; order?: number }
export type BridgePupil = { classKey: string; roll: number; name: string; status: 'Active' | 'Left'; updatedAt: string }
export type BridgeSession = { sessionId: string; subjectKey: string; classKey: string; date: string; topic: string; status: string; updatedAt: string }
/** v0.48.0 bridge (Ticks K–N): skip / markedAt / back / extraAt — sent only for rows that carry extras. */
export type TickExtras = { skip?: boolean; markedAt?: string; back?: boolean; extraAt?: string }
export type BridgeTick = { tickId: string; sessionId: string; subjectKey: string; classKey: string; roll: number; set: boolean; updatedAt: string; /** v0.46.0 bridge: manual Submitted */ sub?: boolean; /** beta.3 bridge: manual off */ subOff?: boolean } & TickExtras
export type BridgeState = {
  ok: true
  schema: number
  subjects: BridgeSubject[]
  roster: BridgePupil[]
  sessions: BridgeSession[]
  ticks: BridgeTick[]
  version?: string
}
export type PushTick = { subjectKey: string; date: string; topic: string; roll: number; set: boolean; updatedAt: string; sub?: boolean; subOff?: boolean } & TickExtras
/** v0.48.0-beta.1: first bridge version that stores the tick extras (F-LT-01, F-LT-02, F-SK-01). */
export const EXTRAS_BRIDGE_MIN = '0.48'
export type PushPupil = { classKey: string; roll: number; status: 'Active' | 'Left'; updatedAt: string }
export type PushPayload = { ticks: PushTick[]; roster: PushPupil[] }
export type PushResult = { ok: true; version?: string; offsetMs?: number; applied: number; ignored: number; rejected: string[]; state: BridgeState; sessionsApplied?: number; structApplied?: number }

export class BridgeError extends Error {
  constructor(message: string, public readonly network = false) {
    super(message)
    this.name = 'BridgeError'
  }
}

export const sectionOf = (key: string): string => String(key).split('_')[0] ?? ''
const isClassKey = (k: string): k is ClassKey => (CLASS_KEYS as string[]).includes(k)

/** POST as text/plain so the browser sends no CORS preflight (Apps Script can't answer one). */
export async function bridgeCall<T>(url: string, body: Record<string, unknown>): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
      redirect: 'follow',
    })
  } catch (e) {
    throw new BridgeError(e instanceof Error ? e.message : String(e), true)
  }
  if (!res.ok) throw new BridgeError(`Bridge HTTP ${res.status}`)
  let json: { ok?: boolean; error?: string }
  try {
    json = (await res.json()) as { ok?: boolean; error?: string }
  } catch {
    throw new BridgeError('Bridge did not answer JSON · check the web app URL and that it is deployed for “Anyone”')
  }
  noteServerNow((json as { serverNow?: string }).serverNow)
  if (!json.ok) throw new BridgeError(json.error === 'bad token' ? 'Bridge refused the token · copy it again from SoW > Show app token' : `Bridge: ${json.error ?? 'error'}`)
  return json as T
}

/** Marks/Left changed on this device since `since`. First bridge sync (no `since`) sends only ticks that differ from their sheet baseline.
 *  v0.48.0-beta.1: `extras` (bridge ≥ 0.48) also sends ticks whose extras changed, with skip/markedAt/back/extraAt. Without it the
 *  payload is exactly the 0.46 one, so the live bridge never gets a new field or an extras-only row. */
export function buildPushPayload(marks: Mark[], meta: RosterMeta[], since: string | undefined, opts: { extras?: boolean } = {}): PushPayload {
  const coreChanged = (m: Mark) => (since ? m.updatedAt > since : m.sheetSet !== undefined && m.set !== m.sheetSet)
  const extraChanged = (m: Mark) => !!opts.extras && !!m.extraAt && (!since || m.extraAt > since)
  const ticks: PushTick[] = marks
    .filter((m) => coreChanged(m) || extraChanged(m))
    .map((m) => ({
      subjectKey: m.classKey, date: m.date, topic: m.topic, roll: m.roll, set: m.set, updatedAt: m.updatedAt, sub: !!m.submitted, subOff: !!m.subOff && m.set,
      ...(opts.extras && m.extraAt ? { skip: !!m.skipped && !m.set, markedAt: m.markedAt ?? '', back: !!m.backDated, extraAt: m.extraAt } : {}),
    }))
  const bySection = new Map<string, PushPupil>()
  for (const r of meta) {
    if (since ? r.updatedAt <= since : true) continue
    const k = `${sectionOf(r.classKey)}|${r.roll}`
    const prev = bySection.get(k)
    if (!prev || r.updatedAt > prev.updatedAt) bySection.set(k, { classKey: sectionOf(r.classKey), roll: r.roll, status: r.left ? 'Left' : 'Active', updatedAt: r.updatedAt })
  }
  return { ticks, roster: [...bySection.values()] }
}

export type AppState = {
  tabs: DiscoveredTab[]
  skipped: string[]
  students: Student[]
  left: Omit<RosterMeta, 'id'>[]
  marks: Mark[]
  sessions: Session[]
}

/** Sheet state → app records (pure). Subjects the app doesn't model yet are skipped, never invented. */
export function stateToApp(s: BridgeState): AppState {
  const keys = s.subjects.filter((x) => x.active !== false).map((x) => x.subjectKey)
  const known = keys.filter(isClassKey)
  const skipped = keys.filter((k) => !isClassKey(k))
  const tabs: DiscoveredTab[] = known.map((k) => ({ name: CLASS_LABELS[k], classKey: k, subject: subjectOf(k) }))
  const students: Student[] = []
  const left: AppState['left'] = []
  for (const k of known) {
    for (const p of s.roster.filter((r) => r.classKey === sectionOf(k)).sort((a, b) => a.roll - b.roll)) {
      students.push({ id: studentId(k, p.roll), classKey: k, roll: p.roll, name: p.name })
      left.push({ classKey: k, roll: p.roll, name: p.name, left: p.status === 'Left', updatedAt: p.updatedAt })
    }
  }
  const sesById = new Map(s.sessions.map((x) => [x.sessionId, x]))
  const name = (sec: string, roll: number) => s.roster.find((r) => r.classKey === sec && r.roll === roll)?.name ?? ''
  const marks: Mark[] = []
  for (const t of s.ticks) {
    if (!isClassKey(t.subjectKey) || !known.includes(t.subjectKey)) continue
    const ses = sesById.get(t.sessionId)
    const date = ses?.date ?? t.sessionId.split('|')[1] ?? ''
    if (!date) continue
    marks.push({
      markId: markId(t.subjectKey, t.roll, date),
      classKey: t.subjectKey,
      roll: t.roll,
      name: name(t.classKey, t.roll),
      date,
      topic: ses?.topic ?? '',
      set: t.set,
      submitted: t.sub === true,
      ...(typeof t.subOff === 'boolean' ? { subOff: t.subOff } : {}), // bridge ≥ 0.46.1 only
      updatedAt: t.updatedAt,
      sheetSet: t.set,
      ...(typeof t.sub === 'boolean' ? { sheetSub: t.sub } : {}),
      // v0.48.0-beta.1: bridge ≥ 0.48 sends extras only for rows that have them; otherwise the phone keeps its own
      ...(t.extraAt ? { extraAt: t.extraAt, skipped: !!t.skip, backDated: !!t.back, ...(t.markedAt ? { markedAt: t.markedAt } : {}) } : {}),
    })
  }
  const sessions: Session[] = []
  for (const k of known) {
    const mine = s.sessions.filter((x) => x.subjectKey === k && x.status !== 'Completed').sort((a, b) => b.date.localeCompare(a.date))
    if (!mine.length) continue
    sessions.push({
      sessionId: `${k}|current`,
      classKey: k,
      date1: mine[0]!.date,
      topic1: mine[0]!.topic,
      date2: mine[1]?.date ?? '',
      topic2: mine[1]?.topic ?? '',
      others: mine.slice(2).map((x) => ({ date: x.date, topic: x.topic })),
      createdAt: mine[0]!.updatedAt,
      updatedAt: mine[0]!.updatedAt,
    })
  }
  return { tabs, skipped, students, left, marks, sessions }
}

const HEAD = { Subjects: 'subjectKey', Roster: 'classKey', Sessions: 'sessionId', Ticks: 'tickId' } as const
type TabName = keyof typeof HEAD

function toIsoDate(v: string): string {
  const s = String(v ?? '').trim()
  const iso = s.match(/^(\d{4})-(\d\d)-(\d\d)/)
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`
  const dmy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  return dmy ? `${dmy[3]}-${dmy[2]!.padStart(2, '0')}-${dmy[1]!.padStart(2, '0')}` : ''
}
const bool = (v: string) => String(v).trim().toUpperCase() === 'TRUE'

/** gviz fallback (read only): the same four tabs as CSV → BridgeState. */
export function stateFromCsv(tabs: Record<TabName, string[][]>): BridgeState {
  const rows = (n: TabName) => {
    const [head = [], ...rest] = tabs[n]
    if (String(head[0] ?? '').trim() !== HEAD[n]) throw new Error(`Tab “${n}” is not the SoW layout`)
    const ix = (h: string) => head.indexOf(h)
    return rest.filter((r) => String(r[0] ?? '').trim()).map((r) => (h: string) => String(r[ix(h)] ?? '').trim())
  }
  return {
    ok: true,
    schema: 1,
    subjects: rows('Subjects').map((g) => ({ subjectKey: g('subjectKey'), classKey: g('classKey'), subject: g('subject'), kind: g('kind'), active: g('active') === '' || bool(g('active')) })),
    roster: rows('Roster').map((g) => ({ classKey: g('classKey'), roll: Number(g('roll')), name: g('name'), status: g('status') === 'Left' ? 'Left' : 'Active', updatedAt: g('updatedAt') })),
    sessions: rows('Sessions').map((g) => ({ sessionId: g('sessionId'), subjectKey: g('subjectKey'), classKey: g('classKey'), date: toIsoDate(g('date')), topic: g('topic'), status: g('status') || 'Open', updatedAt: g('updatedAt') })),
    ticks: rows('Ticks').map((g) => ({ tickId: g('tickId'), sessionId: g('sessionId'), subjectKey: g('subjectKey'), classKey: g('classKey'), roll: Number(g('roll')), set: bool(g('set')), updatedAt: g('updatedAt') })),
  }
}

export async function gvizState(sheetId: string): Promise<BridgeState> {
  const names = Object.keys(HEAD) as TabName[]
  const got = await Promise.all(names.map((n) => fetchSheetCsv(sheetId, n)))
  return stateFromCsv(Object.fromEntries(names.map((n, i) => [n, got[i]!])) as Record<TabName, string[][]>)
}

/** v0.46.0: "0.46.0" ≥ "0.46" style compare (numeric parts). */
export function bridgeAtLeast(v: string | undefined, min: string): boolean {
  if (!v) return false
  const a = v.split('.').map((x) => parseInt(x, 10) || 0), b = min.split('.').map((x) => parseInt(x, 10) || 0)
  for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] ?? 0) - (b[i] ?? 0); if (d) return d > 0 }
  return true
}
export type SubMigrate = { subjectKey: string; date: string; roll: number; updatedAt: string }
/** v0.46.0: manual Submitted ticks the sheet has never confirmed (made before bridge 0.46) — sent once the bridge is ≥ 0.46. */
export function subMigrations(marks: Mark[]): SubMigrate[] {
  return marks.filter((m) => m.submitted && m.sheetSub === undefined).map((m) => ({ subjectKey: m.classKey, date: m.date, roll: m.roll, updatedAt: m.updatedAt }))
}
