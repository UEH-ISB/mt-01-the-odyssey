# API contract — Front-end ↔ Back-end (MT-01)

> **Trạng thái:** bản nháp v0.1 · 14/12/2026 · **chưa được hai bên ký**. Nguồn: [`docs/de-bai.md`](../../de-bai.md) · [PRD](prd.md) §2, §5, §6, §7 · [`web/src/lib/api.ts`](web/src/lib/api.ts) · [`web/src/lib/types.ts`](web/src/lib/types.ts) · khung năm phần của một endpoint: [`buoi-03_ex.md`](../slide/buoi-03_ex.md) "Exercise 1.3".

Tài liệu này là thoả thuận duy nhất về cách front-end (FE) nói chuyện với back-end (BE). FE viết `api.ts` theo nó, BE viết router và schema theo nó, và test của BE kiểm đúng từng dòng của nó. Chỗ nào ghi *(đề xuất)* là lựa chọn của bản nháp, hai bên chưa chốt; danh sách đầy đủ ở §8.

## 1. Quy ước chung

| Mục | Quy ước |
|---|---|
| Base URL | `/api/v1` (khung repo: `src/main.py`). Mọi route bên dưới viết tắt, bỏ tiền tố này. |
| Định dạng | Request và response là JSON, UTF-8. Riêng `POST /courses` là `multipart/form-data`. |
| Tên trường | `snake_case` *(đề xuất)*. Kiểu trong `types.ts` phải khớp từng tên trường ở §5. |
| ID | Chuỗi (`"2.11"`, `"BUS2051"`, `"PLO2"`). FE không tự suy ra ý nghĩa từ ID. |
| Số | Trọng số và mức đạt là số thực 0–1 (`0.26`, không phải `26`). FE tự đổi sang phần trăm. |
| Xác thực | Header `Authorization: Bearer <access_token>` cho mọi endpoint trừ `POST /auth/login`. |
| Vai | BE đọc vai từ token. FE **không** gửi vai trong body hay query, và BE không tin nếu có. |
| Thời gian | ISO 8601, UTC (`2026-12-14T08:30:00Z`). |

**Các loại lời gọi (HTTP method) dùng trong contract này.** Endpoint = method + route; cùng một route nhưng khác method là hai endpoint khác nhau, và quyền xét theo từng cặp.

| Method | Nghĩa là | Có body? | Gọi lặp lại | Thành công | Dùng ở |
|---|---|---|---|---|---|
| `GET` | Đọc dữ liệu, không làm thay đổi gì trên server | Không | An toàn; FE được phép gọi lại khi lỗi mạng | 200 | 4.3 · 4.6 · 4.7 · 4.8 · 4.11 · 4.12 |
| `POST` | Tạo mới, hoặc ra lệnh làm một việc | Có (trừ 4.5, 4.9) | **Không** tự gọi lại; FE khoá nút khi đang gửi, BE chặn trùng bằng 409 | 200 · 201 khi tạo mới | 4.1 · 4.2 · 4.5 · 4.9 · 4.10 |
| `PATCH` | Sửa một phần; chỉ gửi trường cần đổi | Có | Ra cùng kết quả | 200 | 4.4 |

Contract này không dùng `PUT` (thay toàn bộ) và `DELETE` (xoá): bản cơ bản không có thao tác thay cả bản ghi hay xoá câu hỏi, bài nộp.

**Ba điều BE bảo đảm, FE được phép dựa vào** *(de-bai.md năng lực A, B; PRD §5)*:

1. Câu `PENDING` không bao giờ xuất hiện trong response gửi cho sinh viên.
2. Response gửi cho sinh viên không bao giờ chứa `answer`, `status`, `source` của câu hỏi.
3. Mọi con số mức đạt và nhãn `missing` do BE tính. FE chỉ hiển thị, không tính lại.

## 2. Định dạng lỗi

Mọi lỗi (4xx, 5xx) trả cùng một hình dạng *(đề xuất; FastAPI mặc định trả `{"detail": …}` nên BE cần một exception handler)*:

```json
{ "error": { "code": "FORBIDDEN", "message": "Chỉ giảng viên của môn này mới làm được việc này." } }
```

`message` là câu tiếng Việt hiển thị được cho người dùng. FE rẽ nhánh theo `status` và `code`, không theo `message`.

| Status | `code` | Khi nào | FE hiển thị (PRD §6) |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | Thiếu token, token hết hạn | Về trang Đăng nhập |
| 401 | `BAD_CREDENTIALS` | Sai tên đăng nhập hoặc mật khẩu | Lỗi trên form, giữ tên đăng nhập |
| 403 | `FORBIDDEN` | Đúng người nhưng sai vai, hoặc không phải dữ liệu của mình | Trang 403 |
| 404 | `NOT_FOUND` | Không có tài nguyên, **hoặc có nhưng người gọi không được biết nó tồn tại** | Thông báo không tìm thấy |
| 404 | `NO_APPROVED` | Session hoặc PLO chưa có đủ câu đã duyệt | Trạng thái rỗng "Chờ giảng viên duyệt", **không phải lỗi** |
| 409 | `ALREADY_APPROVED` | Sửa trọng số câu đã `APPROVED` | Thông báo, tải lại câu hỏi |
| 409 | `ALREADY_SUBMITTED` | Nộp lại assignment đã nộp | Chuyển tới Kết quả PLO |
| 422 | `VALIDATION` | Body sai hình dạng hoặc sai giá trị | Lỗi tại trường nhập |
| 502 | `LLM_BAD_OUTPUT` | LLM trả sai định dạng; **không lưu câu nào** | "Không sinh được test bank" + Thử lại |
| 500 | `INTERNAL` | Lỗi khác | Lỗi chung + Thử lại, giữ dữ liệu đã nhập |

Thứ tự kiểm ở BE: 401 → 422 → 403 → 404 → 409.

## 3. Ma trận quyền

Đây là bảng BE phải có test cho **từng ô**. "Của mình" nghĩa là môn giảng viên đó phụ trách, hoặc lớp sinh viên đó đang học.

| # | Endpoint | Chưa đăng nhập | Giảng viên của môn | Giảng viên khác | Sinh viên |
|---|---|:-:|:-:|:-:|:-:|
| 1 | `POST /auth/login` | ✓ | ✓ | ✓ | ✓ |
| 2 | `POST /courses` | 401 | ✓ | — | 403 |
| 3 | `GET /courses/{course_id}/questions` | 401 | ✓ | 403 | 403 |
| 4 | `PATCH /questions/{question_id}` | 401 | ✓ | 403 | 403 |
| 5 | `POST /questions/{question_id}/approve` | 401 | ✓ | 403 | **403** |
| 6 | `GET /courses/{course_id}/results` | 401 | ✓ | 403 | 403 |
| 7 | `GET /me/sessions` | 401 | 403 | 403 | ✓ |
| 8 | `GET /sessions/{session_id}/assignment` | 401 | 403 | 403 | ✓ lớp mình |
| 9 | `POST /me/assignments/next` | 401 | 403 | 403 | ✓ |
| 10 | `POST /assignments/{assignment_id}/submit` | 401 | 403 | 403 | ✓ bài của mình |
| 11 | `GET /me/results` | 401 | 403 | 403 | ✓ |
| 12 | `GET /me/recommendations` | 401 | 403 | 403 | ✓ |

Ô in đậm là phép thử trong "Acceptance demo" của đề bài. Các route `/me/…` không nhận ID sinh viên: BE lấy từ token, nên không có cách nào hỏi kết quả của người khác.

## 4. Endpoint

Mỗi endpoint ghi: ai gọi được, hàm tương ứng trong `api.ts`, trang dùng nó, request, response thành công, và các lỗi riêng (lỗi 401 và 500 áp dụng cho mọi endpoint nên không nhắc lại).

### 4.1 `POST /auth/login`

Mọi người · `login(username, password)` · trang Đăng nhập

```json
// request
{ "username": "sv.demo", "password": "demo" }
// 200
{ "access_token": "eyJ…", "token_type": "bearer",
  "user": { "username": "sv.demo", "name": "Nguyễn An", "role": "student" } }
```

Lỗi: 401 `BAD_CREDENTIALS` · 422. Đăng xuất là việc của FE (xoá token); không có endpoint *(đề xuất)*.

### 4.2 `POST /courses`

Giảng viên · `uploadCourse()` · trang Nộp môn học

Request `multipart/form-data`: `syllabus` (file), `content` (file). Định dạng và kích thước tối đa: *chưa chốt*.

```json
// 201
{ "course_id": "BUS2051", "created": 10 }
```

`created` là số câu vừa sinh, tất cả ở `PENDING`. Lời gọi này **đồng bộ** *(đề xuất)*: FE hiện trạng thái đang xử lý tới khi có response (5–20 giây). Lỗi: 403 · 422 (thiếu file, sai định dạng) · 502 `LLM_BAD_OUTPUT`.

### 4.3 `GET /courses/{course_id}/questions`

Giảng viên của môn · `getQuestions()` · trang Test bank

```json
// 200 — Question[]
[ { "id": "2.11", "session": 2, "text": "Cột 'doanh thu' có 3% ô trống…",
    "options": ["Xoá cả cột", "Điền trung vị", "Điền số 0", "Bỏ qua"], "answer": 1,
    "plos": { "PLO2": 0.7, "PLO3": 0.3 }, "status": "PENDING", "source": "2.2" } ]
```

Trả mọi câu của môn, cả `PENDING` lẫn `APPROVED`, kèm đáp án. Môn chưa có câu nào: `200 []`. FE tự lọc theo session và trạng thái, tự đếm độ phủ PLO. Lỗi: 403 · 404.

### 4.4 `PATCH /questions/{question_id}`

Giảng viên của môn · `updateWeight(id, plo, weight)` · trang Test bank

```json
// request — chỉ gửi PLO cần đổi; các PLO khác giữ nguyên
{ "plos": { "PLO2": 0.8 } }
// 200 — Question sau khi sửa
```

Mỗi trọng số trong khoảng 0–1; `0` nghĩa là bỏ PLO đó khỏi câu. Lỗi: 403 · 404 · 409 `ALREADY_APPROVED` · 422 (trọng số ngoài khoảng, PLO không tồn tại).

### 4.5 `POST /questions/{question_id}/approve`

Giảng viên của môn · `approveQuestions(ids)` · trang Test bank, sau hộp xác nhận

Không có body.

```json
// 200
{ "id": "2.11", "status": "APPROVED" }
```

Gọi lại trên câu đã duyệt vẫn trả 200 (idempotent). Đây là cách **duy nhất** để một câu thành `APPROVED`. Duyệt nhiều câu: FE gọi lần lượt từng câu *(đề xuất, xem §8 câu 3)*. Lỗi: **403** · 404.

### 4.6 `GET /courses/{course_id}/results`

Giảng viên của môn · `getClassResults()` · trang Kết quả lớp (P1)

```json
// 200 — ClassResults
{ "plos": ["PLO1", "PLO2", "PLO3", "PLO4"],
  "students": [ { "name": "Nguyễn An", "levels": { "PLO1": 0.88, "PLO2": 0.26 } } ] }
```

PLO mà sinh viên chưa có câu nào đo thì **không có khoá** trong `levels` (khác với `0`). Chưa ai nộp bài: `students: []`. Lỗi: 403 · 404.

### 4.7 `GET /me/sessions`

Sinh viên · `getSessions()` · trang Assignment

```json
// 200 — SessionCard[]
[ { "id": 1, "title": "Dữ liệu và kiểu dữ liệu", "state": "submitted" },
  { "id": 2, "title": "Làm sạch dữ liệu", "state": "ready" },
  { "id": 3, "title": "Thống kê mô tả", "state": "waiting" } ]
```

`state`: `submitted` đã nộp · `ready` có đủ câu đã duyệt, làm được · `waiting` giảng viên chưa duyệt đủ. Lỗi: 403.

### 4.8 `GET /sessions/{session_id}/assignment`

Sinh viên của lớp · `getAssignment(key)` · trang Làm assignment

```json
// 200 — Assignment
{ "id": "a-2", "title": "Session 2 · Làm sạch dữ liệu", "focus": [],
  "questions": [ { "id": "2.1", "session": 2, "text": "…", "options": ["…", "…", "…", "…"],
                   "plos": { "PLO2": 1.0 } } ] }
```

Đúng 10 câu `APPROVED`. Gọi lại nhiều lần trả cùng một bộ câu cho cùng một sinh viên. Lỗi: 403 · 404 `NO_APPROVED` (chưa đủ câu đã duyệt) · 404 `NOT_FOUND`.

### 4.9 `POST /me/assignments/next`

Sinh viên · `getAssignment('next')` · trang Kết quả PLO → Làm assignment

Không có body.

```json
// 201 — Assignment, focus là các PLO đang thiếu
{ "id": "a-17", "title": "Assignment bù PLO", "focus": ["PLO2", "PLO3"], "questions": [ … ] }
```

Chỉ gồm câu `APPROVED` có ít nhất một PLO trong `focus`. Cách chọn và số câu: §8 câu 4. Lỗi: 403 · 404 `NO_APPROVED` (không có PLO nào đang thiếu, hoặc không có câu đã duyệt cho PLO đang thiếu).

### 4.10 `POST /assignments/{assignment_id}/submit`

Sinh viên, bài của mình · `submitAssignment(key, ids, answers)` · trang Làm assignment, sau hộp xác nhận

```json
// request — đủ mọi câu của assignment; câu bỏ trống gửi choice = null
{ "answers": [ { "question_id": "2.1", "choice": 1 }, { "question_id": "2.2", "choice": null } ] }
// 200
{ "submitted": 10, "blank": 1 }
```

`choice` là chỉ số trong `options`, bắt đầu từ 0. Response không chứa điểm: FE gọi tiếp 4.11. Lỗi: 403 · 404 · 409 `ALREADY_SUBMITTED` · 422 (thiếu câu, câu không thuộc assignment, `choice` ngoài khoảng).

### 4.11 `GET /me/results`

Sinh viên · `getMyResults()` · trang Kết quả PLO của tôi

```json
// 200 — MyResults
{ "submissions": 1, "answered": 10,
  "results": [ { "plo": { "id": "PLO2", "text": "Sử dụng công cụ định lượng và dữ liệu để ra quyết định" },
                 "level": 0.26, "prev": null, "missing": true,
                 "trace": [ { "qid": "1.4", "text": "…", "correct": false, "weight": 1.0 } ] } ] }
```

Chỉ gồm PLO đã có ít nhất một câu đo. `prev` là mức đạt trước lần nộp gần nhất (`null` nếu mới nộp một lần). `trace` phải đủ để FE dựng lại phép tính: `level` = Σ `weight` của các dòng `correct` ÷ Σ `weight` mọi dòng (PRD §7). `trace` không chứa đáp án đúng. Chưa nộp bài nào: `200` với `submissions: 0, results: []`. Lỗi: 403.

### 4.12 `GET /me/recommendations`

Sinh viên · `getRecommendations()` · trang Kết quả PLO của tôi, mục "Đọc gì để bù"

```json
// 200 — Reading[], một phần tử cho mỗi PLO đang thiếu
[ { "plo": "PLO2",
    "sections": [ { "id": "1.2", "session": 1, "title": "Kiểu dữ liệu và thang đo", "where": "Bài giảng tuần 1 · Mục 1.2",
                    "excerpt": "Thang đo quyết định phép tính nào có nghĩa…", "because": ["1.4", "1.5"] } ],
    "unsourced": [] },
  { "plo": "PLO3", "sections": [], "unsourced": ["1.8"] } ]
```

**Citation contract** (PRD §7): mỗi phần tử của `sections` bắt buộc có `where` và `excerpt` lấy nguyên văn từ nội dung môn đã tải lên, và `because` không rỗng. Câu làm sai mà không có đoạn khớp nằm trong `unsourced`; BE **không** bịa đoạn đọc. Không có PLO nào thiếu: `200 []`. Lỗi: 403.

## 5. Kiểu dữ liệu

Tên trường dưới đây là hợp đồng. `types.ts` ở FE và các lớp Pydantic ở BE phải khớp từng trường.

| Kiểu | Trường |
|---|---|
| `User` | `username: string` · `name: string` · `role: "lecturer" \| "student"` |
| `Plo` | `id: string` · `text: string` |
| `Question` | `id` · `session: int` · `text` · `options: string[4]` · `answer: int (0–3)` · `plos: {plo_id: number 0–1}` · `status: "PENDING" \| "APPROVED"` · `source: string \| null` (ID của `Section`) |
| `StudentQuestion` | `id` · `session` · `text` · `options` · `plos` — **không có** `answer`, `status`, `source` |
| `SessionCard` | `id: int` · `title` · `state: "submitted" \| "ready" \| "waiting"` |
| `Assignment` | `id: string` · `title` · `focus: string[]` (PLO ID; rỗng với assignment của session) · `questions: StudentQuestion[]` |
| `TraceRow` | `qid: string` · `text` · `correct: bool` · `weight: number` |
| `PloResult` | `plo: Plo` · `level: number 0–1` · `prev: number \| null` · `missing: bool` · `trace: TraceRow[]` |
| `MyResults` | `submissions: int` · `answered: int` · `results: PloResult[]` |
| `Section` | `id` · `session: int` · `title` · `where: string` · `excerpt: string` |
| `Reading` | `plo: string` · `sections: (Section + because: string[])[]` · `unsourced: string[]` |
| `ClassResults` | `plos: string[]` · `students: {name, levels: {plo_id: number}}[]` |

## 6. Response nào → trạng thái màn hình nào

| Trang | Đang xử lý | Rỗng | Lỗi |
|---|---|---|---|
| Test bank | đang chờ 4.3 | 4.3 trả `[]` | 4.3 trả 5xx · 4.4 lỗi: giữ giá trị đã nhập |
| Nộp môn học | đang chờ 4.2 | — | 502 `LLM_BAD_OUTPUT`: giữ hai file đã chọn |
| Assignment (danh sách) | đang chờ 4.7 | session có `state: "waiting"` | 5xx |
| Làm assignment | đang chờ 4.8 · 4.10 | 404 `NO_APPROVED` | 4.10 lỗi: giữ câu trả lời |
| Kết quả PLO | đang chờ 4.11 | `submissions: 0` | 5xx |
| Đọc gì để bù | đang chờ 4.12 | `unsourced` không rỗng: "chưa có bài đọc để gợi ý" | 5xx |
| Mọi trang | — | — | 401 → Đăng nhập · 403 → trang 403 |

## 7. Lệch giữa bản nháp `web/` và contract này

`api.ts` hiện là dữ liệu giả trong bộ nhớ. Khi nối BE thật, chỉ thay phần thân các hàm, nhưng có năm chỗ phải đổi theo contract:

| Trong `api.ts` hôm nay | Theo contract |
|---|---|
| `login` chỉ trả `User`, lưu vào `sessionStorage` | Trả thêm `access_token`; mọi lời gọi sau gửi header `Authorization` |
| `Assignment.key` là `"1"`, `"2"`, `"next"` | `Assignment.id` do BE cấp; nộp bài theo `id` đó |
| `submitAssignment(key, ids, answers)` với câu trống = `-1` | `answers: [{question_id, choice}]`, câu trống = `null` |
| `approveQuestions(ids)` duyệt cả mảng trong một lời gọi | Gọi 4.5 cho từng câu |
| Mã môn là hằng số `COURSE` | Lấy `course_id` từ BE (§8 câu 2) |

## 8. Chưa chốt

Bản nháp tạm làm theo cột thứ ba để chạy được; **chưa bên nào quyết**. Câu 4–8 đã có ở PRD §9.

| # | Câu hỏi | Bản nháp đang tạm làm | Ảnh hưởng tới |
|---|---|---|---|
| 1 | Token là gì, sống bao lâu, có refresh không? | JWT bearer, không refresh | 4.1, mọi header |
| 2 | FE lấy `course_id` (giảng viên) và biết "chưa có môn" bằng cách nào? Cần `GET /me/courses`? | Một môn cố định `BUS2051` | 4.2, 4.3, 4.6 |
| 3 | Duyệt nhiều câu: gọi từng câu, hay thêm một endpoint duyệt theo lô (tất cả hoặc không câu nào)? | Gọi 4.5 từng câu | 4.5 |
| 4 | Assignment bù có đúng 10 câu không, chọn câu theo thứ tự nào, vòng lặp dừng khi nào? | Tối đa 10, ưu tiên câu đã làm sai | 4.9 |
| 5 | Ngưỡng `missing` là bao nhiêu? | BE giữ một hằng số; contract không lộ con số | 4.11, 4.12 |
| 6 | Trọng số PLO của một câu có buộc cộng bằng 1? | Không ép | 4.4 (422) |
| 7 | Câu bỏ trống tính thế nào? | Tính như sai | 4.10, 4.11 |
| 8 | Sinh viên có được thấy đáp án đúng sau khi nộp? | Không; `trace` chỉ có `correct` | 4.11 |
| 9 | `POST /courses` đồng bộ hay trả ngay một job để FE hỏi tiến độ? | Đồng bộ | 4.2 |
| 10 | Sinh viên có được thấy trọng số PLO của câu hỏi khi đang làm bài? | Có (`plos` trong `StudentQuestion`) | 4.8, 4.9 |
| 11 | Định dạng lỗi: `{"error": {code, message}}` hay giữ mặc định của FastAPI? | `{"error": …}` | §2 |
| 12 | Định dạng và kích thước tối đa của file tải lên? | Chưa giới hạn | 4.2 |

## 9. Đổi contract thế nào

1. Ai cần đổi thì mở PR sửa **file này trước**, không sửa code trước.
2. PR cần một người FE và một người BE duyệt.
3. Cùng PR đó sửa `types.ts` và schema Pydantic; test của BE theo §3 và §4 phải xanh.
4. Thêm trường tuỳ chọn không cần tăng phiên bản. Đổi tên, xoá trường hay đổi ý nghĩa status code thì ghi vào bảng dưới.

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| 0.1 | 14/12/2026 | Bản nháp đầu, 12 endpoint |
