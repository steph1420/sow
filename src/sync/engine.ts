/**
 * Sync engine — Quiet path.
 * Pull: selected subject tabs via gviz when sheet URL is set + readable.
 * Push: requires Apps Script syncUrl — otherwise honest “not connected”.
 * Sync now: pull selected · push iff bridge + dirty · else Quiet local save.
 */
import {
  CLASS_KEYS,
  type SubjectId,
  deleteMark,
  getMark,
  getSession,
  getSettings,
  listMarks,
  putMark,
  putSession,
  putSettings,
  putStudent,
} from '../data'
import { CLASS_LABELS, type ClassKey, type DiscoveredTab, type Settings } from '../data/types'
import { getDb } from '../data/db'
import { clearUndoStacks } from '../lib/undoStack'
import { parseCsv } from './csv'
import { OfflineError, discoverTabs, fetchSheetCsv, type Discovery } from './gviz'
import { parseEngTabLite, sheetDateToIsoAcademic } from './parseEngLite'
import { loadPrefs } from '../prefs/appPrefs'
import { extractSheetId } from './sheetId'
import { bridgeIsSet, learnBridgeSheet } from './bridgeSheet'
import { mergeTickExtras as keepExtras } from './tickExtras'
import { BridgeError, EXTRAS_BRIDGE_MIN, bridgeAtLeast, bridgeCall, buildPushPayload, gvizState, stateToApp, subMigrations, type BridgeState, type PushResult } from './bridge'
import { listRosterMeta } from '../data'
import { remainingAfterPush, sessionOps } from './topicEdits'
import { remainingStructs, ticksOutsideStructs } from './structOps'

export type SyncReport = {
  ok: boolean
  message: string
  mode: 'local-only' | 'pull' | 'push' | 'probe' | 'sync'
  pulledStudents: number
  pulledMarks: number
  pushed: boolean
}

function hashRows(rows: string[][]): string {
  let h = 5381
  const s = rows.map((r) => r.join('\u0001')).join('\u0002')
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

const emptyReport = (mode: SyncReport['mode'], message: string, ok = false): SyncReport => ({
  ok,
  message,
  mode,
  pulledStudents: 0,
  pulledMarks: 0,
  pushed: false,
})

export const OFFLINE_MESSAGE = 'You’re offline · last sheet tabs kept · marks stay on this device. Sync when back online.'

export function isOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false
}

/** Discover real tabs and cache them in settings (chips + Subjects read this). */
export async function discoverAndStore(): Promise<{
  tabs: DiscoveredTab[]
  discovery?: Discovery
  error?: string
  offline?: boolean
}> {
  const settings = await getSettings()
  // v0.48.1 (t236u) F-CF-02: with a bridge set, tabs and classes come from the bridge state — no gviz tab check, no gviz error.
  if (bridgeIsSet(settings)) return { tabs: settings.discoveredTabs ?? [] }
  const id = extractSheetId(settings.sheetUrl)
  if (!id) return { tabs: [], error: 'No Sheet URL in settings · local IDB only.' }
  const prev = settings.discoveredTabs ?? []
  // P1-2: offline / network failure never wipes the last discovered tabs.
  if (isOffline()) return { tabs: prev, error: OFFLINE_MESSAGE, offline: true }
  try {
    const d = await discoverTabs(id)
    // v0.29.1 Q-FIX-5: a tab that failed to load is uncertain → keep it from the last discovery.
    const kept = prev.filter((t) => d.errored.includes(t.name) && !d.tabs.some((x) => x.name === t.name))
    const tabs = [...d.tabs, ...kept]
    await putSettings({ discoveredTabs: tabs, discoveredAt: new Date().toISOString() })
    return { tabs, discovery: { ...d, tabs } }
  } catch (e) {
    if (e instanceof OfflineError) return { tabs: prev, error: OFFLINE_MESSAGE, offline: true }
    return { tabs: prev, error: e instanceof Error ? e.message : String(e) }
  }
}

export async function probeSheet(): Promise<SyncReport> {
  const bs = await getSettings()
  if (bridgeIsSet(bs)) {
    // v0.48.1 (t236u): "Test sheet" asks the bridge (read-only pull), never the public gviz door
    try {
      const st = await bridgeCall<BridgeState>(bs.syncUrl.trim(), { token: bs.bridgeToken, action: 'pull' })
      if (!isBridgeState(st)) throw new BridgeError('Bridge reply had no sheet data')
      const names = stateToApp(st).tabs.map((t) => t.name)
      await learnBridgeSheet(true)
      return emptyReport('probe', names.length ? `Bridge reachable · ${names.join(' · ')}` : 'Bridge reachable · no teaching tabs on its sheet yet', names.length > 0)
    } catch (e) {
      return emptyReport('probe', e instanceof Error ? e.message : String(e))
    }
  }
  const r = await discoverAndStore()
  if (r.offline) return emptyReport('probe', r.error!)
  if (r.error && !r.discovery) {
    await putSettings({ lastSyncError: r.error })
    return emptyReport('probe', r.error)
  }
  const d = r.discovery!
  const ok = d.tabs.length > 0
  const message = ok
    ? `Workbook reachable · ${d.tabs.map((t) => t.name).join(' · ')}${d.rejected.length ? ` · not on sheet: ${d.rejected.join(', ')}` : ''}`
    : 'Opened workbook but found no readable teaching tabs.'
  await putSettings({ lastSyncError: ok ? undefined : message })
  return emptyReport('probe', message, ok)
}

export type TabPullStat = { tab: string; students: number; marks: number; kept: number; warnings: string[] }

/**
 * t158u — drop demo classes (e.g. Math/Sci) that aren't tabs on the sheet.
 * v0.29.1 Q-FIX-5 (t3u): a class that was ever pulled from the sheet is purged only when the
 * sheet itself confirms its tab is gone, never on a fetch failure; its Submitted ticks
 * (app-only, not on the sheet) are always preserved.
 */
export async function purgeClassesNotOnSheet(
  onSheet: DiscoveredTab[],
  confirm?: { confirmedMissing: string[]; pulled: Set<ClassKey> },
): Promise<number> {
  const keep = new Set(onSheet.map((t) => t.classKey))
  if (!keep.size) return 0
  const db = await getDb()
  let n = 0
  for (const k of CLASS_KEYS) {
    if (keep.has(k)) continue
    const pulled = confirm ? confirm.pulled.has(k) : false
    if (pulled && !confirm!.confirmedMissing.includes(CLASS_LABELS[k])) continue // uncertain → keep
    for (const store of ['students', 'rosterMeta', 'sessions', 'marks'] as const) {
      const keys = await db.getAllKeysFromIndex(store, 'by-class', k)
      for (const key of keys) {
        if (pulled && store === 'marks') {
          const m = await db.get('marks', key)
          if (m?.submitted) continue // Submitted ticks preserved
        }
        await db.delete(store, key)
        n++
      }
    }
  }
  return n
}

/**
 * v0.29.2 one-time migration (Q-FIX-2 A): v0.29.1 stamped every tick of a class on each save, so
 * per-tick history can't be recovered. Ticks untouched since the last pull get a baseline
 * (sheetSet = set, they equalled the sheet then); ticks stamped after it stay baseline-less and keep
 * the old local-wins rule for one more pull — never dropping a local edit.
 */
export async function migrateMergeV2(engSyncState: Settings['engSyncState'] = {}): Promise<number> {
  let n = 0
  for (const [key, st] of Object.entries(engSyncState ?? {})) {
    if (!st) continue
    for (const m of await listMarks(key as ClassKey)) {
      if (m.sheetSet !== undefined || m.updatedAt > st.lastSyncAt) continue
      await putMark({ ...m, sheetSet: m.set }, { fromSheet: true })
      n++
    }
  }
  await putSettings({ mergeV2At: new Date().toISOString() })
  return n
}

/** Merge-pull discovered tabs. Never imports a tab that discovery rejected. */
async function pullTabs(tabs: DiscoveredTab[], discovery?: Discovery): Promise<SyncReport & { perTab: TabPullStat[] }> {
  const settings = await getSettings()
  const id = extractSheetId(settings.sheetUrl)
  if (!id) {
    return {
      ...emptyReport('pull', 'Not connected · set a Google Sheet URL to pull subject tabs. Local marks stay in IDB.'),
      perTab: [],
    }
  }
  if (!tabs.length) {
    return { ...emptyReport('pull', 'No readable tabs for the selected subjects · marks stay on this device.'), perTab: [] }
  }

  const now = new Date().toISOString()
  let pulledStudents = 0
  let pulledMarks = 0
  const errors: string[] = []
  const perTab: TabPullStat[] = []
  const engSyncState = { ...(settings.engSyncState ?? {}) }
  const notes: string[] = []
  const yearStartMonth = loadPrefs()['sync.yearStartMonth'] ?? 4
  if (!settings.mergeV2At) await migrateMergeV2(engSyncState)

  for (const tab of tabs) {
    const key = tab.classKey
    try {
      const cached = discovery?.csv.get(tab.name)
      const rows = cached != null ? parseCsv(cached) : await fetchSheetCsv(id, tab.name)
      const parsed = parseEngTabLite(key, rows, now, { yearStartMonth })
      const prev = engSyncState[key]
      const stat: TabPullStat = { tab: tab.name, students: 0, marks: 0, kept: 0, warnings: parsed.warnings }

      for (const s of parsed.students) {
        await putStudent(s)
        stat.students++
      }

      // P0-1: first pull for this key → sheet wins entirely. Every pre-existing mark
      // (demo seed, incl. app-only Submitted) is dropped; later pulls keep Submitted.
      if (!prev) {
        for (const old of await listMarks(key)) await deleteMark(old.markId, { fromSheet: true })
      }

      for (const m of parsed.marks) {
        const existing = await getMark(key, m.roll, m.date)
        // v0.29.2 Q-FIX-2 A — per tick: a tick changed on this device since the last pull (differs from
        // its sheet baseline) beats an unchanged sheet value; otherwise the sheet's value wins.
        // Legacy ticks without a baseline fall back to the old timestamp rule (no data loss).
        // Submitted is app-only → always kept.
        const localChanged =
          !!existing &&
          (existing.sheetSet === undefined ? existing.updatedAt > (prev?.lastSyncAt ?? "") : existing.set !== existing.sheetSet)
        const localNewer = !!prev && localChanged && existing!.set !== m.set
        if (localNewer) stat.kept++
        await putMark({
          ...m,
          ...keepExtras(existing, { ...m, set: localNewer ? existing!.set : m.set }), // v0.48.0-beta.1: gviz never carries extras
          set: localNewer ? existing!.set : m.set,
          submitted: prev ? (existing?.submitted ?? false) : false,
          updatedAt: localNewer ? existing!.updatedAt : now,
          sheetSet: m.set,
        }, { fromSheet: true })
        stat.marks++
      }

      if (parsed.current.date1) {
        const prevSession = await getSession(`${key}|current`)
        await putSession({
          sessionId: `${key}|current`,
          classKey: key,
          date1: sheetDateToIsoAcademic(parsed.current.date1, now, yearStartMonth),
          topic1: parsed.current.topic1,
          date2: parsed.current.date2 ? sheetDateToIsoAcademic(parsed.current.date2, now, yearStartMonth) : '',
          topic2: parsed.current.topic2,
          createdAt: prevSession?.createdAt ?? now,
          updatedAt: now,
        }, { fromSheet: true })
      }

      engSyncState[key] = { hash: hashRows(rows), sheetSeenAt: now, lastSyncAt: now }
      pulledStudents += stat.students
      pulledMarks += stat.marks
      perTab.push(stat)
      for (const w of parsed.warnings) errors.push(`${tab.name}: ${w}`)
      for (const n of parsed.notes) notes.push(`${tab.name}: ${n}`)
    } catch (e) {
      errors.push(`${tab.name}: ${e instanceof Error ? e.message : String(e)}`)
    }
  }

  const ok = pulledStudents > 0 || pulledMarks > 0
  const message = ok
    ? `Pulled ${pulledStudents} students · ${pulledMarks} marks (${perTab.map((t) => `${t.tab} ${t.marks}`).join(' · ')})${errors.length ? ` · ${errors.length} tab warning(s)` : ''}`
    : errors[0] ?? 'Pull returned nothing · sheet may be private or tabs renamed.'

  if (ok && discovery) {
    const pulled = new Set(Object.keys(settings.engSyncState ?? {}) as ClassKey[])
    await purgeClassesNotOnSheet(discovery.tabs, { confirmedMissing: discovery.confirmedMissing, pulled })
  }
  if (ok) clearUndoStacks() // v0.29.1: undo must never restore pre-pull marks over sheet data

  await putSettings({
    engSyncState,
    lastSyncAt: ok ? now : settings.lastSyncAt,
    lastSyncError: ok ? (errors.length ? errors.join('; ') : undefined) : message,
    ...(ok ? { syncNotes: notes } : {}),
  })

  return { ok, message, mode: 'pull', pulledStudents, pulledMarks, pushed: false, perTab }
}

/** Pull every discovered Eng tab. */
export async function pullEng(): Promise<SyncReport> {
  return pullSubjects(['Eng'])
}

/** Pull discovered tabs for the selected this-run subjects (fresh discovery every run). */
export async function pullSubjects(subjects: SubjectId[]): Promise<SyncReport & { perTab?: TabPullStat[] }> {
  { // v0.48.1 (t236u): with a bridge set, "Pull only" has no gviz path — Sync now does it
    const bs = await getSettings()
    if (bridgeIsSet(bs)) return emptyReport('pull', 'Use Sync now · the bridge syncs both ways')
  }
  const r = await discoverAndStore()
  if (r.error && !r.discovery) return emptyReport('pull', r.error)
  const tabs = r.tabs.filter((t) => subjects.includes(t.subject))
  const missing = subjects.filter((s) => !r.tabs.some((t) => t.subject === s))
  if (!tabs.length) {
    return emptyReport(
      'pull',
      missing.length
        ? `${missing.join(' · ')} not on sheet yet · marks stay on this device.`
        : 'Select at least one subject tab.',
    )
  }
  const report = await pullTabs(tabs, r.discovery)
  if (missing.length && report.ok) {
    return { ...report, message: `${report.message} · ${missing.join(' · ')} skipped (no tabs yet)` }
  }
  return report
}

/** v0.29.2 Q-FIX-7 (t3u "Think the best concise way"): honest status until a real push exists. */
export const PUSH_NOT_SET_UP = 'Saved on this device · push not set up'

/**
 * Push is not built yet (Q-FIX-9 C: Apps Script stays undeployed; a token-auth push comes later).
 * The old placeholder POST could answer ok and claim "Pushed" with nothing sent — so never call it.
 * syncDirty is left as is: only a real successful push may clear it.
 */
export async function pushLocal(): Promise<SyncReport> {
  return { ...emptyReport('push', PUSH_NOT_SET_UP), pushed: false }
}

/**
 * Sync now — pull the selected subjects; marks always stay on this device. Never reports "Pushed"
 * unless a real push succeeded (none exists yet).
 */
export async function syncNow(subjects: SubjectId[]): Promise<SyncReport> {
  if (isOffline()) return emptyReport('sync', OFFLINE_MESSAGE)
  const settings = await getSettings()
  if (settings.syncUrl.trim() && settings.bridgeToken?.trim()) return syncViaBridge(settings)
  const pull = await pullSubjects(subjects)
  if (pull.message === OFFLINE_MESSAGE) return { ...pull, mode: 'sync' } // P1-2: no push, no state change
  const push = await pushLocal()
  return {
    ok: pull.ok || !extractSheetId(settings.sheetUrl), // local-only still ok
    message: pull.ok || !pull.message.includes('Not connected') ? `${pull.message} · ${push.message}` : push.message,
    mode: pull.ok ? 'sync' : settings.sheetUrl ? 'sync' : 'local-only',
    pulledStudents: pull.pulledStudents,
    pulledMarks: pull.pulledMarks,
    pushed: false,
  }
}

/** Re-export for callers that still map all keys. */
export { CLASS_KEYS }

/** Apply sheet state: per tick, a local tick newer than the sheet's survives (and is pushed next); else the sheet wins. */
async function applyBridgeState(state: BridgeState): Promise<{ students: number; marks: number; kept: number; changed: number; skipped: string[] }> {
  const a = stateToApp(state)
  const db = await getDb()
  // Roster is the sheet's: a pupil row gone from Roster is gone from the class (ticks kept).
  const keep = new Set(a.students.map((st) => st.id))
  for (const t of a.tabs) {
    for (const id of await db.getAllKeysFromIndex('students', 'by-class', t.classKey)) if (!keep.has(String(id))) await db.delete('students', id)
  }
  for (const st of a.students) await putStudent(st)
  for (const l of a.left) {
    const id = `${l.classKey}|${l.roll}`
    const cur = await db.get('rosterMeta', id)
    if (cur && cur.updatedAt > l.updatedAt) continue
    await db.put('rosterMeta', { ...l, id })
  }
  let kept = 0
  let changed = 0
  // v0.45.0: first bridge pull of a class on this device → the sheet wins entirely (P0-1, as the gviz pull):
  // demo/seed ticks stamped "now" would otherwise beat older sheet ticks and later be pushed.
  const prior = (await getSettings()).engSyncState ?? {}
  for (const t of a.tabs) {
    if (prior[t.classKey]) continue
    for (const old of await listMarks(t.classKey)) { await deleteMark(old.markId, { fromSheet: true }); if (old.set) changed++ }
  }
  for (const m of a.marks) {
    const cur = await getMark(m.classKey, m.roll, m.date)
    // v0.46.0: bridge ≥ 0.46 sends the manual-Submitted flag (sheetSub defined); older bridges don't → the phone keeps its own.
    const hasSub = typeof m.sheetSub === 'boolean'
    const migrating = hasSub && !!cur?.submitted && cur.sheetSub === undefined && !m.sheetSub
    const hasOff = typeof m.subOff === 'boolean' // beta.3: bridge ≥ 0.46.1 sends the manual-off override; older bridges don't → keep the phone's
    if (cur && cur.updatedAt > m.updatedAt && (cur.set !== m.set || (hasSub && !migrating && cur.submitted !== m.submitted) || (hasOff && !!cur.subOff !== m.subOff))) {
      kept++
      continue
    }
    if (!cur || cur.set !== m.set) changed++
    const submitted = hasSub ? (migrating ? true : m.submitted) : (cur?.submitted ?? false)
    const sheetSub = hasSub ? (migrating ? undefined : m.sheetSub) : cur?.sheetSub
    if (cur && cur.submitted !== submitted) changed++
    const subOff = m.set && (hasOff ? !!m.subOff : !!cur?.subOff)
    if (cur && !!cur.subOff !== subOff) changed++
    const row: typeof m = { ...m, name: m.name || cur?.name || '', submitted, subOff, ...keepExtras(cur, m) }
    delete (row as { sheetSub?: boolean }).sheetSub
    await putMark(sheetSub === undefined ? row : { ...row, sheetSub }, { fromSheet: true })
  }
  for (const se of a.sessions) await putSession(se, { fromSheet: true, keepUpdatedAt: true })
  const pulled = new Set(Object.keys((await getSettings()).engSyncState ?? {}) as ClassKey[])
  const onSheet = new Set(a.tabs.map((t) => t.classKey))
  // Q-FIX-5: Subjects is the sheet's own list → a class absent from it is confirmed gone.
  await purgeClassesNotOnSheet(a.tabs, {
    confirmedMissing: CLASS_KEYS.filter((k) => !onSheet.has(k)).map((k) => CLASS_LABELS[k]),
    pulled,
  })
  return { students: a.students.length, marks: a.marks.length, kept, changed, skipped: a.skipped }
}

/** v0.33.0 — push changed ticks/Left to the bridge, then apply the sheet state it returns. Falls back to a gviz read. */
const isBridgeState = (x: unknown): x is BridgeState => {
  const o = x as Record<string, unknown> | null
  return !!o && typeof o === 'object' && ['subjects', 'roster', 'sessions', 'ticks'].every((k) => Array.isArray(o[k]))
}
export async function syncViaBridge(settings: Settings): Promise<SyncReport> {
  const started = new Date().toISOString()
  const allMarks = await (await getDb()).getAll('marks')
  // v0.48.0-beta.1: only a ≥ 0.48 bridge gets the tick extras; the live 0.46.2 bridge gets the exact old payload.
  const payload = buildPushPayload(allMarks, await listRosterMeta(), settings.bridgeSyncAt, { extras: bridgeAtLeast(settings.bridgeVersion, EXTRAS_BRIDGE_MIN) })
  const subs = bridgeAtLeast(settings.bridgeVersion, '0.46') ? subMigrations(allMarks) : [] // v0.46.0 (t5u): migrate old manual Submitted
  const sentTopics = { ...(settings.topicEdits ?? {}) }
  const sessions = sessionOps(sentTopics)
  const structs = [...(settings.structOps ?? [])] // v0.44.0: rename/delete before ticks/topics (bridge applies them first)
  payload.ticks = ticksOutsideStructs(payload.ticks, structs)
  const count = payload.ticks.length + payload.roster.length + sessions.length + structs.length + subs.length
  let state: BridgeState
  let res: PushResult | null = null
  try {
    if (count) {
      // v0.46.0 (t7u): clientNow lets bridge ≥ 0.46 correct a phone clock that is off (older bridges ignore it)
      res = await bridgeCall<PushResult>(settings.syncUrl.trim(), { token: settings.bridgeToken, action: 'push', clientNow: new Date().toISOString(), ...payload, ...(sessions.length ? { sessions } : {}), ...(structs.length ? { structs } : {}), ...(subs.length ? { subs } : {}) })
      state = res.state
    } else {
      state = await bridgeCall<BridgeState>(settings.syncUrl.trim(), { token: settings.bridgeToken, action: 'pull' })
    }
    // v0.46.0-beta.4 (t29u break-it): a reply without a usable state is an error, so local changes stay dirty
    if (!isBridgeState(state)) throw new BridgeError('Bridge reply had no sheet data · marks stay on this device')
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    const id = extractSheetId(settings.sheetUrl)
    if (e instanceof BridgeError && e.network && id) {
      try {
        const a = await applyBridgeState(await gvizState(id))
        await putSettings({ lastSyncAt: started, lastSyncError: `Bridge unreachable: ${msg}` })
        return { ok: true, message: `Bridge unreachable · read ${a.marks} marks from the sheet · your changes stay on this device`, mode: 'pull', pulledStudents: a.students, pulledMarks: a.marks, pushed: false }
      } catch {
        /* fall through */
      }
    }
    await putSettings({ lastSyncError: msg })
    return { ...emptyReport('sync', `${msg} · marks stay on this device`), pushed: false }
  }
  const a = await applyBridgeState(state)
  const tabs = stateToApp(state).tabs
  const engSyncState = { ...(settings.engSyncState ?? {}) }
  for (const t of tabs) engSyncState[t.classKey] = { hash: 'bridge', sheetSeenAt: started, lastSyncAt: started }
  // v0.45.0: auto-save syncs every few seconds → only a pull that changed a tick on this phone clears Undo.
  if (a.changed) clearUndoStacks()
  const rejected = res?.rejected ?? []
  const latestAll = await getSettings()
  const structOps = res && structs.length ? remainingStructs(latestAll.structOps ?? [], structs, res.structApplied) : (latestAll.structOps ?? [])
  const oldStructBridge = structs.length > 0 && res?.structApplied === undefined
  const latest = latestAll.topicEdits ?? {}
  const topicEdits = res ? remainingAfterPush(latest, sentTopics, sessions.length ? res.sessionsApplied : 0) : latest
  const oldBridge = sessions.length > 0 && res?.sessionsApplied === undefined
  await putSettings({
    bridgeVersion: res?.version ?? state.version ?? latestAll.bridgeVersion,
    topicEdits,
    structOps,
    bridgeSyncAt: started,
    syncDirty: false,
    lastSyncAt: started,
    lastSyncError: rejected.length ? rejected.join('; ') : undefined,
    discoveredTabs: tabs,
    discoveredAt: started,
    engSyncState,
    syncNotes: [
      ...(a.skipped.length ? [`Not in the app yet: ${a.skipped.join(', ')}`] : []),
      ...(oldBridge ? ['Update bridge script to sync topics — topic edits stay on this device'] : []),
      ...(oldStructBridge ? ['Update bridge script to v0.44 to sync moved/deleted dates — they stay on this device'] : []),
    ],
  })
  // v0.48.1 (t236u) F-CF-02: every successful bridge sync keeps the bridge's own sheet current (a cheap ping, at most every few minutes)
  await learnBridgeSheet()
  const parts = [
    res ? `Pushed ${res.applied}${res.ignored ? ` (${res.ignored} older than sheet)` : ''}` : 'Nothing to push',
    `pulled ${a.students} students · ${a.marks} marks`,
  ]
  if (res?.sessionsApplied) parts.push(`${res.sessionsApplied} topic${res.sessionsApplied > 1 ? 's' : ''} updated`)
  if (oldBridge) parts.push('update bridge script to sync topics')
  if (a.kept) parts.push(`${a.kept} newer on phone kept`)
  if (rejected.length) parts.push(`${rejected.length} refused`)
  return { ok: true, message: parts.join(' · '), mode: 'sync', pulledStudents: a.students, pulledMarks: a.marks, pushed: !!res }
}
