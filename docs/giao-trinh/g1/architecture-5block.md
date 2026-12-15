# MT-01 — Kiến trúc 5 khối (tổng quan)

**Bản nháp v0.2** · Dựa trên: [`docs/de-bai.md`](../../de-bai.md) · [`prd.md`](prd.md) §8 · slide 3–8 của `slide/buoi-03_vi.html` · Tương ứng bài tập 1.1 (`docs/systems/ARCHITECTURE_5BLOCK.md`)

Tài liệu này chỉ trả lời một câu: hệ thống gồm những khối nào và khối nào nói chuyện với khối nào. Chi tiết từng khối nằm ở tài liệu riêng: [`ui-flow.md`](ui-flow.md) (front-end), [`api-contract.md`](api-contract.md) (FE ↔ BE), [`backend-plan.md`](backend-plan.md) (back-end), [`agent.md`](agent.md) và [`agent-graph.md`](agent-graph.md) (AI agent).

## 1. Sơ đồ khối

```mermaid
flowchart LR
  SV([Sinh viên]) & GV([Giảng viên]) --> FE[Front-End · React + Vite]
  FE <-->|HTTP + JSON · api-contract.md| BE[Back-End · FastAPI]
  BE <-->|task / bản nháp câu hỏi| AG[AI Agent · LangGraph]
  AG <-->|prompt / token| LLM[(LLM provider)]
  BE <--> DB[(Database · PostgreSQL)]
  BE <--> VS[(Vector store · Chroma)]
  OPS[DevOps · Docker + CI] -.-> FE & BE & AG & DB & VS
```

Ba điều sơ đồ cố ý thể hiện:

- **Front-end chỉ nói chuyện với back-end.** Không có mũi tên FE → agent hay FE → database.
- **Agent không nối database quan hệ.** Agent nhận dữ liệu từ back-end và trả bản nháp về; back-end là khối duy nhất ghi database, và luôn ghi câu hỏi mới ở trạng thái `PENDING`. *(đề xuất — xem `agent.md` §2)*
- **Chỉ năng lực A đi qua agent.** Năng lực B (tính mức đạt) và C (gợi ý đọc, assignment bù) trong bản nháp là code thường ở back-end; lý do ở [`adr-orchestration.md`](adr-orchestration.md). Quyết định dùng Chroma (§4 câu 3) buộc xem lại điểm này.

## 2. Các khối

| Khối | Chức năng chung | Công nghệ | Lý do (mục trong de-bai.md) |
|---|---|---|---|
| Front-End | Trang theo vai: Test bank, Nộp môn học, Kết quả lớp (giảng viên); Assignment, PLO của tôi (sinh viên) | React 18 + Vite + TypeScript | de-bai.md "Hai vai và ranh giới quyền": đăng nhập 2 vai; "Yêu cầu đầu ra": dùng được ở 360 px. "Phạm vi cố tình loại khỏi đề": front-end dùng React + Vite, không Next.js |
| Back-End | Kiểm vai trong handler, áp quy tắc (`PENDING`, 403, 409), tính mức đạt PLO, gọi agent | Python + FastAPI | de-bai.md "Hai vai và ranh giới quyền": ranh giới quyền phải nằm trong handler ở server; "Acceptance demo": sinh viên gọi duyệt → 403 |
| AI Agent | Từ syllabus và nội dung môn, soạn câu hỏi trắc nghiệm, mỗi câu gắn PLO, trọng số gợi ý và nguồn | LangGraph + một LLM API | de-bai.md "A · Ngân hàng câu hỏi gắn PLO": nhiều bước (đọc, soạn, kiểm) và kết quả phải chờ giảng viên duyệt |
| Database | Môn, session, mục nội dung, câu hỏi × PLO × trọng số, bài nộp; vector của các mục nội dung để tìm đoạn theo nghĩa | PostgreSQL + Chroma | de-bai.md "B · Đánh giá learning outcome theo PLO": kết quả phải truy ngược được tới từng câu và trọng số; "Phạm vi cố tình loại khỏi đề": không vector DB có phí |
| DevOps | Build, test, deploy công khai | Docker + GitHub Actions (`Dockerfile`, `.github/workflows/ci.yml`) | de-bai.md "Yêu cầu đầu ra": web app deploy công khai |

## 3. Một request đi qua các khối

Ví dụ "giảng viên nộp môn học" (`POST /courses`, api-contract §4.2):

1. **FE** gửi hai file kèm token.
2. **BE** kiểm token và vai giảng viên; sai vai thì trả 403 và dừng ở đây.
3. **BE** gọi **agent** với nội dung hai file.
4. **Agent** tách PLO và mục nội dung, gọi **LLM** soạn câu hỏi, tự kiểm định dạng, trả danh sách bản nháp.
5. **BE** ghi các câu vào **database** với `status = "PENDING"`, trả `201 {course_id, created}`.
6. **FE** mở Test bank; giảng viên sửa trọng số rồi duyệt từng câu.

## 4. Đã chốt

Người phụ trách chốt ngày 2026-12-15.

| # | Câu hỏi | Quyết định | Kéo theo |
|---|---|---|---|
| 1 | Streamlit trước hay React ngay? | **React** (React 18 + Vite + TypeScript), ADR-001 trong `prd.md` §8 | `docs/de-bai.md` "Phạm vi cố tình loại khỏi đề" đã sửa cho khớp |
| 2 | SQLite hay PostgreSQL? | **PostgreSQL** | `database_url` mặc định trong `src/config.py` đang là SQLite; cần thêm service PostgreSQL khi chạy local và khi deploy |
| 3 | Có dùng vector store không? | **Có, Chroma** (`chroma_persist_dir` trong `src/config.py`) | Bản nháp C đang tra `source`, không dùng tìm kiếm; `agent.md` §5 câu 1 và `adr-orchestration.md` phải mở lại |

## 5. Chưa chốt

| # | Câu hỏi | Bản nháp đang tạm làm | Chốt trước |
|---|---|---|---|
| 4 | Deploy ở đâu? | Chưa chọn; mới có `Dockerfile` | Buổi DevOps |
| 5 | LLM provider và model nào? | Chưa chọn. `src/config.py` có giá trị mặc định `gpt-4o-mini`, chỉ để khung chạy được | Khi nối LLM vào khung của bài tập 4.1 |
| 6 | Chroma phục vụ bước nào: tìm đoạn đọc cho năng lực C, lấy ngữ cảnh cho năng lực A, hay cả hai? | Chưa thiết kế; bài tập 4.2 đo RAG so với tra `source` cho năng lực C | Sau bài tập 4.2 |
