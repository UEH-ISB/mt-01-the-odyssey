import { useState } from 'react'
import { AlertTriangle, ArrowRight, Clock, BookOpen, Check, CircleCheck, TrendingDown, TrendingUp, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { api, ULOS } from '../lib/api'
import { useLoad } from '../lib/hooks'
import type { ProgressPoint, UloResult, Reading } from '../lib/types'
import { Bar, Empty, Failure, Loading, OpenTag, Radar, pct } from '../components/ui'

export default function MyUlo() {
  const { status, data, error, forced, reload } = useLoad(() => Promise.all([api.getMyResults(), api.getRecommendations()]))
  const [read, setRead] = useState(false)
  // Assignment vừa tự nộp vì hết giờ (US19); ?state=auto để xem trạng thái này ở bản nháp.
  const auto = (useLocation().state as { auto?: { answered: number; total: number } } | null)?.auto
    ?? (forced === 'auto' ? { answered: 8, total: 10 } : undefined)
  const head = (
    <div className="page-head">
      <div>
        <h1>Kết quả ULO của tôi</h1>
        <p>Mức đạt theo từng chuẩn đầu ra, tính từ các câu bạn đã nộp.</p>
      </div>
    </div>
  )

  if (status === 'loading') {
    return <>{head}<Loading title="Đang tính mức đạt theo từng ULO…"><p>Hệ thống đang tìm phần cần đọc trong nội dung môn cho ULO còn thiếu.</p></Loading></>
  }
  if (status === 'error') return <>{head}<Failure title="Không tải được kết quả" action={<button className="btn primary" onClick={reload}>Thử lại</button>}>{(error as Error)?.message}</Failure></>

  const [mine, readings] = data!
  if (forced === 'empty' || !mine.results.length) {
    return (
      <>{head}
        <Empty title="Bạn chưa nộp assignment nào" action={<Link className="btn primary" to="/student/assignment">Mở assignment <ArrowRight size={18} aria-hidden /></Link>}>
          Kết quả ULO xuất hiện sau khi bạn nộp assignment đầu tiên.
        </Empty>
      </>
    )
  }

  const missing = mine.results.filter((r) => r.missing)
  const reached = mine.results.length - missing.length

  return (
    <div className="stack">
      {head}

      {auto && (
        <div className="banner note" role="status">
          <Clock size={18} aria-hidden />
          <div className="grow"><b>Đã hết giờ. Bài của bạn đã được nộp tự động</b> với {auto.answered}/{auto.total} câu đã trả lời; {auto.total - auto.answered} câu bỏ trống tính như sai.</div>
        </div>
      )}

      <section className="card hero">
        <div className="stack" style={{ gap: 8 }}>
          <span className="muted">Dựa trên {mine.answered} câu trong {mine.submissions} assignment đã nộp</span>
          <div className="big num">{reached}/{mine.results.length} <span style={{ fontSize: 20, fontWeight: 500 }}>ULO đã đạt</span></div>
          {missing.length > 0
            ? <span>Còn thiếu: <b>{missing.map((r) => r.ulo.id).join(', ')}</b></span>
            : <span>Bạn đã đạt mọi ULO được đo tới lúc này.</span>}
        </div>
        <OpenTag>ngưỡng "đang thiếu"</OpenTag>
      </section>

      <section className="ulo-grid" aria-label="Mức đạt từng ULO">
        {mine.results.map((r) => <UloCard key={r.ulo.id} r={r} />)}
      </section>

      <ProgressTable history={mine.history} />

      {missing.length > 0 && (
        <>
          <h2 style={{ marginTop: 8 }}>Đọc gì để bù</h2>
          {readings.map((r) => <ReadingCard key={r.ulo} r={r} />)}

          <section className="card stack">
            <div>
              <h2>Assignment mới cho {missing.map((r) => r.ulo.id).join(', ')}</h2>
              <p className="muted" style={{ marginTop: 4 }}>
                Chỉ gồm câu giảng viên đã duyệt, ưu tiên câu bạn làm sai. <OpenTag>số câu</OpenTag>
              </p>
            </div>
            <label className="row" style={{ fontWeight: 500 }}>
              <input type="checkbox" className="check" style={{ marginTop: 0 }} checked={read} onChange={(e) => setRead(e.target.checked)} />
              Tôi đã đọc xong phần gợi ý ở trên
            </label>
            <div className="row between">
              <OpenTag>tự xác nhận hay cần kiểm tra?</OpenTag>
              <Link className="btn primary" to="/student/assignment/next" aria-disabled={!read} tabIndex={read ? 0 : -1}>
                Làm assignment mới <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export function UloCard({ r }: { r: UloResult }) {
  const delta = r.prev === null ? 0 : Math.round((r.level - r.prev) * 100)
  return (
    <article className={`card ulo-card ${r.missing ? 'miss' : ''}`}>
      <div className="row between" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
        <div><b>{r.ulo.id}</b><p className="small muted">{r.ulo.text}</p></div>
        {r.missing
          ? <span className="badge miss"><AlertTriangle size={12} aria-hidden /> Đang thiếu</span>
          : <span className="badge ok"><CircleCheck size={12} aria-hidden /> Đạt</span>}
      </div>
      <div className="row">
        <span className="pct num">{pct(r.level)}</span>
        {delta !== 0 && (
          <span className={`delta row ${delta < 0 ? 'down' : ''}`} style={{ gap: 2 }}>
            {delta > 0 ? <TrendingUp size={14} aria-hidden /> : <TrendingDown size={14} aria-hidden />}
            {delta > 0 ? '+' : ''}{delta} điểm so với lần trước
          </span>
        )}
      </div>
      <Bar value={r.level} miss={r.missing} label={r.ulo.id} />
      <details>
        <summary>Vì sao {pct(r.level)}? · {r.trace.length} câu</summary>
        <table className="trace">
          <thead><tr><th scope="col">Câu</th><th scope="col">Kết quả</th><th scope="col">Trọng số</th></tr></thead>
          <tbody>
            {r.trace.map((t) => (
              <tr key={t.qid}>
                <td><b>{t.qid}</b> {t.text}</td>
                <td style={{ whiteSpace: 'nowrap', color: t.correct ? 'var(--ok)' : 'var(--err)', fontWeight: 600 }}>
                  {t.correct ? <><Check size={13} aria-hidden /> Đúng</> : <><X size={13} aria-hidden /> Sai</>}
                </td>
                <td className="num">× {t.weight}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small muted" style={{ marginTop: 8 }}>
          Mức đạt = tổng trọng số các câu đúng ÷ tổng trọng số các câu đo {r.ulo.id}
          {' '}= {r.trace.filter((t) => t.correct).reduce((s, t) => s + t.weight, 0).toFixed(1)} ÷ {r.trace.reduce((s, t) => s + t.weight, 0).toFixed(1)}.
        </p>
      </details>
    </article>
  )
}

function ReadingCard({ r }: { r: Reading }) {
  return (
    <>
      {r.sections.map((s) => (
        <article key={r.ulo + s.id} className="card read">
          <div className="row between">
            <div className="row"><span className="chip">{r.ulo}</span><b>{s.title}</b></div>
            <span className="source"><BookOpen size={13} aria-hidden /> {s.where}</span>
          </div>
          <blockquote>"{s.excerpt}"</blockquote>
          <p className="small muted" style={{ marginTop: 8 }}>Vì bạn làm sai câu {s.because.join(', ')} (đo {r.ulo}), được sinh từ đoạn này.</p>
        </article>
      ))}
      {r.unsourced.length > 0 && (
        <article className="card read none">
          <div className="row"><span className="chip">{r.ulo}</span><b>Chưa có bài đọc để gợi ý cho câu {r.unsourced.join(', ')}</b></div>
          <p style={{ marginTop: 8 }}>
            Nội dung môn chưa có đoạn nào khớp với câu này, nên hệ thống không gợi ý gì thay vì đoán. Hãy hỏi giảng viên phần này.
          </p>
        </article>
      )}
    </>
  )
}

/** Tiến độ từng ULO qua các lần nộp (US15, US18). Mỗi điểm là mức đạt cộng dồn tới lần nộp đó. */
export function ProgressTable({ history }: { history: ProgressPoint[] }) {
  const first = history[0]
  const last = history[history.length - 1]
  return (
    <section className="card stack">
      <div className="row between">
        <h2>Tiến độ qua các lần nộp</h2>
        <span className="row small muted">Mức đạt cộng dồn sau mỗi lần nộp <OpenTag>cộng dồn hay từng lần?</OpenTag></span>
      </div>
      <div className="prog-wrap">
      <Radar axes={ULOS} series={history} />
      <div className="scroll-x">
        <table className="trace prog">
          <thead><tr><th scope="col">ULO</th>{history.map((h) => <th key={h.label} scope="col">{h.label}</th>)}<th scope="col">Thay đổi</th></tr></thead>
          <tbody>
            {ULOS.map((u) => {
              const a = first.levels[u.id]
              const b = last.levels[u.id]
              const d = a === null || b === null || history.length < 2 ? null : Math.round((b - a) * 100)
              return (
                <tr key={u.id}>
                  <td><b>{u.id}</b> <span className="small muted">{u.text}</span></td>
                  {history.map((h) => <td key={h.label} className="num">{h.levels[u.id] === null ? <span className="muted">0 câu</span> : pct(h.levels[u.id]!)}</td>)}
                  <td className="num">{d === null ? <span className="muted">—</span> : d === 0 ? <span className="muted">không đổi</span>
                    : <span className={`delta row ${d < 0 ? 'down' : ''}`} style={{ gap: 2 }}>{d >= 0 ? <TrendingUp size={14} aria-hidden /> : <TrendingDown size={14} aria-hidden />}{d > 0 ? '+' : ''}{d} điểm</span>}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      </div>
    </section>
  )
}
