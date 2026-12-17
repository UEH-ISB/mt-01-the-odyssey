export type Role = 'lecturer' | 'student'
export type Status = 'PENDING' | 'APPROVED'

export interface User {
  username: string
  name: string
  role: Role
}

export interface Ulo {
  id: string
  text: string
}

export interface Section {
  id: string
  session: number
  title: string
  where: string
  excerpt: string
}

export interface Question {
  id: string
  session: number
  text: string
  options: string[]
  answer: number
  ulos: Record<string, number>
  status: Status
  /** id của đoạn trong nội dung môn mà câu hỏi được sinh ra; null = không có đoạn khớp */
  source: string | null
}

/** Câu hỏi gửi cho sinh viên: không kèm đáp án và trạng thái. */
export type StudentQuestion = Omit<Question, 'answer' | 'status' | 'source'>

export interface SessionCard {
  id: number
  title: string
  state: 'submitted' | 'ready' | 'waiting'
}

export interface Assignment {
  key: string
  title: string
  focus: string[]
  /** Số câu trong kho đã duyệt mà 10 câu này được rút ra */
  poolSize: number
  /** Hạn nộp (ms) do server ghi lúc mở bài; tải lại trang không làm lại từ đầu */
  deadline: number
  minutes: number
  questions: StudentQuestion[]
}

export interface TraceRow {
  qid: string
  text: string
  correct: boolean
  weight: number
}

export interface UloResult {
  ulo: Ulo
  level: number
  prev: number | null
  missing: boolean
  trace: TraceRow[]
}

/** Một điểm trên chuỗi tiến độ: mức đạt cộng dồn sau một lần nộp (hoặc sau một session, với lớp). */
export interface ProgressPoint {
  label: string
  levels: Record<string, number | null>
}

export interface MyResults {
  submissions: number
  answered: number
  results: UloResult[]
  history: ProgressPoint[]
}

export interface StudentDetail extends MyResults {
  name: string
}

export interface Reading {
  ulo: string
  /** Đoạn cần đọc, kèm các câu làm sai dẫn tới đoạn đó */
  sections: (Section & { because: string[] })[]
  /** Câu làm sai mà nội dung môn không có đoạn khớp */
  unsourced: string[]
}

export interface ClassStudent {
  id: string
  name: string
  levels: Record<string, number | null>
  missing: string[]
  bu: number
  read: boolean
}

export interface ClassResults {
  ulos: string[]
  /** Sau mỗi session: trung bình lớp và số sinh viên đang thiếu, theo từng ULO */
  history: (ProgressPoint & { missing: Record<string, number> })[]
  students: ClassStudent[]
}
