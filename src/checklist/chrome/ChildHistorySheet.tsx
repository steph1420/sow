import { useLayoutEffect, useRef } from 'react'
import { CheckMark } from '../../components/CheckMark'
import type { HistoryRow } from './childHistory'
import { historySummary } from './childHistory'

type Props = {
  name: string
  roll: number
  classLabel: string
  rows: HistoryRow[]
  onTick: (date: string, value: boolean) => void
  onSkip: (date: string) => void
  onClose: () => void
}

/**
 * v0.48.0-beta.1 (t211u Option B / t213u) F-CH-01 — tap a child's name → their date-wise history.
 * Row: date + topic + tick. Amber notch = late (F-LT-01); no clock times. Ticking here counts on time (F-LT-02).
 * Skip chip on past unticked rows → SKIPPED, immediate, Undo in the toast (F-SK-01). Tap SKIPPED to un-skip.
 */
export function ChildHistorySheet({ name, roll, classLabel, rows, onTick, onSkip, onClose }: Props) {
  const s = historySummary(rows)
  // Toasts (Skip / Undo) sit just above the sheet while it is open, never over its rows (v2 mock fix).
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current, root = document.documentElement
    if (!el) return
    const set = () => root.style.setProperty('--ch-sheet-h', `${Math.round(el.getBoundingClientRect().height)}px`)
    set()
    root.classList.add('ch-open')
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(set) : null
    ro?.observe(el)
    return () => { ro?.disconnect(); root.classList.remove('ch-open'); root.style.removeProperty('--ch-sheet-h') }
  }, [])
  return (
    <>
      <button type="button" className="ch-scrim" aria-label={`Close ${name}'s history`} onClick={onClose} />
      <div ref={ref} className="ch-sheet" role="dialog" aria-modal="true" aria-label={`${name} — history`}>
        <div className="ch-grabber" aria-hidden />
        <div className="ch-head">
          <div className="ch-who">
            <h2>{name}</h2>
            <span className="ch-meta">Roll {roll} · {classLabel}</span>
          </div>
          <button type="button" className="ch-x" data-dialog-close aria-label="Close" onClick={onClose}>✕</button>
        </div>
        <div className="ch-sum" aria-label="Summary">
          <span><b>{s.ticked}</b> ticked</span>
          <span className={s.late ? 'late' : ''}><b>{s.late}</b> late</span>
          <span><b>{s.pending}</b> pending</span>
          {s.skipped ? <span><b>{s.skipped}</b> skipped</span> : null}
        </div>
        <ul className="ch-list">
          {rows.map((r) => (
            <li key={r.date} className={`ch-row${r.skipped ? ' skipped' : ''}${r.late ? ' late' : ''}`} data-date={r.date}>
              <span className="ch-date">
                <b>{r.dayLabel}</b>
                <span>{r.dayNum}</span>
              </span>
              <span className="ch-topic">{r.topic || '—'}</span>
              {r.skipped ? (
                <button type="button" className="ch-skipped" aria-label={`Skipped ${r.dayNum} — tap to un-skip`} onClick={() => onSkip(r.date)}>SKIPPED</button>
              ) : r.canSkip ? (
                <button type="button" className="ch-skip" aria-label={`Skip ${r.dayNum} for ${name}`} onClick={() => onSkip(r.date)}>Skip</button>
              ) : null}
              {r.skipped ? null : (
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={r.set}
                  aria-label={`${r.dayNum} ${r.set ? (r.late ? 'ticked late' : 'ticked on time') : 'not ticked'}`}
                  className={`ch-tick sw-check${r.set ? ' on' : ''}`}
                  onClick={() => onTick(r.date, !r.set)}
                >
                  {r.set ? <CheckMark size={12} /> : null}
                  {r.late ? <span className="late-notch" aria-hidden /> : null}
                </button>
              )}
            </li>
          ))}
          {rows.length ? null : <li className="ch-empty">No dates yet</li>}
        </ul>
        <div className="ch-legend"><span className="late-notch inline" aria-hidden /> late · ticking here counts on time</div>
      </div>
    </>
  )
}
