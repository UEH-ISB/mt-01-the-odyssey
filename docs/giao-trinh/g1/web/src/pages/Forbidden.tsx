import { useState } from 'react'
import { ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../lib/api'
import { useAuth } from '../lib/hooks'
import { HOME } from '../components/Shell'

export default function Forbidden() {
  const { user } = useAuth()
  const [reply, setReply] = useState('')

  // Minh hoạ cho Acceptance demo: gọi API duyệt bằng vai hiện tại và cho thấy server trả gì.
  async function tryApprove() {
    try {
      await api.approveQuestions(['2.11'])
      setReply('200 OK')
    } catch (e) {
      const err = e as ApiError
      setReply(`${err.status} — ${err.message}`)
    }
  }

  return (
    <div className="center-page">
      <div className="card state error" style={{ maxWidth: 560 }} role="alert">
        <div className="ico"><ShieldAlert aria-hidden /></div>
        <h1>Bạn không có quyền mở trang này</h1>
        <p>
          {user?.role === 'student'
            ? 'Trang này dành cho giảng viên của môn. Sinh viên không xem được câu hỏi đang PENDING, không duyệt được câu hỏi và không xem được kết quả của sinh viên khác.'
            : user?.role === 'lecturer'
              ? 'Trang này dành cho sinh viên của lớp. Giảng viên chỉ xem và sửa được môn học của mình.'
              : 'Bạn cần đăng nhập để tiếp tục.'}
        </p>
        <p className="small">Server đã từ chối yêu cầu (403). Không có dữ liệu nào bị thay đổi.</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Link className="btn primary" to={user ? HOME[user.role] : '/login'}>{user ? 'Về trang của tôi' : 'Đăng nhập'}</Link>
          {user?.role === 'student' && <button className="btn" onClick={tryApprove}>Thử gọi API duyệt bằng vai sinh viên</button>}
        </div>
        {reply && <code className="source" aria-live="polite">POST /questions/2.11/approve → {reply}</code>}
      </div>
    </div>
  )
}
