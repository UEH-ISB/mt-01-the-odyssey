<!--
Template PRD — copy ra thư mục của đội, đổi tên thành prd.md, xoá mọi khối chú thích như khối này.
Khung 9 mục lấy từ docs/giao-trinh/docs_sp/gate-1-chot-de-tai.md mục "2 · PRD"; bài mẫu đã điền: docs/giao-trinh/g1/prd.md.
PRD không cần dài; cần KHỚP VỚI CODE. Dòng nào không có trong đề bài thì ghi *(giả định)* và nhắc lại ở §9.
-->

# PRD — <Tên sản phẩm> *(tên tạm)*

> Nguồn: [`docs/de-bai.md`](../../de-bai.md) · [brief](brief.md) · [wireframe và UI flow](ui-flow.md). PRD là tài liệu sống: đổi hướng thì sửa PRD **trong cùng PR với code**. Dòng không có trong đề bài được ghi *(giả định)* và nhắc lại ở §9.

## 1. Bối cảnh & Mục tiêu

<!-- Mở rộng "Bài toán" của brief. Vẽ vòng lặp chính trong một khối, rồi bảng mục tiêu: mỗi mục tiêu phải THẤY ĐƯỢC ở đâu đó trên sản phẩm. -->
<Bối cảnh, 2–3 câu.>

**Phạm vi giai đoạn này:** <làm gì, cố tình bỏ gì> *(chốt <yyyy-mm-dd>)*.

```
<Đầu vào> → <AI làm gì> → <NGƯỜI DUYỆT> → <người dùng nhận gì> → <đo được gì> → <vòng lặp quay lại đâu>
```

| Mục tiêu | Thấy được ở đâu |
|---|---|
| G1. <...> | <màn hình, con số, mã lỗi chứng minh mục tiêu này> |
| G2. <...> | <...> |

## 2. User personas

| Vai trò | Mô tả | Mục tiêu chính | Quyền hạn |
|---|---|---|---|
| **<Vai 1>** | <...> | <...> | <làm được gì, trên dữ liệu của ai> |
| **<Vai 2>** | <...> | <...> | <...> |

**Ma trận quyền** — kiểm ở handler phía server; ẩn nút trên giao diện không phải kiểm quyền.

| Hành động | <Vai 1> (chủ sở hữu) | <Vai 1> (khác) | <Vai 2> |
|---|:-:|:-:|:-:|
| <hành động> | ✓ | 403 | 403 |
| <hành động> | 403 | 403 | ✓ (chỉ của mình) |

## 3. User stories

<!-- Tiêu chí chấp nhận phải TEST ĐƯỢC (có mã lỗi, có con số, có câu hiển thị). P0 = cần cho Acceptance demo của đề bài; P1 = theo dõi, tiện ích; P2 = để sau. Cột Trang nối sang ui-flow.md. -->
| # | Story | Tiêu chí chấp nhận | Ưu tiên | Trang |
|---|---|---|---|---|
| US1 | Là <vai>, tôi muốn <hành động>, để <kết quả> | <điều kiện kiểm được; lỗi thì sao> | P0 | <trang> |
| US2 | <...> | <...> | P0 | <...> |
| US3 | Là <vai>, tôi muốn theo dõi tiến độ <...> | <...> | P1 | <...> |

## 4. Luồng chính (happy path)

<!-- Theo Acceptance demo của đề bài. Đánh số từng bước, mỗi bước là một màn hình trong ui-flow.md. Bước nằm ngoài demo thì ghi rõ. Con số minh hoạ thì nói là minh hoạ. -->
1. <Vai 1> đăng nhập → **<màn hình>**: <làm gì>.
2. <...>
3. Mở trang 403 bằng <vai sai> → <gọi API của vai khác> → `403`.

## 5. Human-in-the-loop

<!-- AI không bao giờ tự làm hành động có hiệu lực. Liệt kê MỌI hành động rủi ro (ghi DB, gửi cho người khác, tốn tiền, không hoàn tác được). -->
Agent **không bao giờ tự <hành động>**: mọi thứ AI sinh ra bắt đầu ở `PENDING`.

```mermaid
stateDiagram-v2
    [*] --> PENDING: AI đề xuất
    PENDING --> APPROVED: <vai> xác nhận
    APPROVED --> [*]: có hiệu lực
```

| Hành động rủi ro | Vì sao rủi ro | Xác nhận ở đâu | Thấy gì trước khi bấm | Phía server |
|---|---|---|---|---|
| **<Hành động>** | <hậu quả nếu sai> | <hộp thoại / nút> | <thông tin đủ để quyết> | <ai được gọi; vai khác → 403; trạng thái sai → 409> |

## 6. Xử lý lỗi & giới hạn

<!-- Viết đúng câu người dùng đọc trên màn hình: nói chuyện gì xảy ra, dữ liệu của họ còn không, bước tiếp theo là gì. Trạng thái "chờ" đúng nghiệp vụ không phải lỗi. -->
| Tình huống | Người dùng thấy |
|---|---|
| Đang xử lý | "<...> Thường mất <x>. <Điều gì chưa xảy ra.>" |
| AI trả sai định dạng | "<Không làm được gì. Vì sao. Dữ liệu bạn chọn vẫn còn.>" + *Thử lại* |
| Chưa có dữ liệu | "<...>" + <nút bước tiếp theo> |
| Không có nguồn khớp | "<...> hệ thống không gợi ý gì thay vì đoán." |
| Mất kết nối | "<...> Giá trị bạn nhập vẫn còn trên trang." + *Thử lại* |
| Ngoài quyền | Trang 403 nói vai nào được làm việc đó và "Không có dữ liệu nào bị thay đổi." |

**Hệ thống KHÔNG làm được, và nói thẳng với người dùng:** <...> · <...>.

## 7. Dữ liệu

| Dữ liệu | Nguồn | Định dạng |
|---|---|---|
| <...> | <file mẫu trong data/ hoặc mô phỏng> | <...> |

Chỉ dùng dữ liệu công khai, mô phỏng hoặc đã ẩn danh. Không dùng dữ liệu người dùng thật.

**Thực thể:** `<Entity>` · `<Entity>` (<trường quan trọng>) · `<Result>` (tính ra, không lưu tay).

**Cách tính <con số chính>** — phải truy ngược được:

> <công thức>

Ví dụ với dữ liệu mẫu: <bảng nhỏ + phép tính ra con số cụ thể>.

**API** — tóm tắt; đầy đủ ở [`api-contract.md`](api-contract.md):

| Method · route | Hàm front-end | Vai | Ghi chú |
|---|---|---|---|
| `POST /<...>` | `<fn>` | <vai> | <trạng thái sinh ra; mã lỗi đặc biệt> |

## 8. Tech stack (dự kiến)

| Khối | Lựa chọn | Nguồn / lý do |
|---|---|---|
| Front-end | <...> | <đã chốt ngày nào / chưa chốt> |
| Back-end | Python, FastAPI | khung repo `src/main.py` |
| Agent | LangGraph | `src/agents/graph.py` |
| LLM | <...> | <...> |
| Lưu trữ | <...> | <...> |
| Deploy | <...> | <...> |

**ADR-001 · <Quyết định>**
- *Bối cảnh:* <...>
- *Phương án:* <A> · <B> · <C>
- *Quyết định:* <...> — <đã chốt ngày nào>
- *Vì sao:* <...>
- *Cái giá:* <...>

## 9. Known Ambiguities

<!-- Mọi thứ chưa chốt nằm ở đây, kể cả ngưỡng eval. Cột "Bản nháp đang tạm làm" nói thật hành vi hiện tại để không ai nhầm là đã chốt. Câu đã chốt thì gạch đi và ghi ngày, đừng xoá. -->
| # | Chưa chốt | Bản nháp đang tạm làm | Ảnh hưởng | Chốt trước |
|---|---|---|---|---|
| 1 | <câu hỏi lấy từ de-bai.md "Cần chốt"> | <...> | <story, mục bị ảnh hưởng> | <buổi / gate> |
| 2 | Golden dataset chia bao nhiêu case mỗi việc AI; ngưỡng đạt từng chỉ số | Chưa có dataset | Kết luận eval vòng 1 | trước eval vòng 1 |
| 3 | ~~<câu đã chốt>~~ — **đã chốt <...>** (<yyyy-mm-dd>) | <...> | <...> | xong |

Câu 1–<n> lấy nguyên từ `de-bai.md` "Cần chốt"; các câu sau phát sinh khi <...>.
