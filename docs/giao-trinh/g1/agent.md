# MT-01 — AI agent: nhiệm vụ và quy tắc

**Bản nháp v0.1** · Dựa trên: [`docs/de-bai.md`](../../de-bai.md) · [`prd.md`](prd.md) §5–§7 · [`api-contract.md`](api-contract.md) · [`architecture-5block.md`](architecture-5block.md) · Tương ứng bài tập 1.4 (`docs/systems/AGENT.md`)

Tài liệu này trả lời "agent làm gì và không làm gì" trước khi có dòng code nào. Thiết kế graph (state, node, edge) nằm ở [`agent-graph.md`](agent-graph.md); lý do chọn mức orchestration nằm ở [`adr-orchestration.md`](adr-orchestration.md).

## 1. Nhiệm vụ (Job)

| Năng lực | Ai làm | Việc | Xong khi | Nguồn |
|---|---|---|---|---|
| A · test bank | **AI agent** | Từ syllabus và nội dung môn, soạn câu hỏi trắc nghiệm; mỗi câu gắn ít nhất một PLO, trọng số gợi ý và mục nội dung đã sinh ra nó | Mọi câu trả về đều qua kiểm định dạng; back-end lưu tất cả ở `PENDING` | de-bai.md "A · Ngân hàng câu hỏi gắn PLO" |
| B · đánh giá PLO | **Code thường**, không LLM | Tính mức đạt từng PLO từ bài nộp và trọng số đã duyệt | Có mức đạt và bảng truy vết tới từng câu, từng trọng số | de-bai.md "B · Đánh giá learning outcome theo PLO"; công thức ở prd.md §7 |
| C · cá nhân hoá | **Code thường** trong bản nháp *(đề xuất)* | Gợi ý đọc = mục `source` của các câu sinh viên làm sai có PLO đang thiếu; assignment bù = câu đã duyệt của các PLO đó | Mỗi gợi ý trỏ đúng một mục nội dung; assignment bù chỉ có câu `APPROVED` | de-bai.md "C · Cá nhân hoá theo sinh viên"; hợp đồng trích nguồn ở prd.md §7 |

Vì sao B không cần AI: đó là một phép chia có công thức cố định, và đề bài đòi truy ngược được từng con số. Vì sao C tạm không cần AI: mỗi câu hỏi đã mang sẵn `source`, nên "đọc phần nào" tra được mà không phải đoán. Cái giá của lựa chọn này ghi ở §5 câu 1.

## 2. Sáu thứ phải thiết kế — cho năng lực A

Theo slide 44 của `slide/buoi-03_vi.html`.

| Thứ | Thiết kế cho MT-01 | Nguồn / ghi chú |
|---|---|---|
| Trigger | Giảng viên gửi form Nộp môn học → `POST /courses` → service `create_course` gọi `agent.ainvoke(...)`. Không có lịch chạy, không có sự kiện nào khác | api-contract §4.2 |
| Instruction | Vai: người soạn câu hỏi trắc nghiệm cho một môn đại học. Quy tắc: chỉ dùng nội dung trong các mục được đưa; mỗi câu 4 lựa chọn, một đáp án đúng; mỗi câu gắn ít nhất một PLO của môn kèm trọng số 0–1; ghi mục nội dung đã dùng. Định dạng: JSON theo schema ở dòng Output | de-bai.md "A"; câu chữ prompt cụ thể viết khi nối LLM vào khung của bài tập 4.1 |
| Context | Danh sách PLO của môn + các mục nội dung của **một session mỗi lần gọi LLM** + (khi thử lại) các câu bị loại kèm lý do. Không đưa dữ liệu sinh viên, không đưa câu hỏi của môn khác | Chia theo session để vừa context window *(đề xuất)* |
| Tools | **Không có tool nào** trong bản nháp: mọi dữ liệu vào qua state, kết quả ra qua state. Agent không đọc, không ghi database | Quyền hẹp nhất có thể; xem §5 câu 2 |
| Output | `drafts`: danh sách `{session, text, options[4], answer, plos: {plo_id: weight}, source}`. Back-end kiểm lại schema rồi lưu ở `PENDING` | Khớp kiểu `Question` ở api-contract §5 |
| Guardrail | Điểm dừng: tối đa `MAX_ATTEMPTS` lần soạn lại — *con số do đội chốt*. Cấm và cần duyệt: bảng §3 | de-bai.md "Cần chốt" câu 3 |

## 3. Quy tắc (Rules)

| Loại | Quy tắc | Nguồn |
|---|---|---|
| Được phép | Đọc syllabus và nội dung môn do giảng viên của môn tải lên · soạn câu hỏi và trọng số gợi ý · trích nguyên văn nội dung môn | de-bai.md "Đầu vào", "A" |
| Cần duyệt | Một câu hỏi hoặc trọng số chỉ vào assignment sau khi **giảng viên của môn** duyệt. Agent không có đường nào đặt `APPROVED` | de-bai.md "A", "Hai vai và ranh giới quyền" |
| Giới hạn | Tối đa `MAX_ATTEMPTS` lần soạn lại mỗi request *(chưa chốt)* · còn câu sai định dạng sau lần cuối → trả lỗi, không lưu câu nào · mục nội dung không đủ để soạn → không bịa, trả ít câu hơn | prd.md §6; de-bai.md "Cần chốt" câu 3 |
| Cấm | Tự duyệt · ghi database · dùng kiến thức ngoài nội dung môn để soạn câu · đọc bài nộp hay kết quả của sinh viên · chấm tự luận · multi-agent · fine-tune · vector DB có phí · dữ liệu sinh viên thật | de-bai.md "Phạm vi cố tình loại khỏi đề", "Dữ liệu và giới hạn" |

## 4. Flow

Chỉ hộp và mũi tên; state và node ở [`agent-graph.md`](agent-graph.md).

```mermaid
flowchart LR
  subgraph A [A · test bank — AI agent]
    A0([START]) --> A1[tách PLO và mục nội dung] --> A2[soạn câu hỏi + PLO + trọng số + nguồn] --> A3{đúng định dạng?}
    A3 -->|có| A4[trả bản nháp] --> A9([END])
    A3 -->|chưa, còn lượt| A2
    A3 -->|chưa, hết lượt| A5[trả lỗi, không lưu gì] --> A9
  end
  A4 -.-> H[/back-end lưu PENDING → giảng viên sửa và duyệt từng câu/]
  subgraph C [C · cá nhân hoá — code thường]
    C0([START]) --> C1[lấy PLO đang thiếu từ B] --> C2[lấy source của các câu làm sai] --> C3{có source?}
    C3 -->|có| C4[gợi ý đọc + trích nguồn] --> C5[chọn câu đã duyệt của các PLO đó] --> C6[assignment bù] --> C9([END])
    C3 -->|không| C7[nói rõ: không có nguồn] --> C9
  end
```

Điểm chờ giảng viên duyệt nằm **ngoài** graph: graph kết thúc khi trả bản nháp, còn việc chờ được giữ bằng trạng thái `PENDING` trong database. Lý do ở `adr-orchestration.md` §4.

## 5. Chưa chốt

| # | Câu hỏi | Bản nháp đang tạm làm | Ảnh hưởng |
|---|---|---|---|
| 1 | Gợi ý đọc (C) có cần AI tìm đoạn trong nội dung môn không, hay tra `source` là đủ? **Chroma đã được chốt dùng** (`architecture-5block.md` §4), nên câu này phải trả lời lại | Vẫn tra `source` — chưa thiết kế lại. Hạn chế: chỉ gợi ý được mục đã sinh ra câu hỏi; câu không có `source` thì không có gợi ý | Có cần tool tìm kiếm và vector store không |
| 2 | Agent có được cấp tool đọc (ví dụ tìm trong nội dung môn) không? | Không tool | Quyền của agent, bảng Rules |
| 3 | `MAX_ATTEMPTS` là bao nhiêu? Có trần token hoặc chi phí mỗi request không? | Chưa đặt | Guardrail, chi phí |
| 4 | Mỗi session sinh bao nhiêu câu? Có yêu cầu phủ đủ mọi PLO không? | Chưa đặt | Instruction, kiểm định dạng |
| 5 | Trọng số trong một câu có buộc cộng bằng 1 không? | Không ép (prd.md §9 câu 2) | Bước kiểm định dạng |
| 6 | Model nào, temperature bao nhiêu? | Chưa chọn; `src/config.py` mặc định `gpt-4o-mini` | Chi phí, độ ổn định |
| 7 | Sáu câu trong de-bai.md "Cần chốt" | Xem prd.md §9 câu 1–6 | Toàn bộ vòng lặp B → C |

## 6. Harness — gom lại

Harness là mọi thứ bao quanh lời gọi LLM (định nghĩa ở `slide/buoi-04_vi.html`, mục 4.1). Tài liệu này và các tài liệu bên cạnh đã thiết kế từng phần của nó; bảng dưới chỉ gom lại để thấy đủ hay thiếu. Không có thư viện hay file nào tên là "harness": một phần nằm trong graph, một phần nằm ở back-end.

| Phần của harness | Trong MT-01 là gì | Thiết kế ở đâu | Nằm ở khối nào |
|---|---|---|---|
| Vòng agent | `parse_course → draft_questions → validate`, có vòng soạn lại | `agent-graph.md` §3 | AI agent |
| Tool | Không có tool nào *(đề xuất)* | §2 dòng Tools | — |
| Vòng phản hồi | Node `validate` kiểm từng câu bằng code, ghi `invalid` kèm lý do để lần soạn lại biết sai ở đâu | `agent-graph.md` §2 | AI agent |
| Giới hạn | `MAX_ATTEMPTS` lần soạn lại *(chưa chốt)*; trần token hoặc chi phí *(chưa có)* | §3 dòng Giới hạn, §5 câu 3 | AI agent |
| Guardrail đầu ra | Back-end kiểm lại schema; sai thì không lưu câu nào, trả 502 | `backend-plan.md` §3, §5 | Back-end |
| Guardrail quyền | Agent không ghi database; chỉ giảng viên của môn duyệt được, vai khác nhận 403 | §3 dòng Cần duyệt, Cấm; `backend-plan.md` §3 | Back-end |
| Con người duyệt | Mọi câu ở `PENDING` tới khi giảng viên duyệt | `prd.md` §5 | Back-end + front-end |
| Quản lý context | Mỗi lần gọi LLM chỉ đưa PLO và các mục của một session | §2 dòng Context | AI agent |
| Quan sát | Log prompt, token, chi phí mỗi lần gọi — *chưa thiết kế* | `backend-plan.md` §7 câu 4 | Back-end |

Hai ô còn trống thật sự là **trần chi phí** và **quan sát**. Cả hai đều chưa chốt.
