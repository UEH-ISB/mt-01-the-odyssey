# MT-01 agent — job and rules

> Dựa trên: `docs/de-bai.md` · `docs/systems/SPEC.md` · `docs/systems/API.md` · `docs/systems/ARCHITECTURE_5BLOCK.md`.
> Số sau dấu `:` là dòng của file đó. Mục không có dòng nguồn ghi **(suggestion)**.
> Trạng thái: người học chọn qua phỏng vấn ngày 2026-12-01. **Bảng Rules là quyết định của nhóm — cần nhóm ký duyệt**
> (`buoi-03_ex.md` Ex 1.4, "Manual").

## 0. Năm câu hỏi — câu trả lời đã chọn

| # | Câu hỏi | Trả lời | Nguồn |
|---|---|---|---|
| 1 | Agent nào? | **A và C** là việc của agent; **B là code thường, không dùng LLM** | `de-bai.md` "Ba năng lực" :51–64 · `ARCHITECTURE_5BLOCK.md`:58, :67 |
| 2 | Vì sao cần agent? | A cần nhiều bước: đọc → soạn câu → gắn PLO → gợi ý trọng số · C cần tìm đoạn → trích đúng chỗ → chọn câu đã duyệt · cả hai phải **dừng chờ duyệt** và **biết từ chối** · B không cần agent vì kết quả phải truy ngược được tới từng câu và trọng số | `de-bai.md`:51–53, :62–64, :54, :78–79, :60 |
| 3 | Áp dụng ở đâu? | **Chỉ back-end gọi agent**, người dùng không gọi thẳng (không có trang chat) · A chạy từ `POST /courses` (Upload course), kết quả hiện ở Test bank · C chạy từ `GET /me/recommendations` và `POST /me/assignments/next` (My PLO result) | `ARCHITECTURE_5BLOCK.md`:57 · `SPEC.md`:13–14, :18, :20 · `API.md`:13, :20–21, :42 |
| 4 | Làm gì, không làm gì? | Xem mục 2, Rules | — |
| 5 | Có dùng LangGraph? | **Có.** Có điểm dừng chờ giảng viên duyệt (interrupt), có vòng lặp theo từng sinh viên, có nhánh "tìm thấy đoạn hay không" | `de-bai.md`:54, :67, :77 · `ARCHITECTURE_5BLOCK.md`:58 |

**Thư mục code:** **mở rộng `src/agents/`** của template (đang được `src/api/routes.py:3` dùng), không tạo `src/agent/` mới.
Ghi theo yêu cầu ở `buoi-03_ex.md`:1079. Hệ quả: các bước sau của Ex 1.4 ghi `src/agent/CLAUDE.md` thì đổi thành
`src/agents/CLAUDE.md`.

## 1. Job

| Năng lực | Agent làm gì | Xong khi | Nguồn |
|---|---|---|---|
| A · test bank | Từ syllabus và nội dung môn, soạn câu trắc nghiệm, mỗi câu gắn ≥ 1 PLO kèm trọng số gợi ý | Mọi câu lưu ở `PENDING`, có ≥ 1 PLO và trọng số; graph **dừng** chờ giảng viên duyệt | `de-bai.md` "A · Ngân hàng câu hỏi gắn PLO" :51–55 · `API.md` #2 |
| B · đánh giá PLO | **Không phải agent.** Service back-end tính mức đạt từng PLO từ trọng số đã duyệt (code thường, không LLM) | Có mức đạt mỗi PLO và trace tới từng câu, từng trọng số | `de-bai.md` "B · Đánh giá learning outcome theo PLO" :57–60 · `API.md` #7, `TraceItem` |
| C · cá nhân hoá | Với PLO đang thiếu, tìm đoạn tương ứng trong nội dung môn và trích nguồn; dựng assignment mới từ câu đã duyệt | Gợi ý đọc trỏ đúng chỗ (hoặc nói rõ "không có nguồn"); assignment mới chỉ có câu `APPROVED` | `de-bai.md` "C · Cá nhân hoá theo sinh viên" :62–64 · `API.md` #9, #10 |

## 2. Rules

| Loại | Quy tắc | Nguồn |
|---|---|---|
| **Allowed** | Đọc syllabus và nội dung môn | `de-bai.md` "Đầu vào" :45–46 |
| **Allowed** | Soạn câu hỏi, PLO và trọng số gợi ý — **chỉ lưu ở `PENDING`** | `de-bai.md`:51–54 |
| **Allowed** | Trích nội dung môn làm gợi ý đọc (nội dung môn là nguồn **duy nhất**) | `de-bai.md`:46, :64 |
| **Allowed** | Chọn câu `APPROVED` theo PLO đang thiếu để dựng assignment mới | `de-bai.md`:63–64 · `API.md`:41 |
| **Needs approval** | Câu hỏi và trọng số chỉ được dùng sau khi **giảng viên chủ môn** duyệt (`PENDING` → `APPROVED`); server từ chối mọi vai khác (403) | `de-bai.md`:54–55, :95, :102–103 · `API.md` #5 |
| **Needs approval** | Sửa trọng số là việc của giảng viên, không phải của agent | `de-bai.md`:100 · `API.md` #4 |
| **Needs approval** | Chạy lại A cho một môn đã upload thì phải do giảng viên bấm **(suggestion)** | — |
| **Limit** | Mỗi assignment 10 câu; số câu của assignment **mới** chưa chốt | `de-bai.md`:57, :96, "Cần chốt" 3 (:111) |
| **Limit** | Không tìm được đoạn khớp → nói "không có nguồn", **không** gợi ý đọc **(suggestion)** | suy từ `de-bai.md`:64 "trích đúng chỗ" |
| **Limit** | Tối đa N bước mỗi yêu cầu (N do nhóm chọn); AI quá thời gian → `504 AI_TIMEOUT` | **(suggestion)** · `API.md`:36 |
| **Limit** | Mọi mức đạt PLO phải truy ngược được tới câu và trọng số | `de-bai.md`:60 · `API.md` `TraceItem` |
| **Banned** | Đưa câu `PENDING` vào assignment | `de-bai.md`:55, :64 · `API.md`:41 |
| **Banned** | Agent tự duyệt — không có gì được duyệt tự động; quyền nằm trong handler ở server | `de-bai.md`:54, :88, :95 |
| **Banned** | Đọc hoặc trả dữ liệu của người khác: kết quả của sinh viên khác, môn của giảng viên khác | `de-bai.md` "Hai vai và ranh giới quyền" :85–86 |
| **Banned** | Tích hợp LMS thật · chấm bài tự luận · dùng dữ liệu sinh viên thật | `de-bai.md`:120, :121, :27 |

> Người học đã bỏ (2026-12-01): "multi-agent", "fine-tuning", "vector DB trả phí". Nguồn của chúng là mục
> "Dữ liệu và giới hạn" của `de-bai.md`, mục này đã bị xoá; chỉ còn `buoi-03_ex.md`:1062 nhắc tới "no multi-agent".

## 3. Flow

Chỉ có hộp và mũi tên; state và node để chương sau. Hộp `pause` là **interrupt** của LangGraph:
graph dừng và chờ giảng viên, không có gì tự duyệt.

### A · test bank

```mermaid
flowchart LR
  A0([START: POST /courses]) --> A1[read syllabus + course content]
  A1 --> A2[draft questions]
  A2 --> A3[map each question to PLOs + suggest weights]
  A3 --> A4[save all as PENDING]
  A4 --> A5[/pause: lecturer reviews, edits weights, approves/]
  A5 --> A9([END: questions APPROVED])
```

### B · đánh giá PLO (code thường, không phải agent — để tham chiếu)

```mermaid
flowchart LR
  B0([START: POST /assignments/id/submit]) --> B1[load answers + approved weights]
  B1 --> B2[level per PLO]
  B2 --> B3[trace: question + weight per PLO]
  B3 --> B4[mark missing PLOs]
  B4 --> B9([END: results to C])
```

### C · cá nhân hoá

```mermaid
flowchart LR
  C0([START: GET /me/recommendations]) --> C1[take missing PLOs from B]
  C1 --> C2[search course content for the PLO]
  C2 --> C3{passage found?}
  C3 -->|yes| C4[reading suggestion + exact source]
  C3 -->|no| C5[say: no source]
  C4 --> C6([POST /me/assignments/next])
  C6 --> C7{enough APPROVED questions on those PLOs?}
  C7 -->|yes| C8[new assignment, APPROVED only]
  C7 -->|no| C10[empty: wait for lecturer approval]
  C8 --> C9([END])
  C5 --> C9
  C10 --> C9
```

## 4. Open decisions

- Sáu câu của `de-bai.md` "Cần chốt" (:109–114), nhóm tự quyết: ngưỡng PLO "đang thiếu" · trọng số có cộng đủ 100% không · số câu và điểm dừng của vòng lặp · thế nào là "đã đọc xong" · ESL · vai quản lý chương trình.
- N — số bước tối đa mỗi yêu cầu, và thời gian chờ AI.
- C tìm đoạn bằng cách nào: pgvector (`ARCHITECTURE_5BLOCK.md`) hay tìm theo mục của syllabus.
- A chạy đồng bộ hay chạy nền (`API.md`:42, :106).
- LLM provider (`ARCHITECTURE_5BLOCK.md` "Open decisions").
- `requirements.txt:11` mới ghi `langgraph>=0.2.0`, chưa pin version — sẽ pin ở Step 2.
- Vai Admin (`SPEC.md` #13) chưa có trong Rules.
