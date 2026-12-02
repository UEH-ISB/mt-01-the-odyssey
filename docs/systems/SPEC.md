# SPEC — MT-01 front-end: vai, trang, component, API (bản nháp)

> Nguồn: `docs/de-bai.md` · `docs/systems/ARCHITECTURE_5BLOCK.md` · `docs/systems/ADR-001-frontend.md`.
> Số trong ngoặc là dòng của `de-bai.md`. Chỗ nào không có trong đề ghi **(assumed)**.
> Trạng thái: trang và API **đã được người học duyệt 2026-12-01** (mục "Quyết định khi duyệt").
> Method và route vẫn **(assumed)** tới khi chốt trong `docs/systems/API.md` (Ex 1.3).

## 1. Trang theo vai

| Vai | Trang | Chức năng (người dùng làm được gì) | Component (nháp) | API |
|---|---|---|---|---|
| Cả hai | **Login** | đăng nhập, vào đúng khu của vai mình (93) · dùng được ở 360 px (93) | LoginForm · RolePicker (assumed) | `POST /auth/login` |
| Giảng viên | **Upload course** | nộp syllabus + nội dung môn bằng file, không LMS (86, 100, 120) · thấy tiến trình và lỗi (assumed) | FileDrop · ProgressBar | `POST /courses` |
| Giảng viên | **Test bank** ★ | xem câu hỏi kèm PLO và trọng số gợi ý (94) · sửa một trọng số (100) · `PENDING` → **Duyệt** (95, 100) · chỉ môn của mình (86) | CourseSelect (assumed) · QuestionTable · WeightEditor · StatusBadge · ApproveButton | `GET /courses` (assumed) · `GET /courses/{id}/questions` · `PATCH /questions/{id}` · `POST /questions/{id}/approve` |
| Giảng viên | **Class results** | xem mức đạt theo PLO của lớp mình (86) | ClassTable · PloBar | `GET /courses/{id}/results` |
| Sinh viên | **Assignment** | làm 10 câu của session, chỉ câu đã duyệt (55, 96, 101) · nộp bài | SessionSelect (assumed) · QuestionCard · AnswerOptions · SubmitBar | `GET /me/sessions` (assumed) · `GET /sessions/{id}/assignment` · `POST /assignments/{id}/submit` |
| Admin — **later** (ngoài đề) | **Admin / Maintenance** | truy cập mọi dữ liệu, bảo trì hệ thống — chi tiết để sau | _(chưa thiết kế)_ | `/admin/*` (later, assumed) |
| Sinh viên | **My PLO result** ★ | mức đạt từng PLO (96) · PLO còn thiếu (59, 101) · truy ngược tới câu và trọng số (60) · gợi ý đọc trỏ đúng chỗ trong nội dung môn (62–64, 101–102) · nhận assignment mới tập trung PLO thiếu (63, 102) | PloBars · TraceList · ReadingCard · SourceChip · NextAssignmentButton | `GET /me/results` · `GET /me/recommendations` · `POST /me/assignments/next` |

Không có trang chat. Ẩn nút theo vai chỉ là UX — server vẫn phải trả 403 (88, 95, 102–103).

## 2. Hai trang chính

### Test bank (giảng viên) — cổng duyệt
- **Thấy:** bảng câu hỏi của một môn **của mình**; mỗi dòng: nội dung câu · PLO (một hoặc nhiều) · trọng số gợi ý mỗi PLO · trạng thái `PENDING` / `APPROVED` (51–55).
- **Làm:** sửa trọng số một PLO trong một câu → lưu; bấm **Duyệt** → trạng thái đổi sang `APPROVED` (100).
- **Không thấy:** môn của giảng viên khác (86).
- **Chưa chốt:** trọng số trong một câu có buộc cộng đủ 100% không (110) → quyết định WeightEditor có chặn lưu hay không.

### My PLO result (sinh viên) — bảng theo dõi
- **Thấy:** một thanh mỗi PLO với mức đạt (96); PLO dưới ngưỡng đánh dấu "đang thiếu" (59); với mỗi PLO, danh sách câu và trọng số đã tạo ra con số (60).
- **Làm:** mở gợi ý đọc — thấy đoạn trích và vị trí trong nội dung môn (62–64, 102); bấm nhận **assignment mới** tập trung PLO thiếu (63, 102).
- **Không thấy:** kết quả của sinh viên khác, câu `PENDING` (85).
- **Chưa chốt:** ngưỡng "đang thiếu" (109) · assignment mới có đúng 10 câu không, vòng lặp dừng khi nào (111) · làm sao biết "đã đọc xong" (112).

## 3. API list

Route ghi theo dạng tương đối; back-end hiện mount dưới `/api/v1` (`src/main.py:34`). Method và route đều là **(assumed)** — đề không quy định.
**MUST** = Acceptance demo cần (100–103); **later** = ngoài demo.

| # | Method | Route | Trang gọi | Vai được gọi | Mức | Nguồn |
|---|---|---|---|---|---|---|
| 1 | POST | `/auth/login` | Login | cả hai | **MUST** | 93 |
| 2 | POST | `/courses` | Upload course | giảng viên | **MUST** | 86, 100 |
| 3 | GET | `/courses/{id}/questions` | Test bank | giảng viên **chủ môn** | **MUST** | 86, 100 |
| 4 | PATCH | `/questions/{id}` (sửa trọng số) | Test bank | giảng viên chủ môn | **MUST** | 100 |
| 5 | POST | `/questions/{id}/approve` | Test bank | giảng viên chủ môn — vai khác **403** | **MUST** | 95, 102–103 |
| 6 | GET | `/sessions/{id}/assignment` | Assignment | sinh viên — chỉ câu `APPROVED` | **MUST** | 55, 96, 101 |
| 7 | POST | `/assignments/{id}/submit` | Assignment | sinh viên — bài của mình | **MUST** | 96, 101 |
| 8 | GET | `/me/results` | My PLO result | sinh viên — chỉ của mình | **MUST** | 60, 85, 101 |
| 9 | GET | `/me/recommendations` | My PLO result | sinh viên — chỉ của mình | **MUST** | 64, 101–102 |
| 10 | POST | `/me/assignments/next` | My PLO result | sinh viên — chỉ câu `APPROVED` | **MUST** | 63–64, 102 |
| 11 | GET | `/courses/{id}/results` | Class results | giảng viên — lớp của mình | later | 86 |
| 12 | GET | `/courses` (môn của mình) | Test bank | giảng viên | later (assumed) | — |
| 13 | — | `/admin/*` (chưa thiết kế) | Admin / Maintenance | admin | later | — (người học thêm, 2026-12-01) |
| 14 | GET | `/me/sessions` (session của mình) | Assignment | sinh viên — chỉ của mình | later (assumed) | — (người học thêm, 2026-12-01) |

> **Lệch đề — vai Admin:** `de-bai.md` chỉ có **hai vai** (81–88) và "đăng nhập 2 vai" (93); câu 6 của "Cần chốt" (114)
> còn bỏ ngỏ việc giữ vai quản lý chương trình. Admin "truy cập mọi thứ" vượt ranh giới "không xem dữ liệu môn của
> giảng viên khác" (86) — nên phải kiểm ở server như mọi vai khác. Acceptance demo không cần Admin.
> Sơ đồ trong `ARCHITECTURE_5BLOCK.md` vẫn vẽ 2 vai.

## 4. Quyết định khi duyệt

| Mục | Giữ / bỏ / đổi tên | Ngày |
|---|---|---|
| Login + `POST /auth/login` | Giữ; thêm vai **Admin** (truy cập mọi thứ, bảo trì) — làm **sau** | 2026-12-01 |
| Upload course + `POST /courses` | Giữ nguyên | 2026-12-01 |
| Test bank + API 3, 4, 5 (MUST) · CourseSelect + API 12 (later) | Giữ nguyên | 2026-12-01 |
| Class results + API 11 | Giữ ở mức later | 2026-12-01 |
| Assignment + API 6, 7 (MUST) | Giữ; thêm SessionSelect + API 14 `GET /me/sessions` (later) | 2026-12-01 |
| My PLO result + API 8, 9, 10 (MUST) | Giữ nguyên | 2026-12-01 |
