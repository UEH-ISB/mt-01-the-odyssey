export type Role = 'lecturer' | 'student'
export type Status = 'PENDING' | 'APPROVED'

export interface User {
  username: string
  name: string
  role: Role
}

export interface Plo {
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
  plos: Record<string, number>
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
  questions: StudentQuestion[]
}

export interface TraceRow {
  qid: string
  text: string
  correct: boolean
  weight: number
}

export interface PloResult {
  plo: Plo
  level: number
  prev: number | null
  missing: boolean
  trace: TraceRow[]
}

export interface MyResults {
  submissions: number
  answered: number
  results: PloResult[]
}

export interface Reading {
  plo: string
  /** Đoạn cần đọc, kèm các câu làm sai dẫn tới đoạn đó */
  sections: (Section & { because: string[] })[]
  /** Câu làm sai mà nội dung môn không có đoạn khớp */
  unsourced: string[]
}

export interface ClassResults {
  plos: string[]
  students: { name: string; levels: Record<string, number> }[]
}
