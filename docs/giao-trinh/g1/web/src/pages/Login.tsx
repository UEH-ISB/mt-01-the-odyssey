import { useState, type FormEvent } from 'react'
import { AlertTriangle, BookOpen, GraduationCap, Layers, Loader2, RefreshCw, Target, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth, useForced } from '../lib/hooks'
import { HOME } from '../components/Shell'
import type { Role } from '../lib/types'

const DEMO: { role: Role; username: string; label: string; icon: typeof UserRound }[] = [
  { role: 'lecturer', username: 'gv.demo', label: 'Giảng viên', icon: UserRound },
  { role: 'student', username: 'sv.demo', label: 'Sinh viên', icon: GraduationCap },
]

export default function Login() {
  const forced = useForced()
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('gv.demo')
  const [password, setPassword] = useState(forced === 'error' ? 'sai-mat-khau' : 'demo')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(forced === 'error' ? 'Sai tên đăng nhập hoặc mật khẩu.' : '')
  const loading = busy || forced === 'loading'

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const user = await api.login(username, password)
      setUser(user)
      navigate(HOME[user.role])
    } catch (err) {
      setError((err as Error).message)
      setPassword('') // giữ tên đăng nhập, chỉ xoá mật khẩu
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login">
      <section className="login-art">
        <span className="brand"><span className="brand-mark"><RefreshCw size={18} /></span> PLO Loop</span>
        <div className="stack">
          <h1>Biết mình thiếu PLO nào, và đọc gì để bù.</h1>
          <ul className="loop">
            <li><span className="n"><Layers size={18} /></span><div><b>Test bank gắn PLO</b><br /><span>AI sinh câu hỏi và gợi ý trọng số. Giảng viên duyệt rồi mới phát.</span></div></li>
            <li><span className="n"><Target size={18} /></span><div><b>Mức đạt theo từng PLO</b><br /><span>Mỗi kết quả truy ngược được tới câu hỏi và trọng số.</span></div></li>
            <li><span className="n"><BookOpen size={18} /></span><div><b>Đọc đúng chỗ còn thiếu</b><br /><span>Gợi ý trích từ nội dung môn, rồi assignment mới cho PLO đó.</span></div></li>
          </ul>
        </div>
        <span className="small" style={{ color: '#c9cdf5' }}>MT-01 · bản nháp Gate 1 · dữ liệu giả lập</span>
      </section>

      <section className="login-form">
        <form onSubmit={submit} noValidate>
          <div>
            <h1>Đăng nhập</h1>
            <p className="muted">Chọn một tài khoản demo hoặc tự nhập.</p>
          </div>

          <div className="demo">
            {DEMO.map(({ role, username: u, label, icon: Icon }) => (
              <button key={role} type="button" aria-pressed={username === u} onClick={() => { setUsername(u); setPassword('demo'); setError('') }}>
                <Icon size={20} aria-hidden />
                <b>{label}</b>
                <span className="small muted">{u}</span>
              </button>
            ))}
          </div>

          {error && (
            <div className="banner" role="alert">
              <AlertTriangle size={18} aria-hidden />
              <div className="grow"><b>{error}</b><br />Tên đăng nhập vẫn được giữ, bạn chỉ cần nhập lại mật khẩu.</div>
            </div>
          )}

          <div className="field">
            <label htmlFor="u">Tên đăng nhập</label>
            <input id="u" className="input" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
          </div>
          <div className="field">
            <label htmlFor="p">Mật khẩu</label>
            <input id="p" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </div>

          <button className="btn primary" disabled={loading}>
            {loading ? <><Loader2 size={18} className="spin" aria-hidden /> Đang đăng nhập…</> : 'Đăng nhập'}
          </button>
          <p className="small muted">Vai trò do server cấp theo tài khoản, không chọn được ở đây. Mật khẩu demo: <code>demo</code>. <Link to="/403">Xem trang 403</Link></p>
        </form>
      </section>
    </div>
  )
}
