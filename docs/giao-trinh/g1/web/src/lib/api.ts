// Mọi lời gọi "server" của front-end đi qua file này (bản nháp: dữ liệu giả lập trong bộ nhớ).
// Hợp đồng API thật: PRD §7 — khi có back-end, chỉ thay phần thân các hàm dưới đây.
import { CLASS, COURSE, DRAFT_MISSING_BELOW, PLOS, QUESTIONS, SECTIONS, SEED_ANSWERS, SESSIONS } from './mock'
import type {
  Assignment, ClassResults, MyResults, PloResult, Question, Reading, Role, SessionCard, StudentQuestion, User,
} from './types'

export class ApiError extends Error {
  constructor(public status: number, message: string, public code = '') {
    super(message)
  }
}

const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms))
const ASSIGNMENT_SIZE = 10 // de-bai.md năng lực B: mỗi session một assignment 10 câu

const ACCOUNTS: Record<string, User> = {
  'gv.demo': { username: 'gv.demo', name: 'TS. Trần Minh', role: 'lecturer' },
  'sv.demo': { username: 'sv.demo', name: 'Nguyễn An', role: 'student' },
}

let user: User | null = JSON.parse(sessionStorage.getItem('mt01.user') ?? 'null')
// Bản nháp: ?as=gv.demo | sv.demo đăng nhập sẵn để chụp màn hình. Không có trong sản phẩm thật.
const as = new URLSearchParams(location.search).get('as')
if (as && ACCOUNTS[as]) user = ACCOUNTS[as]
const questions: Question[] = structuredClone(QUESTIONS)
const submissions: { key: string; answers: Record<string, number> }[] = [{ key: '1', answers: SEED_ANSWERS }]

/** Kiểm quyền "ở server": giao diện ẩn nút không thay được bước này. */
function need(role: Role) {
  if (!user) throw new ApiError(401, 'Bạn chưa đăng nhập.')
  if (user.role !== role) {
    throw new ApiError(403, role === 'lecturer'
      ? 'Chỉ giảng viên của môn này mới làm được việc này.'
      : 'Trang này chỉ dành cho sinh viên của lớp.')
  }
}

const forStudent = ({ id, session, text, options, plos }: Question): StudentQuestion => ({ id, session, text, options, plos })
const approved = (session?: number) => questions.filter((x) => x.status === 'APPROVED' && (!session || x.session === session))

/** Mức đạt của một PLO = Σ(trọng số × đúng) / Σ(trọng số) trên các câu đã nộp; lấy lần trả lời mới nhất của mỗi câu. */
function levels(subs: typeof submissions) {
  const latest = new Map<string, number>()
  subs.forEach((s) => Object.entries(s.answers).forEach(([id, a]) => latest.set(id, a)))
  return PLOS.map((plo) => {
    const trace = [...latest].flatMap(([id, a]) => {
      const x = questions.find((y) => y.id === id)!
      const weight = x.plos[plo.id]
      return weight ? [{ qid: id, text: x.text, correct: a === x.answer, weight }] : []
    })
    const total = trace.reduce((s, t) => s + t.weight, 0)
    const got = trace.reduce((s, t) => s + (t.correct ? t.weight : 0), 0)
    return { plo, trace, level: total ? got / total : null }
  })
}

function myResults(): PloResult[] {
  const before = submissions.length > 1 ? levels(submissions.slice(0, -1)) : null
  return levels(submissions).flatMap((r, i) => r.level === null ? [] : [{
    plo: r.plo, trace: r.trace, level: r.level, prev: before?.[i].level ?? null, missing: r.level < DRAFT_MISSING_BELOW,
  }])
}

export const api = {
  currentUser: () => user,

  async login(username: string, password: string): Promise<User> {
    await wait()
    const found = ACCOUNTS[username.trim()]
    if (!found || password !== 'demo') throw new ApiError(401, 'Sai tên đăng nhập hoặc mật khẩu.')
    user = found
    sessionStorage.setItem('mt01.user', JSON.stringify(user))
    return found
  },

  logout() {
    user = null
    sessionStorage.removeItem('mt01.user')
  },

  // ---- Giảng viên ----
  async getQuestions(): Promise<Question[]> {
    await wait()
    need('lecturer')
    return structuredClone(questions)
  },

  async updateWeight(id: string, plo: string, weight: number): Promise<void> {
    await wait(150)
    need('lecturer')
    const x = questions.find((y) => y.id === id)
    if (!x) throw new ApiError(404, 'Không tìm thấy câu hỏi.')
    if (x.status !== 'PENDING') throw new ApiError(409, 'Câu đã duyệt không sửa được trọng số.')
    x.plos[plo] = weight
  },

  async approveQuestions(ids: string[]): Promise<void> {
    await wait()
    need('lecturer')
    questions.forEach((x) => { if (ids.includes(x.id)) x.status = 'APPROVED' })
  },

  async uploadCourse(): Promise<{ created: number }> {
    await wait(600)
    need('lecturer')
    return { created: 10 }
  },

  async getClassResults(): Promise<ClassResults> {
    await wait()
    need('lecturer')
    return CLASS
  },

  // ---- Sinh viên ----
  async getSessions(): Promise<SessionCard[]> {
    await wait()
    need('student')
    return SESSIONS.map((s) => ({
      ...s,
      state: submissions.some((x) => x.key === String(s.id)) ? 'submitted'
        : approved(s.id).length >= ASSIGNMENT_SIZE ? 'ready' : 'waiting',
    }))
  },

  async getAssignment(key: string): Promise<Assignment> {
    await wait()
    need('student')
    if (key === 'next') {
      const focus = myResults().filter((r) => r.missing).map((r) => r.plo.id)
      const latest = new Map<string, number>()
      submissions.forEach((s) => Object.entries(s.answers).forEach(([id, a]) => latest.set(id, a)))
      // Ưu tiên câu đã làm sai, rồi tới câu chưa làm; chỉ lấy câu ĐÃ DUYỆT có PLO đang thiếu.
      const rank = (x: Question) => !latest.has(x.id) ? 1 : latest.get(x.id) === x.answer ? 2 : 0
      const pool = approved().filter((x) => focus.some((p) => x.plos[p])).sort((a, b) => rank(a) - rank(b))
      if (!focus.length || !pool.length) throw new ApiError(404, 'Chưa có câu hỏi đã duyệt cho PLO đang thiếu.', 'NO_APPROVED')
      return { key, title: 'Assignment bù PLO', focus, questions: pool.slice(0, ASSIGNMENT_SIZE).map(forStudent) }
    }
    const session = SESSIONS.find((s) => String(s.id) === key)
    const pool = approved(Number(key))
    if (!session || pool.length < ASSIGNMENT_SIZE) throw new ApiError(404, 'Chưa có đủ câu hỏi đã duyệt.', 'NO_APPROVED')
    return { key, title: `Session ${session.id} · ${session.title}`, focus: [], questions: pool.slice(0, ASSIGNMENT_SIZE).map(forStudent) }
  },

  async submitAssignment(key: string, ids: string[], answers: Record<string, number>): Promise<void> {
    await wait(900)
    need('student')
    // Câu bỏ trống được lưu là -1 (tính như sai) — giả định, xem PRD §9.
    submissions.push({ key, answers: Object.fromEntries(ids.map((id) => [id, answers[id] ?? -1])) })
  },

  async getMyResults(): Promise<MyResults> {
    await wait(500)
    need('student')
    const results = myResults()
    const answered = new Set(submissions.flatMap((s) => Object.keys(s.answers))).size
    return { submissions: submissions.length, answered, results }
  },

  async getRecommendations(): Promise<Reading[]> {
    await wait(200)
    need('student')
    return myResults().filter((r) => r.missing).map((r) => {
      const wrong = r.trace.filter((t) => !t.correct).map((t) => questions.find((x) => x.id === t.qid)!)
      const because = (id: string) => wrong.filter((x) => x.source === id).map((x) => x.id)
      return {
        plo: r.plo.id,
        sections: SECTIONS.filter((s) => because(s.id).length).map((s) => ({ ...s, because: because(s.id) })),
        unsourced: wrong.filter((x) => !x.source).map((x) => x.id),
      }
    })
  },
}

export { COURSE, PLOS, SECTIONS, SESSIONS }
