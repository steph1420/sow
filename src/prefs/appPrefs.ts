/**
 * Lean rewrite prefs — opinionated defaults, no preference farm.
 * Safety floors (A–Z idle 42, letter ≥11, hideEmpty default off) are not undercut.
 */

import { normalizeContrast } from '../theme/contrast'
import { flavorKey } from '../sync/channel'
import { SWIPE_MIGRATION_KEY } from './swipeMigration'
import { normalizeNameSwipe } from '../checklist/gestures/nameSwipe'
import { normalizeSwipeStyle, type SwipeConfirmStyle } from '../checklist/gestures/swipeConfirm'
import { clampBackDateHoldMs, clampToastMs, TOAST, clampGraceMs, clampSettleMs, clampThresholdPx, TIMINGS } from '../config'
import { migrateLegacyShare, SEED_TEMPLATES, type ShareTemplate } from '../share/shareTemplates'

export type ThemeId = 'night' | 'day'

export type AppPrefs = {
  theme: ThemeId
  /** Match phone dark/light when on. */
  'theme.followSystem': boolean
  /** v0.41.0 (t102u): -1 Softer … 0 Default … +1 Stronger; one value for Night and Day. */
  'appearance.contrast': number
  /** Sort/Filters FAB — Steve default hide (t118u). */
  'chrome.showFab': boolean
  /** Soft: less glow on stroke. */
  'chrome.reduceMotion': boolean
  /** Dev: A–Z on left. */
  'az.leftSide': boolean
  /** Hide dimmed A–Z letters (Appearance Checklist feel) — default OFF. */
  'az.hideEmpty': boolean
  /** Dev: letter HUD while scrubbing. */
  'az.showHud': boolean
  /** Dev (t167u): horizontal swipe ticks only the start row (no roll-drag extension). */
  'gestures.swipeSingleRow': boolean
  /** v0.30.0 (t175u): swipe pending cue — Dev selector; blue until Steve picks. */
  'gestures.swipeConfirmStyle': SwipeConfirmStyle
  /** v0.31.0 (t5u): a swipe can start from this fraction of the name row (0 = off). Dev option. */
  'gestures.nameSwipeFrom': number
  /** v0.37.0 (t66u dogfood): keyboard Space/Enter tick moves focus to the next pupil. Dev option. */
  'kbd.autoAdvance': boolean
  /** t169u: vibration ticks (A–Z scrub, ticks). No-op where unsupported (iOS). */
  'haptics.enabled': boolean
  /** v0.29 (t170u): Off / Light / Normal / Strong — scales pulse lengths. */
  'haptics.level': 'off' | 'light' | 'normal' | 'strong'
  /** v0.28 Share (t164u) — named templates, order = display order. */
  'share.templates': ShareTemplate[]
  'share.defaultId': string
  'share.lastUsedId': string
  /** Settings default for KGA/KGB prefix; the Share sheet toggle overrides per share. */
  'share.includeClassPrefix': boolean
  /** v0.29.2 Q-FIX-6 (t3u): academic year start month (1–12) for sheet dates without a year. Dev option. */
  'sync.yearStartMonth': number
  /** v0.34.1 (t48u): show a Bridge URL override on Join with a code. Dev option. */
  'sync.joinUrlOverride': boolean
  /** v0.47.0 (t123u): Dev — push the A–Z strip below the top panel. OFF = panel overlays the strip's top. */
  'az.pushBelowPanel': boolean
  /** v0.47.0 (t118u): Dev — Pending-only grace before a ticked row leaves (ms, 0 = off). */
  'pending.graceMs': number
  /** v0.48.0-beta.1 (t213u) F-LT-02: Settings › Hold to mark on time (ms): 160 / 300 (default) / 480. This device only. */
  'gestures.backDateHoldMs': number
  /** v0.48.0 (t216u) F-TO-01: Settings › Toast duration (ms a toast with Undo stays): 2500 / 4000 (default) / 7000. This device only. */
  'toast.durationMs': number
  /** v0.47.0 (t118u): Dev — top panel settle wait (ms) and move threshold (px). */
  'panel.settleMs': number
  'panel.thresholdPx': number
}

export const PREFS_DEFAULTS: AppPrefs = {
  theme: 'night',
  'theme.followSystem': false,
  'appearance.contrast': 0,
  'chrome.showFab': false,
  'chrome.reduceMotion': false,
  'az.leftSide': false,
  'az.hideEmpty': false,
  'az.showHud': true,
  'gestures.swipeSingleRow': false,
  'gestures.swipeConfirmStyle': 'wash', // v0.46.0 (Steve t5u "I like trailing wash")
  'gestures.nameSwipeFrom': 0.5,
  'kbd.autoAdvance': true,
  'haptics.enabled': true,
  'haptics.level': 'normal',
  'share.templates': SEED_TEMPLATES.map((t) => ({ ...t })),
  'share.defaultId': 'pending',
  'share.lastUsedId': '',
  'share.includeClassPrefix': false,
  'sync.yearStartMonth': 4,
  'sync.joinUrlOverride': false,
  'az.pushBelowPanel': false,
  'pending.graceMs': TIMINGS.pendingGraceMs,
  'gestures.backDateHoldMs': TIMINGS.backDateHoldMs,
  'toast.durationMs': TOAST.actionMs,
  'panel.settleMs': TIMINGS.panelSettleMs,
  'panel.thresholdPx': TIMINGS.panelThresholdPx,
}

const STORE_KEY = flavorKey('sow-app.prefs.v1') // v0.46.0: Beta site keeps its own prefs
/** v0.21 prefs (pre-rewrite) — may still hold the user's single `share.template`. */
const LEGACY_KEY = flavorKey('sow.prefs.v1')

function freshDefaults(): AppPrefs {
  return { ...PREFS_DEFAULTS, 'share.templates': PREFS_DEFAULTS['share.templates'].map((t) => ({ ...t })) }
}

/** One-time: seed share templates, carrying a customised legacy template into Pending. */
function withShareMigration(p: AppPrefs, hasShare: boolean): AppPrefs {
  if (hasShare) return p
  let legacy: Record<string, unknown> | null = null
  try {
    const raw = localStorage.getItem(LEGACY_KEY)
    legacy = raw ? (JSON.parse(raw) as Record<string, unknown>) : null
  } catch {
    legacy = null
  }
  const m = migrateLegacyShare(legacy)
  const next: AppPrefs = { ...p, 'share.templates': m.templates, 'share.defaultId': 'pending', 'share.includeClassPrefix': m.includeClassPrefix }
  try {
    savePrefs(next) // write first, then drop the legacy key
    if (m.legacyRest) localStorage.setItem(LEGACY_KEY, JSON.stringify(m.legacyRest))
  } catch {
    /* storage full / private mode — keep in memory */
  }
  return next
}

export function loadPrefs(): AppPrefs {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    const parsed = raw ? (JSON.parse(raw) as Partial<AppPrefs>) : {}
    const hasShare = Array.isArray(parsed['share.templates']) && parsed['share.templates'].length > 0
    const merged = { ...freshDefaults(), ...parsed }
    merged['appearance.contrast'] = normalizeContrast(merged['appearance.contrast'])
    merged['gestures.nameSwipeFrom'] = normalizeNameSwipe(merged['gestures.nameSwipeFrom'])
    merged['gestures.swipeConfirmStyle'] = normalizeSwipeStyle(merged['gestures.swipeConfirmStyle'])
    merged['pending.graceMs'] = clampGraceMs(merged['pending.graceMs'])
    merged['gestures.backDateHoldMs'] = clampBackDateHoldMs(merged['gestures.backDateHoldMs'])
    merged['toast.durationMs'] = clampToastMs(merged['toast.durationMs'])
    merged['panel.settleMs'] = clampSettleMs(merged['panel.settleMs'])
    merged['panel.thresholdPx'] = clampThresholdPx(merged['panel.thresholdPx'])
    if (parsed['haptics.level'] == null && parsed['haptics.enabled'] === false) merged['haptics.level'] = 'off'
    // v0.46.0-beta.2 (t15u Q2): saved blue → trailing wash, once per device
    if (!localStorage.getItem(SWIPE_MIGRATION_KEY)) {
      localStorage.setItem(SWIPE_MIGRATION_KEY, new Date().toISOString())
      if (merged['gestures.swipeConfirmStyle'] === 'blue') { merged['gestures.swipeConfirmStyle'] = 'wash'; if (raw) savePrefs(merged) }
    }
    return withShareMigration(merged, hasShare)
  } catch {
    return freshDefaults()
  }
}

export function savePrefs(prefs: AppPrefs): void {
  localStorage.setItem(STORE_KEY, JSON.stringify(prefs))
}

export function applyTheme(theme: ThemeId): void {
  document.documentElement.dataset.theme = theme
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme === 'day' ? '#f4f5f7' : '#0a0b0e')
}

/** Resolve theme when follow-system is on. */
export function resolveTheme(prefs: AppPrefs): ThemeId {
  if (!prefs['theme.followSystem']) return prefs.theme
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'day' : 'night'
  }
  return prefs.theme
}
