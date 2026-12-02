# API — MT-01 back-end contract

> Nguồn: `docs/systems/SPEC.md` (# = dòng API list) · `docs/systems/UX.md` (Q1–Q10) · `src/lib/api.ts` ·
> `docs/de-bai.md` "Hai vai và ranh giới quyền" (81–88). Mọi route nằm dưới **`/api/v1`** (`src/main.py:34`).
> JSON dùng **camelCase** để khớp `src/lib/api.ts`; class Pydantic ở `src/api/schemas/` đổi tên tự động (alias).
> Chỗ không có trong các nguồn ghi **(assumed)**. Trạng thái: bản đầu, ngày 2026-12-01.

## 1. Endpoints

| # | Method | Route (`/api/v1` +) | Vai được gọi | Input | Output | Thành công | Lỗi |
|---|---|---|---|---|---|---|---|
| 1 | POST | `/auth/login` | công khai | `LoginRequest` | `LoginResult` | 200 | 401 · 422 |
| 2 | POST | `/courses` | giảng viên | multipart: `syllabus`, `content` (file) | `UploadCourseResult` | 201 | 401 · 403 · 413 · 415 · 422 · 502 · 504 |
| 3 | GET | `/courses/{courseId}/questions` | giảng viên **chủ môn** | — | `list[Question]` | 200 | 401 · 403 · 404 |
| 4 | PATCH | `/questions/{questionId}` | giảng viên **chủ môn** | `UpdateWeightRequest` | `Question` | 200 | 401 · 403 · 404 · 422 |
| 5 | POST | `/questions/{questionId}/approve` | giảng viên **chủ môn** | — | `Question` | 200 | 401 · **403** · 404 · 409 |
| 6 | GET | `/sessions/{sessionId}/assignment` | sinh viên | — | `Assignment` | 200 | 401 · 403 · 404 |
| 7 | POST | `/assignments/{assignmentId}/submit` | sinh viên — **bài của mình** | `SubmitRequest` | `SubmitResult` | 200 | 401 · 403 · 404 · 409 · 422 |
| 8 | GET | `/me/results` | sinh viên — **của mình** | — | `list[PloResult]` | 200 | 401 · 403 |
| 9 | GET | `/me/recommendations` | sinh viên — **của mình** | — | `list[Recommendation]` | 200 | 401 · 403 |
| 10 | POST | `/me/assignments/next` | sinh viên — **của mình** | — | `Assignment` | 201 | 401 · 403 · 409 |
| 11 | GET | `/courses/{courseId}/results` (later) | giảng viên — **lớp của mình** | — | `list[ClassResult]` | 200 | 401 · 403 · 404 |
| 12 | GET | `/courses` (later, assumed) | giảng viên — **môn của mình** | — | `list[Course]` | 200 | 401 · 403 |
| 14 | GET | `/me/sessions` (later, assumed) | sinh viên — **của mình** | — | `list[Session]` | 200 | 401 · 403 |

**Ý nghĩa mã lỗi** — mọi lỗi trả `ErrorResponse` `{"detail": "...", "code": "..."}`:

| Mã | `code` (assumed) | Khi nào |
|---|---|---|
| 401 | `UNAUTHENTICATED` | chưa đăng nhập / token hết hạn · #1: sai tài khoản (`INVALID_CREDENTIALS`) |
| 403 | `FORBIDDEN_ROLE` · `NOT_OWNER` | sai vai · đúng vai nhưng không phải môn / lớp / bài của mình (de-bai.md:85–86) |
| 404 | `NOT_FOUND` | id không tồn tại |
| 409 | `ALREADY_APPROVED` · `ALREADY_SUBMITTED` · `NO_MISSING_PLO` | #5 duyệt câu đã duyệt · #7 nộp lại · #10 không còn PLO thiếu |
| 413 · 415 | `FILE_TOO_LARGE` · `UNSUPPORTED_FILE` | #2 file quá lớn / sai định dạng (UX Q6) |
| 422 | `VALIDATION_ERROR` | body sai kiểu · #7 không đủ câu trả lời |
| 502 · 504 | `AI_FAILED` · `AI_TIMEOUT` | #2 AI sinh câu lỗi / quá thời gian (UX Q6) |

Ghi chú hành vi:
- **#6 khi chưa đủ câu đã duyệt:** trả **200** với `questions: []` → FE hiện trạng thái trống, không cho làm bài (UX Q5). Đây là hành vi đúng (de-bai.md:78–79), không phải lỗi.
- **#3 với sinh viên:** luôn 403 — sinh viên không bao giờ thấy câu `PENDING` (de-bai.md:85).
- **#6, #10:** chỉ trả câu `APPROVED` (de-bai.md:55, 64).
- **#2:** trả 201 sau khi sinh xong; câu mới ở `PENDING` (de-bai.md:54). Có chạy nền hay không — xem "Còn mở".

## 2. Class và trường

Kiểu chung: `Role = "student" | "lecturer"` · `QuestionStatus = "PENDING" | "APPROVED"`.

| Class | Trường (tên JSON: kiểu) |
|---|---|
| `ErrorResponse` | `detail: str` · `code: str` |
| `User` | `id: str` · `name: str` · `role: Role` |
| `LoginRequest` | `username: str` (1–100) · `password: str` (1–200) |
| `LoginResult` | `token: str` · `user: User` |
| `Course` | `id: str` · `title: str` |
| `UploadCourseResult` | `courseId: str` · `questionCount: int ≥ 0` |
| `PloWeight` | `plo: str` · `weight: float` (0–1; cộng đủ 1 hay không — de-bai.md:110, còn mở) |
| `Question` | `id: str` · `courseId: str` · `text: str` · `options: list[str]` · `ploWeights: list[PloWeight]` (≥ 1) · `status: QuestionStatus` |
| `UpdateWeightRequest` | `ploWeights: list[PloWeight]` (≥ 1) |
| `Session` | `id: str` · `title: str` |
| `Assignment` | `id: str` · `sessionId: str` · `questions: list[Question]` (≤ 10, chỉ `APPROVED`) |
| `AnswerInput` | `questionId: str` · `optionIndex: int ≥ 0` |
| `SubmitRequest` | `answers: list[AnswerInput]` (1–10) |
| `TraceItem` | `questionId: str` · `plo: str` · `weight: float` · `correct: bool` |
| `PloResult` | `plo: str` · `level: float` (0–1) · `missing: bool` (ngưỡng — de-bai.md:109) · `trace: list[TraceItem]` |
| `SubmitResult` | `assignmentId: str` · `results: list[PloResult]` |
| `Source` | `document: str` · `section: str` |
| `Recommendation` | `plo: str` · `excerpt: str` · `source: Source` |
| `ClassResult` | `studentId: str` · `results: list[PloResult]` |

## 3. Role matrix

✓ = được gọi · **403** = server từ chối · "own" = chỉ dữ liệu của chính mình (khác chủ → 403 `NOT_OWNER`).

| # | Endpoint | Sinh viên | Giảng viên |
|---|---|---|---|
| 1 | `POST /auth/login` | ✓ | ✓ |
| 2 | `POST /courses` | 403 | ✓ |
| 3 | `GET /courses/{courseId}/questions` | 403 | ✓ own (môn của mình) |
| 4 | `PATCH /questions/{questionId}` | 403 | ✓ own (môn của mình) |
| 5 | `POST /questions/{questionId}/approve` | **403** (Acceptance demo) | ✓ own (môn của mình) |
| 6 | `GET /sessions/{sessionId}/assignment` | ✓ (session mình được giao) | 403 |
| 7 | `POST /assignments/{assignmentId}/submit` | ✓ own | 403 |
| 8 | `GET /me/results` | ✓ own | 403 |
| 9 | `GET /me/recommendations` | ✓ own | 403 |
| 10 | `POST /me/assignments/next` | ✓ own | 403 |
| 11 | `GET /courses/{courseId}/results` | 403 | ✓ own (lớp của mình) |
| 12 | `GET /courses` | 403 | ✓ own |
| 14 | `GET /me/sessions` | ✓ own | 403 |

Kiểm vai nằm **trong dependency ở server, trước thân handler** (de-bai.md:88). Vai Admin (SPEC #13) chưa có trong ma trận.

## 4. Đối chiếu với `src/lib/api.ts`

Mỗi endpoint đều có một hàm: #1 `login` · #2 `uploadCourse` · #3 `getQuestions` · #4 `updateWeight` · #5 `approveQuestion` ·
#6 `getAssignment` · #7 `submitAssignment` · #8 `getMyResults` · #9 `getRecommendations` · #10 `nextAssignment` ·
#11 `getClassResults` · #12 `getMyCourses` · #14 `getMySessions`.

**Chỗ lệch / còn mở:**

1. **SPEC #13 `/admin/*`** — không có endpoint, không có hàm (vai Admin chưa thiết kế).
2. **Duyệt nhiều câu (UX Q3)** — UX cần, nhưng chưa có endpoint, hàm `api.ts` hay dòng trong SPEC (UX.md Open question 1).
3. **`ErrorResponse` chưa có trong `api.ts`** — FE chưa đọc được `code`/`status` để chuyển 401 → Login, 403 → `/forbidden` (FE_PLAN.md mục 4). Cần thêm kiểu lỗi khi thay stub bằng HTTP thật.
4. **#2 là multipart, không phải JSON** — `UploadCourseInput` ở FE gửi `FormData`; phía server đọc bằng `UploadFile`, không phải class Pydantic. FastAPI cần gói `python-multipart` để đọc form — **chưa có trong `requirements.txt`**, cần người học đồng ý trước khi thêm.
5. **Chữ ký hàm khác body:** `login(username, password)`, `updateWeight(questionId, ploWeights)`, `submitAssignment(assignmentId, answers)` nhận tham số rời; khi nối HTTP, hàm gói chúng thành `LoginRequest` / `UpdateWeightRequest` / `SubmitRequest`. Không lệch dữ liệu, chỉ cần nhớ khi viết thân hàm.
6. **`Recommendation.source`** là kiểu inline trong `api.ts`; phía server tách thành class `Source`. Cùng cấu trúc.
7. **Còn mở về hành vi:** #4 có cho sửa câu đã `APPROVED` không · #2 chạy đồng bộ hay nền (UX Open question 6) · trọng số có buộc cộng đủ 1 (de-bai.md:110) · ngưỡng `missing` (:109).
