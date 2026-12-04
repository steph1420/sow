/** v0.47.0 config module — timings and thresholds live here, not as magic numbers (agent-common 06). */
export const TIMINGS = {
  /** Pending only: a ticked row stays this long before it leaves (t116u/t118u). */
  pendingGraceMs: 3000,
  /** Row fade + collapse after grace. */
  pendingCollapseMs: 220,
  /** v0.47.1: RETIRED (manual collapse, t127u) — kept so saved prefs still parse. */
  /** Top panel: scroll must be still this long after the finger lifts. */
  panelSettleMs: 120,
  /** Top panel: net movement needed to hide (down) or show (up). */
  panelThresholdPx: 24,
  /** Mouse wheel idle before deciding. */
  wheelIdleMs: 150,
  /** Panel slide. */
  panelSlideMs: 180,
  /** v0.48.0-beta.1 (t213u) F-LT-02: press-and-hold on a tick box marks it on time (back-date). Default = Medium. */
  backDateHoldMs: 300,
  /** F-SK-01 / F-LT-02: Undo toasts for Skip and Marked on time stay this long. */
  undoToastMs: 4000,
} as const

/** v0.48.0-beta.1 (t213u) F-LT-02: a hold is cancelled once the finger moves this far (swipe-to-tick takes over). */
export const GESTURES = {
  holdCancelPx: 10,
} as const

/** v0.48.0-beta.1 (t209u) F-LT-01: a copy is late once marked after midnight IST at the end of its scheduled day. */
export const LATE = {
  istOffsetMs: 330 * 60 * 1000,
} as const

const clamp = (v: unknown, lo: number, hi: number, dflt: number) => {
  const n = typeof v === 'number' ? v : Number.NaN
  if (!Number.isFinite(n)) return dflt
  return Math.min(hi, Math.max(lo, Math.round(n)))
}
export const clampGraceMs = (v: unknown) => clamp(v, 0, 10000, TIMINGS.pendingGraceMs)
export const clampSettleMs = (v: unknown) => clamp(v, 40, 600, TIMINGS.panelSettleMs)
export const clampThresholdPx = (v: unknown) => clamp(v, 8, 120, TIMINGS.panelThresholdPx)

type Opt = { value: number; label: string }
export const GRACE_OPTIONS: Opt[] = [0, 1500, 2000, 3000, 4000, 5000].map((value) => ({ value, label: value ? `${value / 1000} s${value === 3000 ? ' (default)' : ''}` : 'Off (hide at once)' }))
export const SETTLE_OPTIONS: Opt[] = [80, 120, 200, 300].map((value) => ({ value, label: `${value} ms${value === 120 ? ' (default)' : ''}` }))
export const THRESHOLD_OPTIONS: Opt[] = [12, 24, 40, 64].map((value) => ({ value, label: `${value} px${value === 24 ? ' (default)' : ''}` }))

/** v0.48.0-beta.1 (t213u) F-LT-02: Settings › Hold to mark on time. */
export const BACKDATE_HOLD_OPTIONS: Opt[] = [
  { value: 160, label: 'Short' },
  { value: TIMINGS.backDateHoldMs, label: 'Medium' },
  { value: 480, label: 'Long' },
]
/** Only the three offered values are kept; anything else falls back to Medium. */
export const clampBackDateHoldMs = (v: unknown): number =>
  BACKDATE_HOLD_OPTIONS.some((o) => o.value === v) ? (v as number) : TIMINGS.backDateHoldMs

/** v0.48.0 (t216u) F-TO-01: Settings › Toast duration — every toast app-wide. The value is how long a toast with an
 *  action (Undo) stays; a plain toast stays the same share of it as before (1.8 s of 4 s). Medium = the old fixed timings. */
export const TOAST = { actionMs: 4000, plainMs: 1800 } as const
export const TOAST_DURATION_OPTIONS: Opt[] = [
  { value: 2500, label: 'Short' },
  { value: TOAST.actionMs, label: 'Medium' },
  { value: 7000, label: 'Long' },
]
export const clampToastMs = (v: unknown): number =>
  TOAST_DURATION_OPTIONS.some((o) => o.value === v) ? (v as number) : TOAST.actionMs
/** Display time for one toast under the chosen setting. */
export const toastMsFor = (settingMs: number, hasAction: boolean): number =>
  hasAction ? settingMs : Math.round((settingMs * TOAST.plainMs) / TOAST.actionMs)

/** v0.48.1 (t236u) F-CF-02: the bridge's own sheet is the one the app uses. A sync re-asks the bridge (a cheap ping) at most this often. */
export const BRIDGE_SHEET = { recheckMs: 10 * 60 * 1000 } as const
