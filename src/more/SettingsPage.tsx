import { versionLabel } from '../lib/appVersion'
import { MoreChrome } from './MoreChrome'
import { InstallSection } from '../pwa/InstallUI'
import './more.css'
import { BackupsSection } from '../backup/Backups'
import { usePrefs } from '../prefs/PrefsContext'
import { BACKDATE_HOLD_OPTIONS } from '../config'

type Props = {
  onBack: () => void
  onOpenDev: () => void
  onOpenSync: () => void
  onOpenAppearance: () => void
  onOpenSubjects: () => void
  onOpenRoster: () => void
  onOpenHistory: () => void
  onOpenAbout: () => void
  onOpenSharing: () => void
}

/**
 * Settings home — ColorOS-soft hero tiles + Classroom / System (pretty-mj3).
 * No Soft-green toggle · no Marking-defaults duplicate.
 */
export function SettingsPage({
  onBack,
  onOpenDev,
  onOpenSync,
  onOpenAppearance,
  onOpenSubjects,
  onOpenRoster,
  onOpenHistory,
  onOpenAbout,
  onOpenSharing,
}: Props) {
  const { prefs, setPref } = usePrefs()
  const hold = prefs['gestures.backDateHoldMs']
  return (
    <MoreChrome title="Settings" onBack={onBack}>
      <div className="more-hint">Marking · sync · look & feel · teacher tools</div>

      <div className="hero-grid">
        <button type="button" className="hero-card" onClick={onOpenSync}>
          <span className="glow" style={{ background: '#30d158' }} />
          <div className="hc-ico" style={{ background: 'linear-gradient(145deg,#1e9a52,#17843f)' }}>
            ⟳
          </div>
          <div>
            <div className="hc-label">
              Sync <span className="chev">›</span>
            </div>
            <div className="hc-sub">Sheet · subjects</div>
          </div>
        </button>
        <button type="button" className="hero-card" onClick={onOpenAppearance}>
          <span className="glow" style={{ background: '#8b7cf7' }} />
          <div className="hc-ico" style={{ background: 'linear-gradient(145deg,#7566ee,#6c5ce7)' }}>
            ◐
          </div>
          <div>
            <div className="hc-label">
              Appearance <span className="chev">›</span>
            </div>
            <div className="hc-sub">Night · Day</div>
          </div>
        </button>
        <button type="button" className="hero-card wide" onClick={onOpenSubjects}>
          <div className="hc-ico soft">☰</div>
          <div style={{ flex: 1 }}>
            <div className="hc-label">
              Subjects & sheets <span className="chev">›</span>
            </div>
            <div className="hc-sub">Tabs on your sheet · manage</div>
          </div>
        </button>
      </div>

      <div className="more-sec">Classroom</div>
      <div className="more-card">
        <button type="button" className="more-row g-row-like" onClick={onOpenRoster}>
          <span className="g-ico teal" aria-hidden>
            ◎
          </span>
          <span className="g-body">
            <span className="g-title">Roster</span>
            <span className="g-sub">KGA · KGB · rolls</span>
          </span>
          <span className="chev">›</span>
        </button>
        <button type="button" className="more-row g-row-like" onClick={onOpenHistory}>
          <span className="g-ico orange" aria-hidden>
            ◷
          </span>
          <span className="g-body">
            <span className="g-title">History</span>
            <span className="g-sub">Past mark sessions</span>
          </span>
          <span className="chev">›</span>
        </button>
        <button type="button" className="more-row g-row-like sharing" onClick={onOpenSharing}>
          <span className="g-ico green" aria-hidden>
            ↗
          </span>
          <span className="g-body">
            <span className="g-title">Sharing</span>
            <span className="g-sub">Templates · Copy · WhatsApp</span>
          </span>
          <span className="chev">›</span>
        </button>
        {/* v0.48.0-beta.1 (t213u) F-LT-02: how long a press on a past date's tick box takes to mark it on time. */}
        <label className="more-row g-row-like hold-on-time">
          <span className="g-ico blue" aria-hidden>
            ◔
          </span>
          <span className="g-body">
            <span className="g-title">Hold to mark on time</span>
            <span className="g-sub">Press a past tick box · counts on time</span>
          </span>
          <span className="meta">{(BACKDATE_HOLD_OPTIONS.find((o) => o.value === hold) ?? BACKDATE_HOLD_OPTIONS[1]!).label}</span>
          <select className="select-overlay" aria-label="Hold to mark on time" value={String(hold)} onChange={(e) => setPref('gestures.backDateHoldMs', Number(e.target.value))}>
            {BACKDATE_HOLD_OPTIONS.map((o) => <option key={o.value} value={String(o.value)}>{o.label} · {o.value} ms</option>)}
          </select>
        </label>
      </div>

      {/* v0.45.0: Backups — automatic snapshots, Back up now, restore. */}
      <BackupsSection />

      {/* v0.35.1 (t52u): Settings › App — Install as app; hidden once installed. */}
      <InstallSection />

      <div className="more-sec">System</div>
      <div className="more-card">
        <button type="button" className="more-row g-row-like" onClick={onOpenDev}>
          <span className="g-ico soft" aria-hidden>
            ⚙
          </span>
          <span className="g-body">
            <span className="g-title">Dev options</span>
            <span className="g-sub">Demo data · diagnostics</span>
          </span>
          <span className="chev">›</span>
        </button>
        <button type="button" className="more-row g-row-like" onClick={() => window.dispatchEvent(new Event('sow:shortcuts'))}>
          <span className="g-ico soft" aria-hidden>
            ⌨
          </span>
          <span className="g-body">
            <span className="g-title">Keyboard shortcuts</span>
            <span className="g-sub">Press ? anywhere</span>
          </span>
          <span className="chev">›</span>
        </button>
        <button type="button" className="more-row g-row-like" onClick={onOpenAbout}>
          <span className="g-ico soft" aria-hidden>
            ?
          </span>
          <span className="g-body">
            <span className="g-title">About</span>
            <span className="g-sub">{versionLabel()}</span>
          </span>
          <span className="chev">›</span>
        </button>
      </div>
    </MoreChrome>
  )
}
