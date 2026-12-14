import { useState } from 'react'
import { AlertTriangle, ArrowRight, BookOpen, Check, CircleCheck, TrendingDown, TrendingUp, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useLoad } from '../lib/hooks'
import type { PloResult, Reading } from '../lib/types'
import { Bar, Empty, Failure, Loading, OpenTag, pct } from '../components/ui'

export default function MyPlo() {
  const { status, data, error, forced, reload } = useLoad(() => Promise.all([api.getMyResults(), api.getRecommendations()]))
  const [read, setRead] = useState(false)
  const head = (
    <div className="page-head">
      <div>
        <h1>Kết quả PLO của tôi</h1>
        <p>Mức đạt theo từng chuẩn đầu ra, tính từ các câu bạn đã nộp.</p>
      </div>
    </div>
  )

  if (status === 'loading') {
    return <>{head}<Loading title="Đang tính mức đạt theo từng PLO…"><p>Hệ thống đang tìm phần cần đọc trong nội dung môn cho PLO còn thiếu.</p></Loading></>
  }
  if (status === 'error') return <>{head}<Failure title="Không tải được kết quả" action={<button className="btn primary" onClick={reload}>Thử lại</button>}>{(error as Error)?.message}</Failure></>

  const [mine, readings] = data!
  if (forced === 'empty' || !mine.results.length) {
    return (
      <>{head}
        <Empty title="Bạn chưa nộp assignment nào" action={<Link className="btn primary" to="/student/assignment">Mở assignment <ArrowRight size={18} aria-hidden /></Link>}>
          Kết quả PLO xuất hiện sau khi bạn nộp assignment đầu tiên.
        </Empty>
      </>
    )
  }

  const missing = mine.results.filter((r) => r.missing)
  const reached = mine.results.length - missing.length

  return (
    <div className="stack">
      {head}

      <section className="card hero">
        <div className="stack" style={{ gap: 8 }}>
          <span className="muted">Dựa trên {mine.answered} câu trong {mine.submissions} assignment đã nộp</span>
          <div className="big num">{reached}/{mine.results.length} <span style={{ fontSize: 20, fontWeight: 500 }}>PLO đã đạt</span></div>
          {missing.length > 0
            ? <span>Còn thiếu: <b>{missing.map((r) => r.plo.id).join(', ')}</b></span>
            : <span>Bạn đã đạt mọi PLO được đo tới lúc này.</span>}
        </div>
        <OpenTag>ngưỡng "đang thiếu"</OpenTag>
      </section>

      <section className="plo-grid" aria-label="Mức đạt từng PLO">
        {mine.results.map((r) => <PloCard key={r.plo.id} r={r} />)}
      </section>

      {missing.length > 0 && (
        <>
          <h2 style={{ marginTop: 8 }}>Đọc gì để bù</h2>
          {readings.map((r) => <ReadingCard key={r.plo} r={r} />)}

          <section className="card stack">
            <div>
              <h2>Assignment mới cho {missing.map((r) => r.plo.id).join(', ')}</h2>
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

function PloCard({ r }: { r: PloResult }) {
  const delta = r.prev === null ? 0 : Math.round((r.level - r.prev) * 100)
  return (
    <article className={`card plo-card ${r.missing ? 'miss' : ''}`}>
      <div className="row between" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
        <div><b>{r.plo.id}</b><p className="small muted">{r.plo.text}</p></div>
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
      <Bar value={r.level} miss={r.missing} label={r.plo.id} />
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
          Mức đạt = tổng trọng số các câu đúng ÷ tổng trọng số các câu đo {r.plo.id}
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
        <article key={r.plo + s.id} className="card read">
          <div className="row between">
            <div className="row"><span className="chip">{r.plo}</span><b>{s.title}</b></div>
            <span className="source"><BookOpen size={13} aria-hidden /> {s.where}</span>
          </div>
          <blockquote>"{s.excerpt}"</blockquote>
          <p className="small muted" style={{ marginTop: 8 }}>Vì bạn làm sai câu {s.because.join(', ')} (đo {r.plo}), được sinh từ đoạn này.</p>
        </article>
      ))}
      {r.unsourced.length > 0 && (
        <article className="card read none">
          <div className="row"><span className="chip">{r.plo}</span><b>Chưa có bài đọc để gợi ý cho câu {r.unsourced.join(', ')}</b></div>
          <p style={{ marginTop: 8 }}>
            Nội dung môn chưa có đoạn nào khớp với câu này, nên hệ thống không gợi ý gì thay vì đoán. Hãy hỏi giảng viên phần này.
          </p>
        </article>
      )}
    </>
  )
}
