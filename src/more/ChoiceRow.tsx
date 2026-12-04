/**
 * v0.48.0 (t216u): one Settings › Classroom choice row — icon, title, hint, current choice; the native select lies
 * invisibly over the whole row (no raw dropdown). Used by Hold to mark on time (F-LT-02) and Toast duration (F-TO-01).
 */
type Opt = { value: number; label: string }
type Props = { className: string; icon: string; tone: string; title: string; sub: string; value: number; options: Opt[]; fallback: Opt; onChange: (v: number) => void }

export function ChoiceRow({ className, icon, tone, title, sub, value, options, fallback, onChange }: Props) {
  return (
    <label className={`more-row g-row-like choice-row ${className}`}>
      <span className={`g-ico ${tone}`} aria-hidden>{icon}</span>
      <span className="g-body">
        <span className="g-title">{title}</span>
        <span className="g-sub">{sub}</span>
      </span>
      <span className="meta">{(options.find((o) => o.value === value) ?? fallback).label}</span>
      <select className="select-overlay" aria-label={title} value={String(value)} onChange={(e) => onChange(Number(e.target.value))}>
        {options.map((o) => <option key={o.value} value={String(o.value)}>{o.label} · {o.value >= 1000 ? `${o.value / 1000} s` : `${o.value} ms`}</option>)}
      </select>
    </label>
  )
}
