// Mọi lời gọi "server" của front-end đi qua file này (bản nháp: dữ liệu giả lập trong bộ nhớ).
// Hợp đồng API thật: PRD §7 — khi có back-end, chỉ thay phần thân các hàm dưới đây.
import { CLASS_STUDENTS, COURSE, DEMO_BU_ANSWERS, DRAFT_MINUTES, DRAFT_MISSING_BELOW, ULOS, QUESTIONS, SECTIONS, SEED_ANSWERS, SESSIONS } from './mock'
import type {
  Assignment, ClassResults, MyResults, ProgressPoint, UloResult, Question, Reading, Role, SessionCard, StudentDetail, StudentQuestion, User,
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
type Sub = { key: string; answers: Record<string, number> }
const submissions: Sub[] = [{ key: '1', answers: SEED_ANSWERS }]
// Bản nháp: ?demo=bu thêm sẵn một assignment bù đã nộp, để xem tiến độ có hai điểm.
if (new URLSearchParams(location.search).get('demo') === 'bu') submissions.push({ key: 'next', answers: DEMO_BU_ANSWERS })
// Giờ mở bài do "server" ghi; giữ qua lần tải lại trang.
const started: Record<string, number> = JSON.parse(sessionStorage.getItem('mt01.started') ?? '{}')
const GRACE_MS = 10_000

/** Kiểm quyền "ở server": giao diện ẩn nút không thay được bước này. */
function need(role: Role) {
  if (!user) throw new ApiError(401, 'Bạn chưa đăng nhập.')
  if (user.role !== role) {
    throw new ApiError(403, role === 'lecturer'
      ? 'Chỉ giảng viên của môn này mới làm được việc này.'
      : 'Trang này chỉ dành cho sinh viên của lớp.')
  }
}

const forStudent = ({ id, session, text, options, ulos }: Question): StudentQuestion => ({ id, session, text, options, ulos })
const approved = (session?: number) => questions.filter((x) => x.status === 'APPROVED' && (!session || x.session === session))

/** Mức đạt của một ULO = Σ(trọng số × đúng) / Σ(trọng số) trên các câu đã nộp; lấy lần trả lời mới nhất của mỗi câu. */
function levels(subs: Sub[]) {
  const latest = new Map<string, number>()
  subs.forEach((s) => Object.entries(s.answers).forEach(([id, a]) => latest.set(id, a)))
  return ULOS.map((ulo) => {
    const trace = [...latest].flatMap(([id, a]) => {
      const x = questions.find((y) => y.id === id)!
      const weight = x.ulos[ulo.id]
      return weight ? [{ qid: id, text: x.text, correct: a === x.answer, weight }] : []
    })
    const total = trace.reduce((s, t) => s + t.weight, 0)
    const got = trace.reduce((s, t) => s + (t.correct ? t.weight : 0), 0)
    return { ulo, trace, level: total ? got / total : null }
  })
}

/** Mức đạt cộng dồn sau từng lần nộp. Cộng dồn hay tính riêng từng lần: PRD §9 dòng 15 chưa chốt. */
const history = (subs: Sub[], label: (s: Sub, i: number) => string): ProgressPoint[] =>
  subs.map((s, i) => ({ label: label(s, i), levels: Object.fromEntries(levels(subs.slice(0, i + 1)).map((r) => [r.ulo.id, r.level])) }))

let buCount = 0
const subLabel = (s: Sub) => s.key === 'next' ? `Bù ${++buCount}` : `Session ${s.key}`
const myHistory = (subs: Sub[]) => { buCount = 0; return history(subs, subLabel) }

/** Bài nộp của một sinh viên trong lớp giả lập: câu không nằm trong danh sách sai coi như đúng. */
function classSubs(id: string): Sub[] {
  if (id === 'sv01') return submissions // sinh viên đang đăng nhập ở bản nháp: dùng bài nộp thật trong phiên
  const st = CLASS_STUDENTS.find((x) => x.id === id)!
  return Object.entries(st.wrong).map(([k, wrong]) => ({
    key: k,
    answers: Object.fromEntries(QUESTIONS.filter((x) => x.session === Number(k) && x.status === 'APPROVED')
      .map((x) => [x.id, wrong.includes(x.id) ? (x.answer + 1) % 4 : x.answer])),
  }))
}

function myResults(subs: Sub[] = submissions): UloResult[] {
  const before = subs.length > 1 ? levels(subs.slice(0, -1)) : null
  return levels(subs).flatMap((r, i) => r.level === null ? [] : [{
    ulo: r.ulo, trace: r.trace, level: r.level, prev: before?.[i].level ?? null, missing: r.level < DRAFT_MISSING_BELOW,
  }])
}

/** Ghi giờ mở bài lần đầu; mở lại (kể cả tải lại trang) dùng giờ cũ. */
function open(key: string) {
  started[key] ??= Date.now()
  sessionStorage.setItem('mt01.started', JSON.stringify(started))
  return { deadline: started[key] + DRAFT_MINUTES * 60_000, minutes: DRAFT_MINUTES }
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

  async updateWeight(id: string, ulo: string, weight: number): Promise<void> {
    await wait(150)
    need('lecturer')
    const x = questions.find((y) => y.id === id)
    if (!x) throw new ApiError(404, 'Không tìm thấy câu hỏi.')
    if (x.status !== 'PENDING') throw new ApiError(409, 'Câu đã duyệt không sửa được trọng số.')
    x.ulos[ulo] = weight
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
    const ulos = ULOS.map((u) => u.id)
    const all = CLASS_STUDENTS.map((st) => ({ st, subs: classSubs(st.id) }))
    const done = SESSIONS.filter((s) => all.some(({ subs }) => subs.some((x) => x.key === String(s.id))))
    // Sau mỗi session: mức đạt cộng dồn của từng sinh viên tới hết session đó, rồi lấy trung bình lớp.
    const hist = done.map((s) => {
      const per = all.map(({ subs }) => levels(subs.filter((x) => x.key !== 'next' && Number(x.key) <= s.id)))
      const col = (i: number) => per.map((p) => p[i].level).filter((v): v is number => v !== null)
      return {
        label: `Sau Session ${s.id}`,
        levels: Object.fromEntries(ulos.map((u, i) => [u, col(i).length ? col(i).reduce((a, b) => a + b, 0) / col(i).length : null])),
        missing: Object.fromEntries(ulos.map((u, i) => [u, col(i).filter((v) => v < DRAFT_MISSING_BELOW).length])),
      }
    })
    const students = all.map(({ st, subs }) => {
      const lv = levels(subs)
      return {
        id: st.id, name: st.name, bu: st.id === 'sv01' ? subs.filter((x) => x.key === 'next').length : st.bu, read: st.read,
        levels: Object.fromEntries(lv.map((r) => [r.ulo.id, r.level])),
        missing: lv.filter((r) => r.level !== null && r.level < DRAFT_MISSING_BELOW).map((r) => r.ulo.id),
      }
    })
    return { ulos, history: hist, students }
  },

  async getStudentResults(id: string): Promise<StudentDetail> {
    await wait()
    need('lecturer')
    const st = CLASS_STUDENTS.find((x) => x.id === id)
    if (!st) throw new ApiError(403, 'Sinh viên này không thuộc lớp của bạn. Giảng viên chỉ xem được kết quả của lớp mình.')
    const subs = classSubs(id)
    return {
      name: st.name, submissions: subs.length, answered: new Set(subs.flatMap((s) => Object.keys(s.answers))).size,
      results: myResults(subs), history: id === 'sv01' ? myHistory(subs) : history(subs, (s) => `Session ${s.key}`),
    }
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
      const focus = myResults().filter((r) => r.missing).map((r) => r.ulo.id)
      const latest = new Map<string, number>()
      submissions.forEach((s) => Object.entries(s.answers).forEach(([id, a]) => latest.set(id, a)))
      // Ưu tiên câu đã làm sai, rồi tới câu chưa làm; chỉ lấy câu ĐÃ DUYỆT có ULO đang thiếu.
      const rank = (x: Question) => !latest.has(x.id) ? 1 : latest.get(x.id) === x.answer ? 2 : 0
      const pool = approved().filter((x) => focus.some((p) => x.ulos[p])).sort((a, b) => rank(a) - rank(b))
      if (!focus.length || !pool.length) throw new ApiError(404, 'Chưa có câu hỏi đã duyệt cho ULO đang thiếu.', 'NO_APPROVED')
      return { key, title: 'Assignment bù ULO', focus, poolSize: pool.length, ...open(key), questions: pool.slice(0, ASSIGNMENT_SIZE).map(forStudent) }
    }
    const session = SESSIONS.find((s) => String(s.id) === key)
    const pool = approved(Number(key))
    if (!session || pool.length < ASSIGNMENT_SIZE) throw new ApiError(404, 'Chưa có đủ câu hỏi đã duyệt.', 'NO_APPROVED')
    // Rút 10 câu từ kho đã duyệt của chương. Bản nháp lấy theo thứ tự; cách rút thật: PRD §9 dòng 17 chưa chốt.
    return { key, title: `Session ${session.id} · ${session.title}`, focus: [], poolSize: pool.length, ...open(key), questions: pool.slice(0, ASSIGNMENT_SIZE).map(forStudent) }
  },

  async submitAssignment(key: string, ids: string[], answers: Record<string, number>): Promise<void> {
    await wait(900)
    need('student')
    // Hạn nộp kiểm ở server; đồng hồ trên trình duyệt chỉ để hiển thị.
    if (started[key] && Date.now() > started[key] + DRAFT_MINUTES * 60_000 + GRACE_MS) {
      throw new ApiError(409, 'Đã quá hạn nộp bài.', 'DEADLINE')
    }
    delete started[key]
    sessionStorage.setItem('mt01.started', JSON.stringify(started))
    // Câu bỏ trống được lưu là -1 (tính như sai) — giả định, xem PRD §9.
    submissions.push({ key, answers: Object.fromEntries(ids.map((id) => [id, answers[id] ?? -1])) })
  },

  async getMyResults(): Promise<MyResults> {
    await wait(500)
    need('student')
    const results = myResults()
    const answered = new Set(submissions.flatMap((s) => Object.keys(s.answers))).size
    return { submissions: submissions.length, answered, results, history: myHistory(submissions) }
  },

  async getRecommendations(): Promise<Reading[]> {
    await wait(200)
    need('student')
    return myResults().filter((r) => r.missing).map((r) => {
      const wrong = r.trace.filter((t) => !t.correct).map((t) => questions.find((x) => x.id === t.qid)!)
      const because = (id: string) => wrong.filter((x) => x.source === id).map((x) => x.id)
      return {
        ulo: r.ulo.id,
        sections: SECTIONS.filter((s) => because(s.id).length).map((s) => ({ ...s, because: because(s.id) })),
        unsourced: wrong.filter((x) => !x.source).map((x) => x.id),
      }
    })
  },
}

export { COURSE, DRAFT_MINUTES, ULOS, SECTIONS, SESSIONS }
