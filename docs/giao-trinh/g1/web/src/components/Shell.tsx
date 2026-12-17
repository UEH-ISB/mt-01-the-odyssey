import { BarChart3, ClipboardList, Layers, LogOut, RefreshCw, Target, UploadCloud } from 'lucide-react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { api, COURSE } from '../lib/api'
import { useAuth } from '../lib/hooks'
import type { Role } from '../lib/types'

const NAV = {
  lecturer: [
    { to: '/lecturer/test-bank', label: 'Test bank', icon: Layers },
    { to: '/lecturer/upload', label: 'Nộp môn học', icon: UploadCloud },
    { to: '/lecturer/results', label: 'Kết quả lớp', icon: BarChart3 },
  ],
  student: [
    { to: '/student/assignment', label: 'Assignment', icon: ClipboardList },
    { to: '/student/results', label: 'Kết quả ULO', icon: Target },
  ],
}

export const HOME: Record<Role, string> = { lecturer: '/lecturer/test-bank', student: '/student/assignment' }

// Trạng thái xem được trên từng trang — phục vụ 6 màn hình bắt buộc của Gate 1.
const STATES: [RegExp, string[]][] = [
  [/^\/login/, ['ok', 'loading', 'error']],
  [/test-bank/, ['ok', 'loading', 'empty', 'error', 'confirm']],
  [/upload/, ['ok', 'loading', 'done', 'error']],
  [/lecturer\/results\/.+/, ['ok', 'loading']],
  [/lecturer\/results/, ['ok', 'loading', 'empty']],
  [/assignment\/.+/, ['ok', 'loading', 'empty', 'error', 'confirm', 'warn', 'timeout']],
  [/assignment/, ['ok', 'loading', 'empty']],
  [/student\/results/, ['ok', 'loading', 'empty', 'auto']],
]

/** Bảng chuyển trạng thái của bản nháp; ẩn bằng ?clean=1. Không thuộc sản phẩm. */
export function DevStates() {
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const states = STATES.find(([re]) => re.test(pathname))?.[1]
  if (!states || params.has('clean')) return null
  const cur = params.get('state') ?? 'ok'
  return (
    <nav className="dev" aria-label="Trạng thái của bản nháp">
      <b>Bản nháp</b>
      {states.map((s) => (
        <Link key={s} to={s === 'ok' ? pathname : `${pathname}?state=${s}`} aria-current={s === cur}>{s}</Link>
      ))}
    </nav>
  )
}

export function Shell({ role }: { role: Role }) {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  if (!user) return <Navigate to="/login" replace />
  // Chặn ở giao diện cho trải nghiệm tốt; chặn thật nằm ở need() trong api.ts (server).
  if (user.role !== role) return <Navigate to="/403" replace />

  const logout = () => { api.logout(); setUser(null); navigate('/login') }
  const items = NAV[role]

  return (
    <div className="shell">
      <aside className="side">
        <Link to={HOME[role]} className="brand"><span className="brand-mark"><RefreshCw size={18} /></span> ULO Loop</Link>
        <div className="course-box">
          <span className="small">Môn học</span>
          <b>{COURSE.id}</b>
          <span className="small">{COURSE.name}</span>
        </div>
        <nav className="nav" aria-label="Điều hướng chính">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to}><Icon size={18} aria-hidden /> {label}</NavLink>
          ))}
        </nav>
        <div className="side-user">
          <span className="avatar" aria-hidden>{user.name.split(' ').pop()![0]}</span>
          <div className="grow">
            <b>{user.name}</b>
            <span className="small">{role === 'lecturer' ? 'Giảng viên' : 'Sinh viên'} · giả lập</span>
          </div>
          <button className="icon-btn" onClick={logout} aria-label="Đăng xuất"><LogOut size={18} /></button>
        </div>
      </aside>

      <div>
        <header className="mtop">
          <span className="brand"><span className="brand-mark"><RefreshCw size={16} /></span> ULO Loop</span>
          <span className="row small">{user.name}
            <button className="icon-btn" onClick={logout} aria-label="Đăng xuất"><LogOut size={18} /></button>
          </span>
        </header>
        <main className="content"><Outlet /></main>
      </div>

      <nav className="tabbar" aria-label="Điều hướng chính">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to}><Icon size={20} aria-hidden /> {label}</NavLink>
        ))}
      </nav>
    </div>
  )
}
