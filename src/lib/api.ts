// Shared API contract — must match docs/systems/API.md (Exercise 1.3)
//
// One typed function per row of the "API list" in docs/systems/SPEC.md.
// These are STUBS: no real URLs, no HTTP calls yet — each returns a typed placeholder.
// Every HTTP call of the front-end must live in this file (CLAUDE.md, "Front-end").
// Methods and routes are (assumed) until API.md fixes them. Permissions are enforced by the server (403),
// never only here.

// ---------- Types (assumed until API.md) ----------

export type Role = 'student' | 'lecturer' // 'admin' — later (SPEC #13)
export type QuestionStatus = 'PENDING' | 'APPROVED'

export interface User {
  id: string
  name: string
  role: Role
}

export interface LoginResult {
  token: string
  user: User
}

export interface Course {
  id: string
  title: string
}

export interface UploadCourseInput {
  syllabus: File
  content: File
}

export interface UploadCourseResult {
  courseId: string
  questionCount: number // new questions start as PENDING (de-bai.md:54)
}

export interface PloWeight {
  plo: string // e.g. "PLO1"
  weight: number // 0–1; must they sum to 1? — open (de-bai.md:110)
}

export interface Question {
  id: string
  courseId: string
  text: string
  options: string[]
  ploWeights: PloWeight[]
  status: QuestionStatus
}

export interface Session {
  id: string
  title: string
}

export interface Assignment {
  id: string
  sessionId: string
  questions: Question[] // APPROVED only (de-bai.md:55, 64)
}

export interface AnswerInput {
  questionId: string
  optionIndex: number
}

export interface TraceItem {
  questionId: string
  plo: string
  weight: number
  correct: boolean
}

export interface PloResult {
  plo: string
  level: number // 0–1
  missing: boolean // threshold — open (de-bai.md:109)
  trace: TraceItem[] // back to each question and weight (de-bai.md:60)
}

export interface SubmitResult {
  assignmentId: string
  results: PloResult[]
}

export interface Recommendation {
  plo: string
  excerpt: string
  source: { document: string; section: string } // exact place in course content (de-bai.md:64)
}

export interface ClassResult {
  studentId: string
  results: PloResult[]
}

// ---------- Placeholders ----------

const sampleQuestion: Question = {
  id: 'q1',
  courseId: 'c1',
  text: '(stub) Sample question',
  options: ['A', 'B', 'C', 'D'],
  ploWeights: [{ plo: 'PLO1', weight: 1 }],
  status: 'PENDING',
}

const sampleResult: PloResult = {
  plo: 'PLO1',
  level: 0.4,
  missing: true,
  trace: [{ questionId: 'q1', plo: 'PLO1', weight: 1, correct: false }],
}

// ---------- API functions (# = row in SPEC.md "API list") ----------

/** #1 POST /auth/login — MUST — both roles */
export async function login(username: string, _password: string): Promise<LoginResult> {
  return { token: 'stub-token', user: { id: 'u1', name: username, role: 'student' } }
}

/** #2 POST /courses — MUST — lecturer */
export async function uploadCourse(_input: UploadCourseInput): Promise<UploadCourseResult> {
  return { courseId: 'c1', questionCount: 0 }
}

/** #12 GET /courses — later (assumed) — lecturer, own courses only */
export async function getMyCourses(): Promise<Course[]> {
  return [{ id: 'c1', title: '(stub) Course' }]
}

/** #3 GET /courses/{id}/questions — MUST — lecturer who owns the course */
export async function getQuestions(courseId: string): Promise<Question[]> {
  return [{ ...sampleQuestion, courseId }]
}

/** #4 PATCH /questions/{id} — MUST — lecturer who owns the course (edit weights) */
export async function updateWeight(questionId: string, ploWeights: PloWeight[]): Promise<Question> {
  return { ...sampleQuestion, id: questionId, ploWeights }
}

/** #5 POST /questions/{id}/approve — MUST — lecturer who owns the course; any other role → 403 */
export async function approveQuestion(questionId: string): Promise<Question> {
  return { ...sampleQuestion, id: questionId, status: 'APPROVED' }
}

/** #11 GET /courses/{id}/results — later — lecturer, own class only */
export async function getClassResults(_courseId: string): Promise<ClassResult[]> {
  return [{ studentId: 's1', results: [sampleResult] }]
}

/** #14 GET /me/sessions — later (assumed) — student, own sessions only */
export async function getMySessions(): Promise<Session[]> {
  return [{ id: 's1', title: '(stub) Session 1' }]
}

/** #6 GET /sessions/{id}/assignment — MUST — student; APPROVED questions only */
export async function getAssignment(sessionId: string): Promise<Assignment> {
  return { id: 'a1', sessionId, questions: [{ ...sampleQuestion, status: 'APPROVED' }] }
}

/** #7 POST /assignments/{id}/submit — MUST — student, own assignment */
export async function submitAssignment(assignmentId: string, _answers: AnswerInput[]): Promise<SubmitResult> {
  return { assignmentId, results: [sampleResult] }
}

/** #8 GET /me/results — MUST — student, own results only */
export async function getMyResults(): Promise<PloResult[]> {
  return [sampleResult]
}

/** #9 GET /me/recommendations — MUST — student, own only */
export async function getRecommendations(): Promise<Recommendation[]> {
  return [{ plo: 'PLO1', excerpt: '(stub) excerpt', source: { document: 'content.md', section: '1.2' } }]
}

/** #10 POST /me/assignments/next — MUST — student; APPROVED questions only, focused on missing PLOs */
export async function nextAssignment(): Promise<Assignment> {
  return { id: 'a2', sessionId: 's1', questions: [{ ...sampleQuestion, status: 'APPROVED' }] }
}

// #13 /admin/* — later, not designed yet (SPEC.md). No stub until the admin role is specified.
