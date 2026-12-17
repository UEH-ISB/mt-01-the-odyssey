import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, ArrowLeft, ArrowRight, CircleCheck, Clock, Send } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError } from '../lib/api'
import { useLoad } from '../lib/hooks'
import { Empty, Failure, Loading, Modal, OpenTag } from '../components/ui'
import { DRAFT_MINUTES } from '../lib/api'

const WAITING = 'Giảng viên chưa duyệt đủ câu hỏi cho session này. Khi duyệt xong, assignment sẽ hiện ở đây. Bạn chưa cần làm gì.'

/** Danh sách assignment theo session. */
export function AssignmentList() {
  const { status, data, error, forced, reload } = useLoad(() => api.getSessions())
  const head = (
    <div className="page-head">
      <div>
        <h1>Assignment</h1>
        <p>Mỗi session một bài 10 câu, rút từ kho câu giảng viên đã duyệt của chương.</p>
      </div>
    </div>
  )

  if (status === 'loading') return <>{head}<Loading title="Đang tải assignment…" /></>
  if (status === 'error') return <>{head}<Failure title="Không tải được assignment" action={<button className="btn primary" onClick={reload}>Thử lại</button>}>{(error as Error)?.message}</Failure></>

  const sessions = forced === 'empty' ? data!.map((s) => ({ ...s, state: 'waiting' as const })) : data!
  if (sessions.every((s) => s.state === 'waiting')) {
    return <>{head}<Empty title="Chưa có câu hỏi nào được duyệt">{WAITING}</Empty></>
  }

  return (
    <div className="stack">
      {head}
      {sessions.map((s) => (
        <article key={s.id} className="card scard">
          <div>
            <span className="small muted">Session {s.id}</span>
            <h2>{s.title}</h2>
            {s.state === 'waiting' && <p className="small muted" style={{ marginTop: 4, maxWidth: '60ch' }}>{WAITING}</p>}
          </div>
          {s.state === 'submitted' && <span className="row"><span className="badge ok"><CircleCheck size={12} aria-hidden /> Đã nộp</span><Link className="btn sm" to="/student/results">Xem kết quả ULO</Link></span>}
          {s.state === 'ready' && <Link className="btn primary" to={`/student/assignment/${s.id}`}>Bắt đầu · 10 câu · {DRAFT_MINUTES} phút <ArrowRight size={18} aria-hidden /></Link>}
          {s.state === 'waiting' && <span className="badge pending"><Clock size={12} aria-hidden /> Chờ giảng viên duyệt</span>}
        </article>
      ))}
    </div>
  )
}

/** Làm một assignment: từng câu một, xác nhận trước khi nộp. */
export function AssignmentRun() {
  const { key = '' } = useParams()
  const navigate = useNavigate()
  const { status, data, error, forced, reload } = useLoad(() => api.getAssignment(key), [key], false)
  const [at, setAt] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [asking, setAsking] = useState(false)
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(forced === 'error')
  const demoOpened = useRef(false)
  const [now, setNow] = useState(Date.now())
  const autoSent = useRef(false)
  // Bản nháp: ?state=warn còn ~2 phút, ?state=timeout còn vài giây để xem tự nộp.
  const deadline = useRef(0)
  if (data && !deadline.current) {
    deadline.current = forced === 'warn' ? Date.now() + 100_000 : forced === 'timeout' ? Date.now() + 4_000 : data.deadline
  }
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (forced === 'confirm' && data && !demoOpened.current) {
      demoOpened.current = true
      setAnswers(Object.fromEntries(data.questions.slice(0, 8).map((q, i) => [q.id, i % 4])))
      setAsking(true)
    }
  }, [forced, data])

  const back = <Link className="btn ghost sm" to="/student/assignment"><ArrowLeft size={16} aria-hidden /> Tất cả assignment</Link>

  if (status === 'loading') return <div className="quiz">{back}<Loading title="Đang tải assignment…" /></div>
  if (forced === 'empty' || (error as ApiError)?.code === 'NO_APPROVED') {
    return <div className="quiz">{back}<Empty title="Chưa có câu hỏi nào được duyệt">{WAITING}</Empty></div>
  }
  if (status === 'error' || !data) return <div className="quiz">{back}<Failure title="Không tải được assignment" action={<button className="btn primary" onClick={reload}>Thử lại</button>}>{(error as Error)?.message}</Failure></div>
  if (sending) {
    return <div className="quiz"><Loading title="Đang tính mức đạt theo từng ULO…"><p>Hệ thống đang chấm bài và tìm phần cần đọc cho ULO còn thiếu.</p></Loading></div>
  }

  const qs = data.questions
  const q = qs[at]
  const done = qs.filter((x) => answers[x.id] !== undefined).length
  const left = qs.length - done
  const remain = Math.max(0, Math.ceil((deadline.current - now) / 1000))
  const clock = `${String(Math.floor(remain / 60)).padStart(2, '0')}:${String(remain % 60).padStart(2, '0')}`

  // Hết giờ: tự nộp, không qua hộp xác nhận (US19).
  if (remain === 0 && !autoSent.current && !sending) {
    autoSent.current = true
    queueMicrotask(() => submit(true))
  }

  async function submit(auto = false) {
    setAsking(false)
    setSending(true)
    setFailed(false)
    try {
      await api.submitAssignment(key, qs.map((x) => x.id), answers)
      navigate('/student/results', auto ? { state: { auto: { answered: done, total: qs.length } } } : undefined)
    } catch {
      setFailed(true)
      setSending(false)
    }
  }

  return (
    <div className="quiz">
      <div className="row between">{back}
        <span className="row">
          <span className="small muted num">Đã trả lời {done}/{qs.length}</span>
          <span className={`timer num ${remain <= 120 ? 'low' : ''}`} role="timer" aria-label={`Còn ${clock}`}><Clock size={14} aria-hidden /> {clock}</span>
        </span>
      </div>
      <div>
        <h1>{data.title}</h1>
        <p className="muted row" style={{ marginTop: 4 }}>
          {data.focus.length > 0 && <>Tập trung vào {data.focus.join(', ')} · </>}
          {qs.length} câu rút từ kho {data.poolSize} câu đã duyệt · {data.minutes} phút <OpenTag>số phút, cách rút câu</OpenTag>
        </p>
      </div>

      {remain > 0 && remain <= 120 && (
        <div className="banner" role="alert">
          <Clock size={18} aria-hidden />
          <div className="grow"><b>Còn {Math.ceil(remain / 60)} phút.</b> Hết giờ, bài sẽ được nộp với các câu bạn đã trả lời.</div>
        </div>
      )}

      {failed && (
        <div className="banner" role="alert">
          <AlertTriangle size={18} aria-hidden />
          <div className="grow"><b>Chưa nộp được bài.</b> Mất kết nối tới server. Câu trả lời của bạn vẫn còn trên trang.</div>
          <button className="btn sm" onClick={() => setAsking(true)}>Nộp lại</button>
        </div>
      )}

      <nav className="dots" aria-label="Chuyển câu hỏi">
        {qs.map((x, i) => (
          <button key={x.id} className={answers[x.id] !== undefined ? 'done' : ''} aria-current={i === at}
            aria-label={`Câu ${i + 1}${answers[x.id] !== undefined ? ', đã trả lời' : ''}`} onClick={() => setAt(i)}>{i + 1}</button>
        ))}
      </nav>

      <section className="card">
        <div className="row between">
          <span className="qid">Câu {at + 1} / {qs.length}</span>
          <span className="row">{Object.keys(q.ulos).map((p) => <span key={p} className="chip">{p}</span>)}</span>
        </div>
        <fieldset className="answers">
          <legend className="qtext" style={{ padding: 0 }}>{q.text}</legend>
          {q.options.map((o, i) => (
            <label key={o} className="answer">
              <input type="radio" name={q.id} checked={answers[q.id] === i} onChange={() => setAnswers({ ...answers, [q.id]: i })} />
              <span className="letter" aria-hidden>{'ABCD'[i]}</span>
              <span>{o}</span>
            </label>
          ))}
        </fieldset>
      </section>

      <div className="row between">
        <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}><ArrowLeft size={18} aria-hidden /> Câu trước</button>
        {at < qs.length - 1
          ? <button className="btn primary" onClick={() => setAt(at + 1)}>Câu sau <ArrowRight size={18} aria-hidden /></button>
          : <button className="btn primary" onClick={() => setAsking(true)}><Send size={18} aria-hidden /> Nộp bài</button>}
      </div>
      {at < qs.length - 1 && <button className="btn ghost sm" style={{ justifySelf: 'center' }} onClick={() => setAsking(true)}>Nộp bài ngay</button>}

      <Modal open={asking} onClose={() => setAsking(false)} title="Nộp bài?"
        footer={<>
          <button className="btn" onClick={() => setAsking(false)}>Làm tiếp</button>
          <button className="btn primary" onClick={() => submit()}><Send size={18} aria-hidden /> Nộp bài</button>
        </>}>
        {left > 0
          ? <div className="banner"><AlertTriangle size={18} aria-hidden /><div className="grow"><b>Bạn còn {left} câu chưa trả lời</b> (câu {qs.map((x, i) => answers[x.id] === undefined ? i + 1 : 0).filter(Boolean).join(', ')}). Câu bỏ trống không được tính là đúng.</div></div>
          : <p>Bạn đã trả lời đủ {qs.length} câu.</p>}
        <p className="num">Thời gian còn lại: <b>{clock}</b>. Hết giờ, bài tự nộp.</p>
        <p className="muted">Sau khi nộp, bạn sẽ thấy mức đạt theo từng ULO và phần cần đọc cho ULO còn thiếu. Bài đã nộp không sửa được.</p>
      </Modal>
    </div>
  )
}
