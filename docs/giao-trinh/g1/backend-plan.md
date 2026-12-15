# MT-01 — Kế hoạch back-end

**Bản nháp v0.1** · Dựa trên: [`api-contract.md`](api-contract.md) · [`prd.md`](prd.md) §5–§7 · [`docs/de-bai.md`](../../de-bai.md) · Tương ứng bài tập 1.3 (`docs/systems/BACKEND_PLAN.md`) · Danh sách việc: [`tasks.json`](tasks.json)

API contract nói back-end **hứa gì** với front-end. Tài liệu này nói back-end **giữ lời hứa đó bằng cách nào**: chia tầng, mô hình dữ liệu, và đường đi của hai request quan trọng nhất.

## 1. Các tầng

```mermaid
flowchart LR
  R[Router<br/>src/api/routers/] --> D[Dependency<br/>src/api/deps.py]
  R --> S[Service<br/>src/services/]
  S --> DA[Data<br/>src/db/]
  S --> AG[Agent<br/>src/agents/]
  R -.-> SC[Schema<br/>src/models/schemas.py]
```

| Tầng | Việc duy nhất | Được import | Không được |
|---|---|---|---|
| Router | Nhận request, gọi dependency kiểm quyền, gọi một hàm service, trả response đúng schema | deps, service, schema | Viết quy tắc nghiệp vụ; gọi database hay agent trực tiếp |
| Dependency | Đọc token → `User`; kiểm vai và quyền sở hữu (môn của mình, bài của mình) | data | Tin bất cứ thứ gì client gửi về vai của nó |
| Service | Quy tắc nghiệp vụ: `PENDING` → `APPROVED`, tính mức đạt, chọn câu cho assignment, gợi ý đọc | data, agent | Biết gì về HTTP (không `Request`, không mã trạng thái) |
| Data | Đọc và ghi database | — | Chứa quy tắc nghiệp vụ |
| Agent | Soạn bản nháp câu hỏi (xem [`agent.md`](agent.md)) | `src/services/llm.py` | Đọc hay ghi database |

Service ném lỗi nghiệp vụ (`NotFound`, `AlreadyApproved`, …); một exception handler duy nhất ở `src/main.py` đổi chúng thành `{"error": {"code", "message"}}` với mã trạng thái theo api-contract §2. *(đề xuất)*

Khung repo hiện có `src/main.py`, `src/api/routes.py`, `src/models/schemas.py`, `src/services/llm.py`, `src/agents/`. Thư mục `src/api/routers/`, `src/api/deps.py` và `src/db/` là **đề xuất**, chưa tồn tại.

## 2. Mô hình dữ liệu

```mermaid
erDiagram
  USER ||--o{ COURSE : "giảng dạy"
  USER ||--o{ ENROLLMENT : ""
  COURSE ||--o{ ENROLLMENT : ""
  COURSE ||--o{ PLO : ""
  COURSE ||--o{ SESSION : ""
  SESSION ||--o{ SECTION : ""
  SESSION ||--o{ QUESTION : ""
  SECTION ||--o{ QUESTION : "source"
  QUESTION ||--o{ QUESTION_PLO : ""
  PLO ||--o{ QUESTION_PLO : ""
  USER ||--o{ ASSIGNMENT : "của sinh viên"
  ASSIGNMENT ||--o{ ASSIGNMENT_QUESTION : ""
  QUESTION ||--o{ ASSIGNMENT_QUESTION : ""
  ASSIGNMENT ||--o{ ANSWER : ""
  QUESTION ||--o{ ANSWER : ""
```

| Thực thể | Trường chính | Ghi chú |
|---|---|---|
| `User` | `username`, `name`, `role` (`lecturer` \| `student`), `password_hash` | Vai do server cấp, không nhận từ client |
| `Course` | `id`, `title`, `lecturer_id` | "Môn của mình" = `lecturer_id` khớp người gọi |
| `Enrollment` | `course_id`, `student_id` | "Lớp của mình" |
| `Plo` | `id`, `course_id`, `text` | Lấy từ syllabus |
| `Session` | `id`, `course_id`, `title` | |
| `Section` | `id`, `session_id`, `title`, `where`, `excerpt` | Mục nội dung môn; đích của trích nguồn |
| `Question` | `id`, `session_id`, `text`, `options[4]`, `answer`, `status`, `source_section_id` | `status` mặc định `PENDING`; chỉ đổi thành `APPROVED` qua service duyệt |
| `QuestionPlo` | `question_id`, `plo_id`, `weight` (0–1) | Một câu đo nhiều PLO |
| `Assignment` | `id`, `student_id`, `session_id` hoặc `focus_plos`, `submitted_at` | Assignment của session, hoặc assignment bù |
| `AssignmentQuestion` | `assignment_id`, `question_id` | Chỉ nhận câu `APPROVED` |
| `Answer` | `assignment_id`, `question_id`, `choice` (0–3 hoặc null), `created_at` | Một dòng mỗi câu mỗi lần nộp |

**`PloResult` không có bảng.** Mức đạt được tính lại từ `Answer` × `QuestionPlo` mỗi lần đọc, theo công thức ở `prd.md` §7. Nhờ vậy bảng truy vết luôn khớp con số, đúng ràng buộc "truy ngược được" của de-bai.md "B · Đánh giá learning outcome theo PLO". *(đề xuất — nếu chậm thì thêm cache sau)*

## 3. Quy tắc và nơi thực thi

| Quy tắc | Nguồn | Thực thi ở | Trả về khi vi phạm |
|---|---|---|---|
| Chỉ giảng viên của môn được duyệt, sửa trọng số, xem test bank | de-bai.md "Hai vai và ranh giới quyền" | dependency `require_course_lecturer` | 403 `FORBIDDEN` |
| Sinh viên chỉ thấy dữ liệu của mình | như trên | route `/me/…` không nhận ID sinh viên; ID lấy từ token | không có cách hỏi |
| Sinh viên không bao giờ nhận câu `PENDING`, `answer`, `status`, `source` | de-bai.md "A"; api-contract §1 | service chỉ truy vấn `APPROVED`; router trả schema `StudentQuestion` | trường không tồn tại trong response |
| Câu `APPROVED` không sửa được trọng số | prd.md §5 *(giả định)* | service `update_weights` | 409 `ALREADY_APPROVED` |
| Assignment chỉ lấy câu đã duyệt | de-bai.md "C" | service `build_assignment` | 404 `NO_APPROVED` khi chưa đủ câu |
| Câu AI sinh ra luôn bắt đầu ở `PENDING` | de-bai.md "A" | giá trị mặc định của cột `status`; không hàm nào nhận `status` từ ngoài | không áp dụng |
| LLM trả sai định dạng thì không lưu câu nào | prd.md §6 | service `create_course` ghi trong một transaction | 502 `LLM_BAD_OUTPUT` |

Thứ tự kiểm trong mọi handler: 401 → 422 → 403 → 404 → 409 (api-contract §2).

## 4. Đường đi của hai request

**Giảng viên duyệt câu hỏi** — `POST /questions/{question_id}/approve`:

```mermaid
sequenceDiagram
  participant FE
  participant R as Router
  participant D as Dependency
  participant S as Service
  participant DB
  FE->>R: POST /questions/q-17/approve + Bearer token
  R->>D: current_user()
  D-->>R: User(role=lecturer)
  R->>D: require_course_lecturer(q-17)
  D->>DB: môn của q-17 thuộc ai?
  DB-->>D: đúng người gọi
  R->>S: approve_question(q-17)
  S->>DB: UPDATE status = APPROVED
  S-->>R: Question
  R-->>FE: 200 {"id": "q-17", "status": "APPROVED"}
```

**Sinh viên gọi cùng endpoint đó** — phép thử trong "Acceptance demo" của de-bai.md:

```mermaid
sequenceDiagram
  participant FE
  participant R as Router
  participant D as Dependency
  FE->>R: POST /questions/q-17/approve + token sinh viên
  R->>D: current_user()
  D-->>R: User(role=student)
  R->>D: require_course_lecturer(q-17)
  D-->>R: Forbidden
  R-->>FE: 403 {"error": {"code": "FORBIDDEN", ...}}
  Note over R: Service không được gọi, database không đổi
```

## 5. Gọi agent

Chỉ một chỗ: service `create_course` (endpoint `POST /courses`).

1. Service đọc hai file, gọi `agent.ainvoke({"syllabus": ..., "content": ...})`.
2. Agent trả `{"plos", "sections", "drafts"}` hoặc `{"error"}` (xem [`agent-graph.md`](agent-graph.md)).
3. Có `error` → service không ghi gì, ném `LlmBadOutput` → 502.
4. Không lỗi → service ghi `Course`, `Plo`, `Session`, `Section`, `Question`, `QuestionPlo` trong **một transaction**; mọi câu ở `PENDING`.

Lời gọi này đồng bộ trong bản nháp (5–20 giây, `prd.md` §6). Chuyển sang job nền hay không là câu 9 trong api-contract §8.

## 6. Lối tắt đã biết

| Lối tắt | Vì sao tạm chấp nhận | Thay bằng gì, khi nào |
|---|---|---|
| Header `X-Role` thay cho đăng nhập thật ở bước dựng khung | Để test 403 chạy được ngay từ ngày đầu (bài tập 1.3, bước 3) | Token theo api-contract §4.1, buổi 4 |
| Tài khoản demo tạo sẵn (`gv.demo`, `sv.demo`), không có đăng ký | Đề bài chỉ yêu cầu đăng nhập 2 vai | Chưa có kế hoạch |
| Một môn cố định | Bản nháp front-end mới có một môn | Sau khi chốt api-contract §8 câu 2 |
| Gọi agent đồng bộ | Đơn giản nhất mà vẫn chạy | Job nền nếu vượt timeout khi deploy |
| Tính lại mức đạt mỗi lần đọc | Dữ liệu tập nhỏ | Cache hoặc bảng kết quả nếu đo thấy chậm |

## 7. Chưa chốt

Các câu hỏi về hợp đồng nằm ở api-contract §8; không lặp lại ở đây. Riêng phần bên trong back-end:

| # | Câu hỏi | Bản nháp đang tạm làm |
|---|---|---|
| 1 | Dùng ORM nào, có migration không? Database đã chốt là PostgreSQL (`architecture-5block.md` §4) | Chưa chọn |
| 2 | Lưu file syllabus và nội dung gốc ở đâu, giữ bao lâu? | Chỉ lưu kết quả đã tách (`Section`), không lưu file gốc |
| 3 | Nộp lại cùng một môn: thêm câu mới hay thay câu cũ? | Thêm, không ghi đè (`prd.md` §5 *giả định*) |
| 4 | Ghi log những gì cho mỗi lần gọi agent (prompt, token, chi phí)? | Chưa ghi |
