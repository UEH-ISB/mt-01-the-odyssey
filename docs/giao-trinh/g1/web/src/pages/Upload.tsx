import { useEffect, useState } from 'react'
import { AlertTriangle, CircleCheck, Circle, FileText, Layers, Loader2, RotateCcw, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, COURSE } from '../lib/api'
import { useForced } from '../lib/hooks'
import { StatusBadge } from '../components/ui'

const STEPS = ['Đọc syllabus, lấy danh sách ULO và chương', 'Đọc nội dung môn học', 'Sinh câu hỏi trắc nghiệm', 'Gợi ý ULO và trọng số cho từng câu']
const SAMPLE = { syllabus: 'BUS2051-phan-tich-du-lieu.md', content: 'bai-giang-tuan-1-3.pdf' }

type Phase = 'form' | 'loading' | 'done' | 'error'

export default function Upload() {
  const forced = useForced()
  const preset = forced === 'ok' ? 'form' : (forced as Phase)
  const [phase, setPhase] = useState<Phase>(preset)
  const [files, setFiles] = useState(forced === 'ok' ? { syllabus: '', content: '' } : SAMPLE)
  const [step, setStep] = useState(forced === 'loading' ? 2 : 0)
  const [created, setCreated] = useState(10)

  useEffect(() => { setPhase(preset) }, [preset])

  async function run() {
    setPhase('loading')
    setStep(0)
    try {
      for (let i = 0; i < STEPS.length; i++) {
        setStep(i)
        const r = await api.uploadCourse()
        setCreated(r.created)
      }
      setPhase('done')
    } catch {
      setPhase('error')
    }
  }

  const ready = files.syllabus && files.content

  return (
    <div className="stack" style={{ maxWidth: 820 }}>
      <div className="page-head">
        <div>
          <h1>Nộp môn học</h1>
          <p>{COURSE.id} · {COURSE.name}</p>
        </div>
      </div>

      {phase === 'error' && (
        <div className="banner" role="alert">
          <AlertTriangle size={20} aria-hidden />
          <div className="grow">
            <b>Không sinh được test bank.</b> Mô hình trả về 3 câu sai định dạng (thiếu đáp án đúng) nên hệ thống không lưu câu nào.
            Hai file bạn chọn vẫn còn bên dưới.
          </div>
          <button className="btn sm" onClick={run}><RotateCcw size={16} aria-hidden /> Thử lại</button>
        </div>
      )}

      {(phase === 'form' || phase === 'error') && (
        <form className="card stack" onSubmit={(e) => { e.preventDefault(); run() }}>
          <div className="two">
            <Drop id="syllabus" title="Syllabus" hint="Lấy danh sách ULO của môn và cách chia chương"
              value={files.syllabus} onPick={(v) => setFiles({ ...files, syllabus: v })} sample={SAMPLE.syllabus} />
            <Drop id="content" title="Nội dung môn học" hint="Nguồn để sinh câu hỏi và nguồn duy nhất để gợi ý bài đọc"
              value={files.content} onPick={(v) => setFiles({ ...files, content: v })} sample={SAMPLE.content} />
          </div>
          <div className="banner note">
            <Sparkles size={18} aria-hidden />
            <div className="grow">
              Câu hỏi AI sinh ra ở trạng thái <StatusBadge status="PENDING" /> cho tới khi bạn duyệt. Sinh viên chưa thấy gì.
              Chỉ dùng tài liệu được phép chia sẻ; không tải dữ liệu sinh viên thật.
            </div>
          </div>
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className="btn primary" disabled={!ready}><Sparkles size={18} aria-hidden /> Gửi và sinh test bank</button>
          </div>
        </form>
      )}

      {phase === 'loading' && (
        <div className="card state" role="status" aria-live="polite">
          <div className="ico"><Loader2 className="spin" aria-hidden /></div>
          <h2>Đang sinh test bank…</h2>
          <p>Kho 100–150 câu có thể mất vài phút. Bạn có thể ở lại trang này; chưa có gì được gửi tới sinh viên.</p>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s} className={i < step ? 'done' : i === step ? 'now' : ''}>
                {i < step ? <CircleCheck size={18} aria-hidden /> : i === step ? <Loader2 size={18} className="spin" aria-hidden /> : <Circle size={18} aria-hidden />}
                {s}
              </li>
            ))}
          </ol>
        </div>
      )}

      {phase === 'done' && (
        <div className="card state" role="status">
          <div className="ico" style={{ background: 'var(--ok-soft)', color: 'var(--ok)' }}><CircleCheck aria-hidden /></div>
          <h2>Đã sinh {created} câu cho kho đề Chương 3</h2>
          <p>Cả {created} câu đang ở trạng thái <StatusBadge status="PENDING" />. Sinh viên chỉ nhận câu sau khi bạn xem và duyệt.</p>
          <Link className="btn primary" to="/lecturer/test-bank"><Layers size={18} aria-hidden /> Mở test bank để duyệt</Link>
        </div>
      )}
    </div>
  )
}

function Drop({ id, title, hint, value, onPick, sample }: {
  id: string; title: string; hint: string; value: string; onPick: (name: string) => void; sample: string
}) {
  return (
    <div className={`drop ${value ? 'has' : ''}`}>
      <FileText size={22} aria-hidden />
      <label htmlFor={id} style={{ fontWeight: 600 }}>{title}</label>
      <span className="small muted">{hint}</span>
      {value
        ? <span className="row small"><CircleCheck size={16} color="var(--ok)" aria-hidden /> <b>{value}</b> <button type="button" className="btn ghost sm" onClick={() => onPick('')}>Đổi file</button></span>
        : <span className="row">
            <input id={id} type="file" accept=".md,.pdf,.docx" className="small" onChange={(e) => onPick(e.target.files?.[0]?.name ?? '')} />
            <button type="button" className="btn sm" onClick={() => onPick(sample)}>Dùng file mẫu</button>
          </span>}
    </div>
  )
}
