import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { api, COURSE, ULOS } from '../lib/api'
import { useLoad } from '../lib/hooks'
import { Empty, Failure, Loading, OpenTag, Radar, Segmented, pct } from '../components/ui'
import { ProgressTable, UloCard } from './MyUlo'

// Thang màu 5 bậc cho ô nhiệt; số % luôn hiện kèm nên không phụ thuộc vào màu.
const heat = (v: number) => {
  const steps = [['#fbd9d3', '#7a1a0d'], ['#fde8c8', '#6b4300'], ['#fdf3c4', '#5c4a00'], ['#d9f0e3', '#0b5c40'], ['#b5e3cc', '#0b5c40']]
  const [background, color] = steps[Math.min(4, Math.floor(v * 5))]
  return { background, color }
}

export default function ClassResults() {
  const { status, data, error, forced, reload } = useLoad(() => api.getClassResults())
  const [ulo, setUlo] = useState('ALL')
  const head = (
    <div className="page-head">
      <div>
        <h1>Kết quả lớp</h1>
        <p>{COURSE.id} · chỉ lớp của bạn · tiến độ ULO qua các session</p>
      </div>
    </div>
  )

  if (status === 'loading') return <>{head}<Loading title="Đang tải kết quả lớp…" /></>
  if (status === 'error') return <>{head}<Failure title="Không tải được kết quả lớp" action={<button className="btn primary" onClick={reload}>Thử lại</button>}>{(error as Error)?.message}</Failure></>
  if (forced === 'empty' || !data?.history.length) {
    return (
      <>{head}
        <Empty title="Chưa có sinh viên nào nộp bài" action={<Link className="btn" to="/lecturer/test-bank">Mở test bank</Link>}>
          Kết quả xuất hiện khi sinh viên nộp assignment đầu tiên. Assignment chỉ mở khi kho của chương có đủ câu đã duyệt.
        </Empty>
      </>
    )
  }

  const last = data.history[data.history.length - 1]
  const shown = data.students.filter((s) => ulo === 'ALL' || s.missing.includes(ulo))

  return (
    <div className="stack">
      {head}

      <section className="card stack">
        <div className="row between">
          <h2>Tiến độ ULO của lớp</h2>
          <span className="row small muted">Trung bình lớp, cộng dồn tới hết mỗi session <OpenTag>cộng dồn hay từng lần?</OpenTag></span>
        </div>
        <div className="prog-wrap">
        <Radar axes={ULOS} series={data.history} />
        <div className="scroll-x">
          <table className="trace prog">
            <thead>
              <tr><th scope="col">ULO</th>{data.history.map((h) => <th key={h.label} scope="col">{h.label}</th>)}<th scope="col">Đang thiếu</th></tr>
            </thead>
            <tbody>
              {data.ulos.map((u) => (
                <tr key={u}>
                  <td><b>{u}</b> <span className="small muted">{ULOS.find((x) => x.id === u)?.text}</span></td>
                  {data.history.map((h) => <td key={h.label} className="num">{h.levels[u] === null ? <span className="muted">0 câu</span> : pct(h.levels[u]!)}</td>)}
                  <td className="num">{last.levels[u] === null ? '—' : `${last.missing[u]}/${data.students.length} SV`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </div>
        <p className="small muted">"0 câu": chưa có câu đã duyệt nào đo ULO này, nên không có mức đạt (không phải 0%).</p>
      </section>

      <section className="card stack">
        <div className="row between">
          <h2>Sinh viên đang thiếu</h2>
          <OpenTag>ngưỡng "đang thiếu"</OpenTag>
        </div>
        <Segmented label="Lọc theo ULO" value={ulo} onChange={setUlo}
          options={[{ value: 'ALL', label: 'Tất cả' }, ...data.ulos.map((u) => ({ value: u, label: u }))]} />
        <p className="small muted">{shown.length} / {data.students.length} sinh viên (tên giả lập){ulo !== 'ALL' && ` đang thiếu ${ulo}`}. Ô càng đỏ, mức đạt càng thấp.</p>
        {shown.length === 0
          ? <p>Không sinh viên nào đang thiếu {ulo}.</p>
          : (
            <div className="scroll-x">
              <table className="heat">
                <thead>
                  <tr><th scope="col">Sinh viên</th>{data.ulos.map((u) => <th key={u} scope="col">{u}</th>)}<th scope="col">Bù đã làm</th><th scope="col">Đã đọc</th><th scope="col"><span className="sr-only">Chi tiết</span></th></tr>
                </thead>
                <tbody>
                  {shown.map((s) => (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      {data.ulos.map((u) => s.levels[u] === null
                        ? <td key={u} className="muted">—</td>
                        : <td key={u} style={heat(s.levels[u]!)}>{pct(s.levels[u]!)}</td>)}
                      <td className="num">{s.bu}</td>
                      <td>{s.read ? <><Check size={14} aria-hidden /> Có</> : <><X size={14} aria-hidden /> Chưa</>}</td>
                      <td><Link className="btn ghost sm" to={`/lecturer/results/${s.id}`}>Tiến độ <ArrowRight size={14} aria-hidden /></Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </section>
    </div>
  )
}

/** Giảng viên mở tiến độ một sinh viên: thấy đúng những gì sinh viên đó thấy. */
export function StudentProgress() {
  const { id = '' } = useParams()
  const { status, data, error, reload } = useLoad(() => api.getStudentResults(id), [id])
  const back = <div><Link className="btn ghost sm" to="/lecturer/results"><ArrowLeft size={16} aria-hidden /> Kết quả lớp</Link></div>

  if (status === 'loading') return <div className="stack">{back}<Loading title="Đang tải tiến độ…" /></div>
  if (status === 'error' || !data) {
    const forbidden = (error as { status?: number })?.status === 403
    return (
      <div className="stack">{back}
        <Failure title={forbidden ? '403 · Không xem được sinh viên này' : 'Không tải được tiến độ'}
          action={forbidden ? undefined : <button className="btn primary" onClick={reload}>Thử lại</button>}>
          {(error as Error)?.message} {forbidden && 'Không có dữ liệu nào bị thay đổi.'}
        </Failure>
      </div>
    )
  }

  return (
    <div className="stack">
      {back}
      <div className="page-head">
        <div>
          <h1>Tiến độ · {data.name}</h1>
          <p>Dựa trên {data.answered} câu trong {data.submissions} assignment đã nộp · cùng màn hình sinh viên thấy</p>
        </div>
      </div>
      <ProgressTable history={data.history} />
      <section className="ulo-grid" aria-label="Mức đạt từng ULO">
        {data.results.map((r) => <UloCard key={r.ulo.id} r={r} />)}
      </section>
    </div>
  )
}
