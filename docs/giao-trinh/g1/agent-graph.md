# MT-01 — Thiết kế graph cho năng lực A

**Bản nháp v0.1** · Dựa trên: flow năng lực A trong [`agent.md`](agent.md) §4 · khung `src/agents/` của repo · Tương ứng bài tập 4.1 (`docs/systems/AGENT_GRAPH.md`)

Tài liệu này biến flow thành ba bảng — state, node, route — và một hình. Chưa có prompt, chưa có LLM thật: khung chạy được bằng node stub với dữ liệu cố định là đủ cho bài tập 4.1.

## 1. State — những gì agent biết

| Field | Kiểu | Ghi bởi | Ghi chú |
|---|---|---|---|
| `syllabus` | `str` | input — từ service `create_course` | Không node nào sửa |
| `content` | `str` | input | Không node nào sửa |
| `plos` | `list[dict]` | `parse_course` | `{id, text}` |
| `sections` | `list[dict]` | `parse_course` | `{id, session, title, where, excerpt}` |
| `drafts` | `list[dict]` | `draft_questions` | Ghi đè mỗi lần soạn; cấu trúc ở `agent.md` §2 dòng Output |
| `invalid` | `list[dict]` | `validate` | `{index, reason}`; rỗng nghĩa là mọi câu hợp lệ |
| `attempts` | `int` | `draft_questions` | Tăng 1 mỗi lần soạn — bộ đếm của vòng lặp |
| `error` | `str \| None` | `parse_course`, `fail` | Có giá trị thì back-end không lưu gì |

Không field nào dùng reducer nối thêm: mỗi lần soạn lại thay cả `drafts`. Không có `messages`, vì đây không phải hội thoại. *(đề xuất — đội cắt tiếp nếu thấy thừa)*

## 2. Node — mỗi node một việc

| Node | Loại | Đọc | Trả về | Stub ở bài tập 4.1 |
|---|---|---|---|---|
| `parse_course` | code thường | `syllabus`, `content` | `plos`, `sections`; hoặc `error` nếu không tách được PLO hay mục nào | 2 PLO và 2 mục cố định |
| `draft_questions` | gọi LLM | `plos`, `sections`, `invalid`, `attempts` | `drafts`, `attempts + 1` | 2 câu cố định, đúng định dạng |
| `validate` | code thường | `drafts`, `plos`, `sections` | `invalid` | chạy thật — không cần LLM |
| `fail` | code thường | `invalid` | `error`, `drafts = []` | chạy thật |

`validate` kiểm từng câu: đủ 4 lựa chọn · `answer` trong 0–3 · có ít nhất một PLO và mọi PLO đều thuộc `plos` · mỗi trọng số trong 0–1 · `source` là ID của một mục có trong `sections`. Đây cũng chính là "kiểm lại schema" mà back-end làm trước khi lưu.

## 3. Graph

```mermaid
flowchart LR
  S([START]) --> P[parse_course]
  P --> RP{route_parsed}
  RP -->|"draft"| D[draft_questions]
  RP -->|"fail"| F[fail]
  D --> V[validate]
  V --> RV{route_valid}
  RV -->|"done"| E([END])
  RV -->|"draft"| D
  RV -->|"fail"| F
  F --> E
```

## 4. Routes — mỗi routing function một dòng

| Hàm | Đọc | Trả về → node tiếp theo |
|---|---|---|
| `route_parsed` | `error` | `"fail"` nếu có lỗi · ngược lại `"draft"` |
| `route_valid` | `invalid`, `attempts` | `"done"` (→ END) nếu `invalid` rỗng · `"draft"` nếu còn câu sai và `attempts < MAX_ATTEMPTS` · ngược lại `"fail"` |

`MAX_ATTEMPTS` là hằng số trong code, giá trị do đội chốt (`agent.md` §5 câu 3). Vòng lặp `draft → validate → draft` dừng bằng bộ đếm này, không dựa vào recursion limit của LangGraph.

## 5. Mọi đường đều tới END

| # | Đường | Kết quả trả cho back-end | Back-end làm gì |
|---|---|---|---|
| 1 | parse → draft → validate → END | `drafts` hợp lệ | lưu tất cả ở `PENDING`, trả 201 |
| 2 | parse → draft → validate → draft → validate → END | `drafts` hợp lệ sau khi soạn lại | như đường 1 |
| 3 | parse → draft → validate → … → fail → END | `error`, `drafts` rỗng | không lưu gì, trả 502 `LLM_BAD_OUTPUT` |
| 4 | parse → fail → END | `error` | không lưu gì; mã lỗi chưa có trong api-contract §2 — *cần bổ sung* |

**Xong khi** `pytest tests/test_agents` xanh với một test cho mỗi đường ở trên, cộng unit test cho hai routing function (mỗi giá trị trả về một trường hợp). Test dùng LLM giả lập; không cần API key.

## 6. Khớp với code

| File | Nội dung | Hiện trạng trong repo |
|---|---|---|
| `src/agents/state.py` | `TypedDict` theo bảng §1 | có khung mẫu `AgentState`, cần thay |
| `src/agents/nodes/*.py` | bốn node theo bảng §2 | có `example_node.py` (`analyze_node`, `respond_node`), cần thay |
| `src/agents/graph.py` | năm lệnh gọi dựng graph theo hình §3 | có graph mẫu `analyze → respond`, cần thay |
| `tests/test_agents/test_graph.py` | bốn đường + hai routing function | có test của graph mẫu, cần thay |

Sau khi code xong, chạy `agent.get_graph().draw_mermaid()` và dán kết quả cạnh hình §3: hai hình phải cùng node, cùng edge.

## 7. Chưa chốt

| # | Câu hỏi | Bản nháp đang tạm làm |
|---|---|---|
| 1 | Soạn lại toàn bộ hay chỉ soạn lại các câu sai? | Toàn bộ — đơn giản hơn, tốn token hơn |
| 2 | Gọi LLM một lần cho cả môn hay một lần mỗi session? | Mỗi session một lần, bên trong `draft_questions` (`agent.md` §2 dòng Context) |
| 3 | `parse_course` có đủ bằng code thường không, hay syllabus thật cần LLM để tách? | Code thường, vì dữ liệu mẫu là Markdown có cấu trúc |
| 4 | Đường 4 (không tách được môn) trả mã lỗi nào cho front-end? | Chưa có trong contract |
