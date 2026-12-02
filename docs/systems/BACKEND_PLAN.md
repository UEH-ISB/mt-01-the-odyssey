# BACKEND_PLAN — MT-01 back-end (bản đề xuất, chờ người học duyệt)

> Nguồn: `CLAUDE.md` · `docs/systems/API.md` (# = dòng endpoint) · `docs/de-bai.md` (số trong ngoặc là dòng)
> · `docs/systems/ARCHITECTURE_5BLOCK.md` (FastAPI · LangGraph · PostgreSQL + pgvector).
> Mục "Back-end" của `CLAUDE.md` **chưa được lưu** — kế hoạch này dùng bản đề xuất (router chỉ lo HTTP; service giữ
> quy tắc, không import FastAPI; kiểm vai trong dependency; một định dạng lỗi), với schema ở `src/api/schemas/`.
> Chỗ không có trong nguồn ghi **(assumed)**.

## 1. Quyết định: mở rộng template, không tổ chức lại

Giữ nguyên `src/main.py`, `src/api/routes.py` (`/chat`, `/status`), `src/models/schemas.py`, `src/agents/`,
`src/services/llm.py` — 5 test hiện có vẫn chạy. Thêm các router MT-01 bên cạnh, cùng tiền tố `/api/v1`.

## 2. Các tầng và được import gì

```
HTTP ─► routers ─► services ─► repositories ─► (DB — sau)
          │  ▲          └────► agents ─► services/llm.py ─► LLM provider
          ▼  │
         deps · errors · schemas
```

| Tầng | Thư mục | Được import | **Không** được import |
|---|---|---|---|
| Router | `src/api/routers/*.py` | `fastapi`, `src/api/schemas`, `src/api/deps`, `src/api/errors`, `src/services` | repositories, agents, DB — router không tự đọc dữ liệu |
| Dependency | `src/api/deps.py` | `fastapi`, `src/api/schemas.base`, `src/api/errors` | services, repositories |
| Lỗi HTTP | `src/api/errors.py` | `fastapi`, `src/api/schemas.base`, `src/services/errors` | repositories, agents |
| Schema | `src/api/schemas/` | `pydantic` | mọi thứ khác |
| Service | `src/services/*.py` | `src/repositories`, `src/agents`, `src/services/errors`, `src/domain` | **`fastapi`**, `src/api/*` |
| Repository | `src/repositories/*.py` | `src/domain` (entity) | `fastapi`, services |
| Agent | `src/agents/` | `src/services/llm.py`, `langgraph` | `fastapi`, repositories (dữ liệu do service đưa vào) |

Service báo lỗi bằng exception riêng trong `src/services/errors.py` (`NotFound`, `NotOwner`, `AlreadyApproved`…);
`src/api/errors.py` đổi chúng thành `{"detail": "...", "code": "..."}` với status code của `API.md`.

## 3. Mô hình dữ liệu (chưa SQL)

| Entity | Trường chính | Quan hệ |
|---|---|---|
| **User** | `id` · `name` · `role` (`student` / `lecturer`) | — |
| **Course** | `id` · `title` · `lecturer_id` | User (giảng viên) 1 — n Course |
| **Enrollment** | `student_id` · `course_id` | User (sinh viên) n — n Course — để biết "lớp của mình" (de-bai.md:86) |
| **Plo** | `course_id` · `code` (`PLO1`…) · `description` | Course 1 — n Plo — lấy từ syllabus (de-bai.md:45) |
| **ContentChunk** | `id` · `course_id` · `document` · `section` · `text` · `embedding` (pgvector, sau) | Course 1 — n ContentChunk — nguồn trích cho gợi ý đọc (de-bai.md:46, 64) |
| **Session** | `id` · `course_id` · `title` · `order` | Course 1 — n Session |
| **Question** | `id` · `course_id` · `session_id` · `text` · `options` · `correct_index` · `status` · `approved_by` · `approved_at` | Course 1 — n Question; `correct_index` **không bao giờ** trả cho sinh viên |
| **QuestionPlo** | `question_id` · `plo_code` · `weight` | Question 1 — n QuestionPlo — một câu đo nhiều PLO (de-bai.md:52) |
| **Assignment** | `id` · `session_id` · `student_id` · `question_ids` (≤ 10) · `kind` (`session` / `next`) · `focus_plos` | Student 1 — n Assignment; chỉ câu `APPROVED` (de-bai.md:55, 64) |
| **Submission** | `id` · `assignment_id` · `student_id` · `answers` · `submitted_at` | Assignment 1 — 1 Submission (nộp lại → 409) |
| **PloScore** | `submission_id` · `plo_code` · `level` · `missing` · `trace` (câu · trọng số **lúc chấm** · đúng/sai) | Submission 1 — n PloScore — lưu bản chụp trọng số để truy ngược được dù sau này trọng số đổi (de-bai.md:60) |
| **Recommendation** | `id` · `student_id` · `plo_code` · `chunk_id` | Student 1 — n; ContentChunk 1 — n |

## 4. Luồng request

### 4a. Giảng viên duyệt câu 7 — `POST /api/v1/questions/7/approve` (#5)

1. FE: `ApproveButton` gọi `approveQuestion('7')` trong `src/lib/api.ts` → gửi request kèm danh tính (hiện là header `X-Role: lecturer` — xem "Known shortcuts").
2. FastAPI khớp route trong `src/api/routers/questions.py`; handler khai báo `Depends(require_role("lecturer"))`.
3. **`require_role` chạy trước thân handler:** thiếu `X-Role` → 401 `UNAUTHENTICATED`; vai không nằm trong danh sách → 403 `FORBIDDEN_ROLE`; hợp lệ → trả `CurrentUser`.
4. Thân handler gọi đúng một hàm: `question_service.approve(question_id="7", user=current_user)`.
5. Service: đọc câu qua repository → không có → `NotFound`; môn của câu không thuộc `user` → `NotOwner` (de-bai.md:86); đã `APPROVED` → `AlreadyApproved`; còn lại → đặt `status=APPROVED`, `approved_by`, `approved_at` → lưu.
6. Service trả entity → router đổi sang `schemas.Question` → **200** JSON camelCase.
7. Lỗi ở bước 5 → `src/api/errors.py` đổi thành 404 / 403 `NOT_OWNER` / 409 `ALREADY_APPROVED`, cùng định dạng `{"detail","code"}`.
8. FE: badge đổi `PENDING` → `APPROVED`.

### 4b. Sinh viên gọi duyệt — cùng route, `X-Role: student` (Acceptance demo, de-bai.md:102–103)

1. Sinh viên (hoặc người demo dùng Swagger / curl) gửi `POST /api/v1/questions/7/approve` với `X-Role: student`.
2. FastAPI khớp route như 4a.
3. **`require_role("lecturer")` chạy trước thân handler** → vai `student` không được phép → raise lỗi 403.
4. **Thân handler không chạy; service không được gọi; dữ liệu không bị đọc hay sửa.**
5. Trả **403** `{"detail": "Role 'student' may not call this endpoint", "code": "FORBIDDEN_ROLE"}`.
6. FE (nếu gọi từ giao diện): `api.ts` thấy 403 → chuyển `/forbidden` (UX Q7). Nút Duyệt vốn đã ẩn với sinh viên — nhưng 403 mới là kiểm quyền (de-bai.md:88).

## 5. Skeleton sẽ tạo sau khi duyệt

- `src/api/errors.py` — `ApiError(status, detail, code)` + handler trả `{"detail","code"}`.
- `src/api/deps.py` — `require_role(*roles)`: đọc header `X-Role`; thiếu → 401; không được phép → 403. **Phần duy nhất có logic thật.**
- `src/api/routers/` — `auth.py`, `courses.py`, `questions.py`, `assignments.py`, `me.py`: **mọi endpoint của API.md**, mỗi cái trả **501** `{"detail": "Not implemented", "code": "NOT_IMPLEMENTED"}`, khai báo đúng input/output class và `require_role` theo Role matrix.
- `src/main.py` — thêm `include_router` cho 5 router mới (giữ router cũ và `/health`).
- `tests/test_skeleton.py` — 403 cho mọi ô "403" của Role matrix, 501 cho vai được phép, 401 khi thiếu `X-Role`.
- #2 upload: skeleton **chưa** khai báo tham số file — FastAPI cần `python-multipart` cho `UploadFile`, gói này chưa có (chờ người học quyết).

## 6. Known shortcuts

| Shortcut | Vì sao | Thay bằng gì, khi nào |
|---|---|---|
| **`X-Role` header** thay cho đăng nhập | Để test 403 chạy được ngay hôm nay | Token đăng nhập thật (buổi 4). **Ai cũng gửi được `X-Role: lecturer`** — không phải bảo mật |
| Chưa có danh tính người dùng (chỉ có vai) | Skeleton chưa có user | Kiểm "của mình" (`NOT_OWNER`) cần user id — làm cùng đăng nhập thật |
| Endpoint trả 501 | Skeleton | Từng task trong `tasks.json` |
| Chưa có DB | Chưa chốt nơi host Postgres (ARCHITECTURE_5BLOCK Open decisions) | Repository in-memory cho test trước, PostgreSQL sau |

## 7. Còn mở (chặn một số task)

- Ngưỡng "đang thiếu" (de-bai.md:109) · trọng số cộng đủ 1? (:110) · assignment mới bao nhiêu câu, dừng khi nào (:111) · "đã đọc xong" (:112).
- `python-multipart` cho upload (#2) · API duyệt nhiều câu (UX Q3) · thư viện cho token đăng nhập (JWT) — **hỏi trước khi thêm**.
- Sửa trọng số câu đã `APPROVED` có được không (API.md mục 4).
