import { Link } from 'react-router-dom'
import { api, COURSE, PLOS } from '../lib/api'
import { useLoad } from '../lib/hooks'
import { Bar, Empty, Failure, Loading, pct } from '../components/ui'

// Thang màu 5 bậc cho ô nhiệt; số % luôn hiện kèm nên không phụ thuộc vào màu.
const heat = (v: number) => {
  const steps = [['#fbd9d3', '#7a1a0d'], ['#fde8c8', '#6b4300'], ['#fdf3c4', '#5c4a00'], ['#d9f0e3', '#0b5c40'], ['#b5e3cc', '#0b5c40']]
  const [background, color] = steps[Math.min(4, Math.floor(v * 5))]
  return { background, color }
}

export default function ClassResults() {
  const { status, data, error, forced, reload } = useLoad(() => api.getClassResults())
  const head = (
    <div className="page-head">
      <div>
        <h1>Kết quả lớp</h1>
        <p>{COURSE.id} · chỉ lớp của bạn · sau Session 1</p>
      </div>
    </div>
  )

  if (status === 'loading') return <>{head}<Loading title="Đang tải kết quả lớp…" /></>
  if (status === 'error') return <>{head}<Failure title="Không tải được kết quả lớp" action={<button className="btn primary" onClick={reload}>Thử lại</button>}>{(error as Error)?.message}</Failure></>
  if (forced === 'empty' || !data?.students.length) {
    return (
      <>{head}
        <Empty title="Chưa có sinh viên nào nộp bài" action={<Link className="btn" to="/lecturer/test-bank">Mở test bank</Link>}>
          Kết quả xuất hiện khi sinh viên nộp assignment đầu tiên. Assignment chỉ mở khi session có đủ câu đã duyệt.
        </Empty>
      </>
    )
  }

  const avg = data.plos.map((p) => ({ p, v: data.students.reduce((s, x) => s + x.levels[p], 0) / data.students.length }))
  const weakest = [...avg].sort((a, b) => a.v - b.v)[0]

  return (
    <div className="stack">
      {head}
      <section className="card stack">
        <div className="row between">
          <h2>Trung bình lớp theo PLO</h2>
          <span className="badge miss">Thấp nhất: {weakest.p} · {pct(weakest.v)}</span>
        </div>
        {avg.map(({ p, v }) => (
          <div key={p}>
            <div className="row between small"><span><b>{p}</b> · {PLOS.find((x) => x.id === p)?.text}</span><b className="num">{pct(v)}</b></div>
            <Bar value={v} label={`${p} trung bình lớp`} />
          </div>
        ))}
      </section>

      <section className="card">
        <h2>Từng sinh viên</h2>
        <p className="small muted" style={{ marginBottom: 12 }}>{data.students.length} sinh viên (tên giả lập). Ô càng đỏ, mức đạt càng thấp.</p>
        <div className="scroll-x">
          <table className="heat">
            <thead><tr><th scope="col">Sinh viên</th>{data.plos.map((p) => <th key={p} scope="col">{p}</th>)}</tr></thead>
            <tbody>
              {data.students.map((s) => (
                <tr key={s.name}>
                  <td>{s.name}</td>
                  {data.plos.map((p) => <td key={p} style={heat(s.levels[p])}>{pct(s.levels[p])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
