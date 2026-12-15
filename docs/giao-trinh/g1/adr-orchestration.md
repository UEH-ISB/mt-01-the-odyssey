# ADR-002 · Mức orchestration cho AI agent của MT-01

**Trạng thái: ĐỀ XUẤT — chưa được đội chốt; phần về năng lực C cần xem lại** vì Chroma đã được chốt dùng ngày 2026-12-15 (`architecture-5block.md` §4, điều kiện mở lại ở §6) · Dựa trên: [`agent.md`](agent.md) · [`agent-graph.md`](agent-graph.md) · [`docs/de-bai.md`](../../de-bai.md) · mục 5.1 của `slide/buoi-04_vi.html` · Tương ứng bài tập 4.3 (`docs/ADR-orchestration.md`)

ADR-001 (front-end dùng React) nằm trong [`prd.md`](prd.md) §8.

## 1. Bối cảnh

Hệ thống có ba năng lực A, B, C (de-bai.md "Ba năng lực"). Câu hỏi cần quyết: mỗi năng lực chạy bằng gì — code thường, một chain, một router, một graph, hay multi-agent? Buổi 4 đưa ra nguyên tắc: dùng bậc thấp nhất còn phù hợp, vì mỗi bậc thêm vào đều tốn thời gian debug và test.

Hai ràng buộc từ đề bài:

- de-bai.md "Phạm vi cố tình loại khỏi đề": **không multi-agent**. Bậc cao nhất bị loại sẵn.
- de-bai.md "A · Ngân hàng câu hỏi gắn PLO": kết quả của AI phải chờ giảng viên duyệt.

## 2. Bằng chứng từ yêu cầu

| Năng lực | Có bước nào cần LLM? | Có rẽ nhánh lúc chạy? | Có vòng lặp? | Bằng chứng |
|---|---|---|---|---|
| A · test bank | Có: soạn câu hỏi | Có: bản nháp hợp lệ hay không | Có: soạn lại khi sai định dạng, có trần | prd.md §6 — "LLM trả sai định dạng → không lưu câu nào"; `agent-graph.md` §5 có 4 đường |
| B · đánh giá PLO | Không | Không | Không | prd.md §7 — một công thức cố định, phải truy ngược được |
| C · cá nhân hoá | Không, trong bản nháp | Một nhánh: có `source` hay không | Không | prd.md §7 — hợp đồng trích nguồn tra được bằng truy vấn |

## 3. Các phương án cho năng lực A

| Phương án | Ưu | Nhược |
|---|---|---|
| 1 · Chain cố định: tách → soạn → kiểm | Ít code nhất | Không soạn lại được; sai một câu là hỏng cả request |
| 2 · Chain + vòng `for` viết tay trong service | Không cần LangGraph; dễ đọc với người chỉ biết Python | Vòng lặp và nhánh lỗi nằm lẫn trong service; không có hình graph để đối chiếu; không dùng được bài tập 4.1 |
| 3 · Graph LangGraph nhỏ: 4 node, 2 routing function | Vòng lặp và mọi lối ra hiện rõ trên hình; mỗi đường một test; khớp khung `src/agents/` có sẵn | Thêm một thư viện và một lớp khái niệm cho một luồng khá ngắn |
| 4 · Multi-agent | — | Bị đề bài loại |

## 4. Quyết định (đề xuất)

- **A: phương án 3**, graph nhỏ theo `agent-graph.md`.
- **B và C: code thường** trong tầng service của back-end, không qua agent.
- **Điểm chờ giảng viên duyệt: trạng thái `PENDING` trong database**, không dùng `interrupt` + checkpointer của LangGraph.

Lý do cho điểm cuối: giảng viên duyệt **từng câu**, có thể sau nhiều ngày, qua endpoint riêng (`POST /questions/{id}/approve`, api-contract §4.5). Đó là một thay đổi trạng thái của dữ liệu, không phải một lượt chạy graph đang treo. Giữ graph ngắn — chạy xong trong một request — thì không cần lưu state giữa các request.

Phương án 2 là lựa chọn đứng thứ hai và hoàn toàn chấp nhận được: nếu đội thấy graph 4 node là thừa, bỏ nó là một quyết định đúng, không phải thất bại.

## 5. Hệ quả

| Được | Mất |
|---|---|
| Agent chỉ có một việc, không tool, không quyền ghi → bảng Rules ngắn | Gợi ý đọc (C) chỉ trỏ được tới mục đã sinh ra câu hỏi, không tìm được đoạn khác hay hơn |
| B và C test được như hàm thường, không cần LLM giả lập | Nếu sau này C cần tìm kiếm ngữ nghĩa thì phải mở lại ADR này |
| Không cần checkpointer, không cần lưu state của graph | Không minh hoạ được `interrupt` của LangGraph bằng chính dự án này |
| Bốn đường của graph khớp bốn test | Một request `POST /courses` có thể gọi LLM nhiều lần → cần trần `MAX_ATTEMPTS` |

## 6. Mở lại quyết định này khi

- Đội chốt rằng gợi ý đọc phải tìm đoạn bằng ngữ nghĩa (`agent.md` §5 câu 1) → C cần tool tìm kiếm, và có thể cần router.
- `POST /courses` vượt timeout khi deploy → chuyển sang job nền; lúc đó checkpointer có giá trị.
- Giảng viên muốn "duyệt cả lô rồi mới sinh tiếp" → điểm chờ quay vào trong graph, cần `interrupt`.

## 7. Ai quyết

Đội dự án. Bản này chỉ nêu phương án và bằng chứng; mentor hỏi bằng chứng, không chọn thay.
