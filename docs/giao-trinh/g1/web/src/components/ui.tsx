import { useEffect, useRef, type ReactNode } from 'react'
import { AlertTriangle, CircleCheck, CircleHelp, Clock, Inbox, Loader2, X } from 'lucide-react'
import type { Status } from '../lib/types'

export const pct = (x: number) => `${Math.round(x * 100)}%`

export function StatusBadge({ status }: { status: Status }) {
  return status === 'PENDING'
    ? <span className="badge pending"><Clock size={12} aria-hidden /> PENDING</span>
    : <span className="badge approved"><CircleCheck size={12} aria-hidden /> APPROVED</span>
}

/** Nhãn cho giá trị de-bai.md "Cần chốt" còn để ngỏ — bản nháp không tự đặt con số. */
export function OpenTag({ children }: { children: ReactNode }) {
  return <span className="open-tag" title="Chưa chốt — xem PRD §9"><CircleHelp size={12} aria-hidden /> chưa chốt: {children}</span>
}

export function Bar({ value, miss, label }: { value: number; miss?: boolean; label: string }) {
  return (
    <div className={`bar ${miss ? 'miss' : ''}`} role="img" aria-label={`${label}: ${pct(value)}`}>
      <i style={{ width: pct(value) }} />
    </div>
  )
}

export function Segmented<T extends string | number>({ value, onChange, options, label }: {
  value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  )
}

export function Loading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card state" role="status" aria-live="polite">
      <div className="ico"><Loader2 className="spin" aria-hidden /></div>
      <h2>{title}</h2>
      {children}
    </div>
  )
}

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card state">
      <div className="ico"><Inbox aria-hidden /></div>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

export function Failure({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card state error" role="alert">
      <div className="ico"><AlertTriangle aria-hidden /></div>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

export function Modal({ open, onClose, title, children, footer }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; footer: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="modal" onClose={onClose} aria-labelledby="modal-title">
      <div className="modal-head">
        <h2 id="modal-title">{title}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Đóng"><X size={18} /></button>
      </div>
      <div className="modal-body">{children}</div>
      <div className="modal-foot">{footer}</div>
    </dialog>
  )
}

/**
 * Spider chart mức đạt theo ULO (SVG thuần, không thêm thư viện).
 * Vẽ điểm đầu (xám, nét đứt = ngữ cảnh) và điểm cuối (brand) của chuỗi tiến độ; bảng bên cạnh có đủ mọi điểm.
 * ULO chưa có câu đo (null) không được vẽ như 0%: trục mờ, nhãn "0 câu", đa giác nối qua các trục có số liệu.
 */
export function Radar({ axes, series }: {
  axes: { id: string; text: string }[]
  series: { label: string; levels: Record<string, number | null> }[]
}) {
  const S = 340, C = S / 2, R = 112
  const shown = series.length > 1 ? [series[0], series[series.length - 1]] : series
  const ang = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / axes.length
  const at = (i: number, v: number) => [C + R * v * Math.cos(ang(i)), C + R * v * Math.sin(ang(i))]
  const poly = (lv: Record<string, number | null>) =>
    axes.flatMap((a, i) => lv[a.id] === null || lv[a.id] === undefined ? [] : [at(i, lv[a.id]!).join(',')]).join(' ')
  const style = (k: number) => k === shown.length - 1
    ? { stroke: 'var(--brand)', fill: 'rgba(63,81,216,.16)', dash: undefined }
    : { stroke: '#868aa3', fill: 'none', dash: '5 4' }
  const last = shown[shown.length - 1]
  return (
    <figure className="radar">
      <svg viewBox={`0 0 ${S} ${S}`} role="img"
        aria-label={`Mức đạt theo ULO, ${shown.map((s) => s.label).join(' so với ')}. Số liệu đầy đủ ở bảng bên cạnh.`}>
        {[0.25, 0.5, 0.75, 1].map((r) => (
          <polygon key={r} points={axes.map((_, i) => at(i, r).join(',')).join(' ')} fill="none" stroke="var(--line)" />
        ))}
        {axes.map((a, i) => {
          const [x, y] = at(i, 1)
          const [lx, ly] = at(i, 1.22)
          const v = last.levels[a.id]
          return (
            <g key={a.id}>
              <line x1={C} y1={C} x2={x} y2={y} stroke="var(--line)" strokeDasharray={v === null ? '2 3' : undefined} />
              <text x={lx} y={ly} textAnchor={Math.abs(lx - C) < 8 ? 'middle' : lx > C ? 'start' : 'end'} className="radar-axis">
                <tspan x={lx} fontWeight={700}>{a.id}</tspan>
                <tspan x={lx} dy="1.2em" className={v === null ? 'radar-none' : ''}>{v === null || v === undefined ? '0 câu' : `${Math.round(v * 100)}%`}</tspan>
                <title>{a.text}</title>
              </text>
            </g>
          )
        })}
        {shown.map((s, k) => {
          const st = style(k)
          return (
            <g key={s.label}>
              <polygon points={poly(s.levels)} fill={st.fill} stroke={st.stroke} strokeWidth={2} strokeDasharray={st.dash} strokeLinejoin="round" />
              {axes.map((a, i) => {
                const v = s.levels[a.id]
                if (v === null || v === undefined) return null
                const [x, y] = at(i, v)
                return (
                  <g key={a.id}>
                    <circle cx={x} cy={y} r={4.5} fill={k === shown.length - 1 ? 'var(--brand)' : '#fff'} stroke={k === shown.length - 1 ? '#fff' : st.stroke} strokeWidth={2} />
                    <circle cx={x} cy={y} r={12} fill="transparent"><title>{`${s.label} · ${a.id}: ${Math.round(v * 100)}%`}</title></circle>
                  </g>
                )
              })}
            </g>
          )
        })}
      </svg>
      <figcaption className="radar-legend">
        <span className="small muted">Vòng: 25 · 50 · 75 · 100%</span>
          {shown.length > 1 && shown.map((s, k) => (
            <span key={s.label} className="row" style={{ gap: 6 }}>
              <svg width="22" height="10" aria-hidden><line x1="1" y1="5" x2="21" y2="5" stroke={style(k).stroke} strokeWidth="2" strokeDasharray={style(k).dash} /></svg>
              {s.label}
            </span>
          ))}
      </figcaption>
    </figure>
  )
}
