import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AlertTriangle, BookOpen, Check, CircleCheck, Sparkles, UploadCloud } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, COURSE, ULOS, SECTIONS, SESSIONS } from '../lib/api'
import { useLoad } from '../lib/hooks'
import type { Question, Status } from '../lib/types'
import { Empty, Failure, Loading, Modal, OpenTag, Segmented, StatusBadge } from '../components/ui'

const where = (id: string | null) => SECTIONS.find((s) => s.id === id)?.where
const sum = (q: Question) => Object.values(q.ulos).reduce((a, b) => a + b, 0)

export default function TestBank() {
  const { status, data, error, forced, reload } = useLoad(() => api.getQuestions(), [], false)
  const [qs, setQs] = useState<Question[]>([])
  const [session, setSession] = useState(0)
  const [filter, setFilter] = useState<'ALL' | Status>('PENDING')
  const [ulo, setUlo] = useState('')
  const [section, setSection] = useState('')
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [asking, setAsking] = useState<string[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const demoOpened = useRef(false)

  useEffect(() => { if (data) setQs(data) }, [data])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 4000)
    return () => clearTimeout(t)
  }, [toast])
  // ?state=confirm mở sẵn hộp thoại xác nhận để chụp màn hình Gate 1 số 3
  useEffect(() => {
    if (forced === 'confirm' && qs.length && !demoOpened.current) {
      demoOpened.current = true
      setAsking(qs.filter((q) => q.status === 'PENDING').slice(0, 2).map((q) => q.id))
    }
  }, [forced, qs])

  const stats = useMemo(() => {
    const done = qs.filter((q) => q.status === 'APPROVED')
    const cover = ULOS.map((p) => ({ id: p.id, text: p.text, n: done.filter((q) => q.ulos[p.id]).length }))
    return { total: qs.length, pending: qs.length - done.length, approved: done.length, cover, gaps: cover.filter((c) => !c.n) }
  }, [qs])

  if (status === 'loading') return <><Head /><Loading title="Đang tải test bank…" /></>
  if (status === 'error') {
    return <><Head /><Failure title="Không tải được test bank" action={<button className="btn primary" onClick={reload}>Thử lại</button>}>{(error as Error)?.message}</Failure></>
  }
  if (forced === 'empty' || !data?.length) {
    return (
      <><Head />
        <Empty title="Chưa có môn học nào" action={<Link className="btn primary" to="/lecturer/upload"><UploadCloud size={18} aria-hidden /> Nộp môn học</Link>}>
          Tải syllabus và nội dung môn lên, hệ thống sẽ sinh câu hỏi gắn ULO để bạn duyệt.
        </Empty>
      </>
    )
  }

  const list = qs.filter((q) => (!session || q.session === session) && (filter === 'ALL' || q.status === filter)
    && (!ulo || q.ulos[ulo] !== undefined) && (!section || q.source === section))
  const pendingShown = list.filter((q) => q.status === 'PENDING')
  const allPicked = pendingShown.length > 0 && pendingShown.every((q) => picked.has(q.id))

  const toggle = (id: string) => setPicked((old) => {
    const next = new Set(old)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  })

  async function setWeight(id: string, ulo: string, weight: number) {
    setQs((old) => old.map((q) => (q.id === id ? { ...q, ulos: { ...q.ulos, [ulo]: weight } } : q)))
    await api.updateWeight(id, ulo, weight).catch((e) => setToast((e as Error).message))
  }

  async function approve() {
    if (!asking) return
    setBusy(true)
    try {
      await api.approveQuestions(asking)
      setQs((old) => old.map((q) => (asking.includes(q.id) ? { ...q, status: 'APPROVED' } : q)))
      setPicked(new Set())
      setToast(`Đã duyệt ${asking.length} câu. Sinh viên sẽ nhận các câu này trong assignment.`)
      setAsking(null)
    } catch (e) {
      setToast((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const asked = qs.filter((q) => asking?.includes(q.id))

  return (
    <div className="stack">
      <Head action={<Link className="btn" to="/lecturer/upload"><UploadCloud size={18} aria-hidden /> Nộp nội dung mới</Link>} />

      {forced === 'error' && (
        <div className="banner" role="alert">
          <AlertTriangle size={18} aria-hidden />
          <div className="grow"><b>Không lưu được trọng số của câu 2.11.</b> Mất kết nối tới server. Giá trị bạn nhập vẫn còn trên trang.</div>
          <button className="btn sm">Lưu lại</button>
        </div>
      )}

      <section className="stats" aria-label="Tổng quan test bank">
        <div className="card stat"><span className="muted small">Câu trong kho đề</span><div className="v num">{stats.total}</div></div>
        <div className="card stat warn"><span className="muted small">Chờ duyệt</span><div className="v num">{stats.pending}</div></div>
        <div className="card stat good"><span className="muted small">Đã duyệt</span><div className="v num">{stats.approved}</div></div>
        <div className={`card stat ${stats.gaps.length ? 'bad' : 'good'}`}>
          <span className="muted small">ULO chưa có câu đã duyệt</span>
          <div className="v num">{stats.gaps.length}<span className="small muted"> / {ULOS.length}</span></div>
        </div>
      </section>

      <section className="card">
        <div className="row between">
          <h2>Độ phủ ULO của các câu đã duyệt</h2>
          <span className="small muted">Một câu có thể đo nhiều ULO</span>
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          {stats.cover.map((c) => (
            <span key={c.id} className={`chip ${c.n ? '' : 'zero'}`} title={c.text}>
              {c.n ? <Check size={14} aria-hidden /> : <AlertTriangle size={14} aria-hidden />} {c.id} · {c.n} câu
            </span>
          ))}
        </div>
        {stats.gaps.length > 0 && (
          <p className="small muted" style={{ marginTop: 10 }}>
            {stats.gaps.map((g) => g.id).join(', ')} chưa có câu nào đo. Sinh viên sẽ không có kết quả cho ULO này.
          </p>
        )}
      </section>

      <div className="toolbar">
        <Segmented label="Chương" value={session} onChange={(v) => { setSession(v); setSection('') }}
          options={[{ value: 0, label: 'Tất cả chương' }, ...SESSIONS.map((s) => ({ value: s.id, label: `Chương ${s.id}` }))]} />
        <span className="row">
          <select className="select" aria-label="Lọc theo ULO" value={ulo} onChange={(e) => setUlo(e.target.value)}>
            <option value="">Mọi ULO</option>
            {ULOS.map((u) => <option key={u.id} value={u.id}>{u.id}</option>)}
          </select>
          <select className="select" aria-label="Lọc theo mục nội dung" value={section} onChange={(e) => setSection(e.target.value)}>
            <option value="">Mọi mục nội dung</option>
            {SECTIONS.filter((x) => !session || x.session === session).map((x) => <option key={x.id} value={x.id}>Mục {x.id} · {x.title}</option>)}
          </select>
        </span>
        <Segmented label="Trạng thái" value={filter} onChange={setFilter}
          options={[{ value: 'ALL', label: 'Tất cả' }, { value: 'PENDING', label: 'Chờ duyệt' }, { value: 'APPROVED', label: 'Đã duyệt' }]} />
      </div>

      <div className="row between">
        <label className="row small" style={{ fontWeight: 500 }}>
          <input type="checkbox" className="check" style={{ marginTop: 0 }} checked={allPicked} disabled={!pendingShown.length}
            onChange={() => setPicked(allPicked ? new Set() : new Set(pendingShown.map((q) => q.id)))} />
          Chọn {pendingShown.length} câu đang chờ duyệt
        </label>
        <span className="small muted row"><Sparkles size={14} aria-hidden /> Trọng số do AI gợi ý, chỉ có hiệu lực sau khi bạn duyệt. <OpenTag>tổng có buộc bằng 1?</OpenTag></span>
      </div>

      {!list.length && <Empty title="Không có câu nào khớp bộ lọc">Đổi chương, trạng thái, ULO hoặc mục nội dung để xem câu khác.</Empty>}

      {list.map((q) => {
        const pending = q.status === 'PENDING'
        return (
          <article key={q.id} className={`card qcard ${picked.has(q.id) ? 'sel' : ''}`}>
            {pending
              ? <input type="checkbox" checked={picked.has(q.id)} onChange={() => toggle(q.id)} aria-label={`Chọn câu ${q.id}`} />
              : <CircleCheck size={20} color="var(--ok)" style={{ marginTop: 3 }} aria-hidden />}
            <div>
              <div className="row">
                <span className="qid">Câu {q.id}</span>
                <StatusBadge status={q.status} />
                {where(q.source)
                  ? <span className="source"><BookOpen size={13} aria-hidden /> {where(q.source)}</span>
                  : <span className="source"><AlertTriangle size={13} aria-hidden /> Không có đoạn nội dung khớp</span>}
              </div>
              <p className="qtext">{q.text}</p>
              <details>
                <summary>Xem 4 lựa chọn · đáp án: {q.options[q.answer]}</summary>
                <ul className="opts">
                  {q.options.map((o, i) => (
                    <li key={o} className={i === q.answer ? 'right' : ''}>{i === q.answer ? <Check size={14} aria-hidden /> : <span style={{ width: 14 }} />}{'ABCD'[i]}. {o}</li>
                  ))}
                </ul>
              </details>
              <div className="weights">
                {Object.entries(q.ulos).map(([ulo, w]) => pending ? (
                  <label key={ulo} className="weight">{ulo}
                    <input type="number" min={0} max={1} step={0.1} value={w} aria-label={`Trọng số ${ulo} của câu ${q.id}`}
                      onChange={(e) => setWeight(q.id, ulo, Number(e.target.value))} />
                  </label>
                ) : <span key={ulo} className="weight locked">{ulo} × {w}</span>)}
                <span className="small muted num">Tổng {sum(q).toFixed(1)}</span>
              </div>
            </div>
            <div className="act">{pending && <button className="btn sm" onClick={() => setAsking([q.id])}>Duyệt</button>}</div>
          </article>
        )
      })}

      {picked.size > 0 && (
        <div className="bulk" role="region" aria-label="Thao tác với các câu đã chọn">
          <span>Đã chọn <b>{picked.size}</b> câu</span>
          <span className="row">
            <button className="btn ghost sm" onClick={() => setPicked(new Set())}>Bỏ chọn</button>
            <button className="btn primary sm" onClick={() => setAsking([...picked])}>Duyệt {picked.size} câu</button>
          </span>
        </div>
      )}

      <Modal open={!!asking} onClose={() => setAsking(null)} title={`Duyệt ${asked.length} câu hỏi?`}
        footer={<>
          <button className="btn" onClick={() => setAsking(null)}>Huỷ</button>
          <button className="btn primary" onClick={approve} disabled={busy}>{busy ? 'Đang duyệt…' : `Duyệt ${asked.length} câu`}</button>
        </>}>
        {asked.map((q) => (
          <div key={q.id} className="card" style={{ padding: 14, boxShadow: 'none' }}>
            <span className="qid">Câu {q.id}</span>
            <p style={{ fontWeight: 500 }}>{q.text}</p>
            <p className="small muted">Đáp án đúng: {q.options[q.answer]}</p>
            <div className="weights">{Object.entries(q.ulos).map(([p, w]) => <span key={p} className="weight locked">{p} × {w}</span>)}</div>
          </div>
        ))}
        <div className="banner note">
          <AlertTriangle size={18} aria-hidden />
          <div className="grow"><b>Sau khi duyệt, sinh viên sẽ nhận các câu này trong assignment</b> và mức đạt ULO được tính theo trọng số trên. Câu đã duyệt không sửa được trọng số.</div>
        </div>
      </Modal>

      {toast && <div className="toast" role="status"><CircleCheck size={18} aria-hidden /> {toast}</div>}
    </div>
  )
}

function Head({ action }: { action?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <h1>Test bank</h1>
        <p>{COURSE.id} · {COURSE.name}</p>
      </div>
      {action}
    </div>
  )
}
