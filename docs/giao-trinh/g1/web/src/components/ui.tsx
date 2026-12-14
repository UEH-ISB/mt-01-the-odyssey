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
