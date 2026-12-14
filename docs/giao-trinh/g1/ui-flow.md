# MT-01 — Wireframe & UI flow

Nguồn: [`docs/de-bai.md`](../../de-bai.md) · [PRD](prd.md) §3–§6 · yêu cầu màn hình: [`gate-1-chot-de-tai.md`](../docs_sp/gate-1-chot-de-tai.md) "3 · Wireframe / UI Flow".

Các ảnh dưới đây chụp từ **bản nháp React đang chạy** trong [`web/`](web/) (cách chạy: [README](README.md)), không phải ảnh vẽ. Dữ liệu là giả lập. Nhãn vàng *chưa chốt* đánh dấu giá trị đề bài còn để ngỏ (PRD §9). Mỗi trang xem được từng trạng thái qua `?state=` (bảng "Bản nháp" ở góc phải dưới).

| Route | Trang | Vai | Trạng thái xem được |
|---|---|---|---|
| `/login` | Đăng nhập | mọi người | ok · loading · error |
| `/lecturer/upload` | Nộp môn học | giảng viên | ok · loading · done · error |
| `/lecturer/test-bank` | **Test bank** ★ | giảng viên | ok · loading · empty · error · confirm |
| `/lecturer/results` | Kết quả lớp (P1) | giảng viên | ok · loading · empty |
| `/student/assignment` | Danh sách assignment | sinh viên | ok · loading · empty |
| `/student/assignment/:key` | Làm assignment | sinh viên | ok · loading · empty · error · confirm |
| `/student/results` | **Kết quả PLO của tôi** ★ | sinh viên | ok · loading · empty |
| `/403` | Không có quyền | mọi người | — |

## Màn hình

### 1 · Test bank — giảng viên, màn hình chính
![Test bank](img/01-test-bank.png)

- **Thấy:** 4 con số tổng quan; **độ phủ PLO** của các câu đã duyệt (PLO5 đang 0 câu); từng câu với trạng thái, mục nội dung đã sinh ra nó, đáp án, PLO × trọng số AI gợi ý và tổng trọng số.
- **Làm:** lọc theo session và trạng thái (mở sẵn *Chờ duyệt*); sửa trọng số câu `PENDING`; duyệt từng câu hoặc chọn nhiều câu rồi duyệt một lần.
- **API:** `getQuestions` · `updateWeight` · `approveQuestions` — **Đề bài:** năng lực A — **Story:** US2–US5.

### 2 · Kết quả PLO của tôi — sinh viên, màn hình chính
![Kết quả PLO của tôi](img/02-my-plo.png)

- **Thấy:** "2/4 PLO đã đạt"; mỗi PLO có phần trăm, thanh và nhãn chữ *Đạt* / *Đang thiếu*; "Vì sao 26%?" mở bảng câu × đúng/sai × trọng số kèm phép tính; **Đọc gì để bù** trích đúng mục trong nội dung môn và nêu câu nào dẫn tới gợi ý đó.
- **Làm:** mở truy vết; tick đã đọc xong; mở assignment mới cho PLO còn thiếu.
- **API:** `getMyResults` · `getRecommendations` · `getAssignment('next')` — **Đề bài:** năng lực B, C — **Story:** US8–US11.

### 3 · Xác nhận trước hành động rủi ro
| Duyệt câu hỏi (giảng viên) | Nộp bài (sinh viên) |
|---|---|
| ![Xác nhận duyệt](img/03-confirm-approve.png) | ![Xác nhận nộp](img/03-confirm-submit.png) |

- **Duyệt:** thấy nội dung câu, đáp án đúng, PLO × trọng số và hệ quả ("sinh viên sẽ nhận các câu này", "câu đã duyệt không sửa được trọng số") trước khi bấm.
- **Nộp bài:** thấy còn bao nhiêu câu chưa trả lời và là câu nào.
- Giao diện chỉ hỏi lại; **server vẫn kiểm quyền** — vai khác gọi duyệt nhận 403 (màn hình 5). PRD §5.

### 4 · Đang xử lý
![Đang sinh test bank](img/04-upload-loading.png)

- Bốn bước tiến trình, "thường mất 5–20 giây", "chưa có gì được gửi tới sinh viên".
- Sau khi nộp bài cũng có trạng thái này: "Đang tính mức đạt theo từng PLO…".

### 5 · Lỗi / không trả lời được
| Sinh test bank thất bại | Không có quyền (403) |
|---|---|
| ![Lỗi sinh test bank](img/05-upload-error.png) | ![403](img/05-forbidden.png) |

- **Lỗi sinh test bank:** nói rõ nguyên nhân, không lưu câu hỏng, giữ nguyên hai file đã chọn, có *Thử lại*.
- **Không có nguồn:** thẻ vàng "Chưa có bài đọc để gợi ý cho câu 1.8… không gợi ý gì thay vì đoán" ở màn hình 2.
- **403:** nói vai nào được làm việc đó; nút *Thử gọi API duyệt bằng vai sinh viên* hiện đúng dòng `POST /questions/2.11/approve → 403` cho Acceptance demo.

### 6 · Trạng thái rỗng
| Sinh viên: chưa đủ câu được duyệt | Giảng viên: chưa có môn |
|---|---|
| ![Danh sách assignment](img/06-assignment-list.png) | ![Test bank rỗng](img/06-test-bank-empty.png) |

- **Sinh viên:** Session 3 hiện "Chờ giảng viên duyệt" cùng câu giải thích; đây là **hành vi đúng** (de-bai.md "Vòng lặp theo từng sinh viên"), nên câu chữ nói điều gì xảy ra tiếp chứ không xin lỗi.
- **Giảng viên:** "Chưa có môn học nào" kèm nút *Nộp môn học*.

### Các trang còn lại
| Đăng nhập | Làm assignment |
|---|---|
| ![Đăng nhập](img/00-login.png) | ![Làm assignment](img/08-assignment-run.png) |

| Nộp môn học | Kết quả lớp (P1) |
|---|---|
| ![Nộp môn học](img/10-upload.png) | ![Kết quả lớp](img/09-class-results.png) |

### Ở 360 px
![Ba trang ở 360 px](img/07-mobile-360.png)

Thanh bên chuyển thành thanh điều hướng dưới đáy; thẻ xếp một cột; không cuộn ngang (de-bai.md "dùng được trên màn hình 360 px").

## UI flow

```mermaid
flowchart LR
  L[Đăng nhập] -->|sai mật khẩu| LE[Lỗi: giữ tên đăng nhập] --> L
  L --> R{Vai do server cấp}

  R -->|Giảng viên| HC{Đã có môn?}
  HC -->|Chưa| E1[Rỗng: chưa có môn] --> UP[Nộp môn học]
  HC -->|Có| TB[Test bank]
  TB -->|Nộp nội dung mới| UP
  UP -->|Gửi| P1[Đang sinh test bank]
  P1 -->|OK| DN[Xong: N câu PENDING] --> TB
  P1 -->|LLM lỗi| ER1[Lỗi + Thử lại] --> UP
  TB -->|Sửa trọng số câu PENDING| TB
  TB -->|Duyệt 1 hoặc nhiều câu| CF1[Xác nhận: câu · đáp án · PLO · trọng số]
  CF1 -->|Huỷ| TB
  CF1 -->|Duyệt| AP[Câu thành APPROVED] --> TB
  TB --> CR[Kết quả lớp · P1]

  R -->|Sinh viên| SL[Danh sách assignment]
  SL -->|Session chưa đủ câu đã duyệt| E2[Chờ giảng viên duyệt]
  SL -->|Session sẵn sàng| AS[Làm assignment 10 câu]
  SL -->|Session đã nộp| MY
  AS -->|Nộp bài| CF2[Xác nhận nộp: số câu còn trống]
  CF2 -->|Làm tiếp| AS
  CF2 -->|Nộp| P2[Đang tính mức đạt]
  P2 -->|OK| MY[Kết quả PLO của tôi]
  P2 -->|Mất kết nối| ER2[Lỗi: giữ câu trả lời + Nộp lại] --> AS
  MY -->|PLO thiếu, có đoạn khớp| RD[Gợi ý đọc + nguồn]
  MY -->|PLO thiếu, không có đoạn khớp| NS[Không gợi ý, hỏi giảng viên]
  RD -->|Đã đọc xong| AS2[Assignment bù cho PLO thiếu]
  AS2 -->|Nộp| MY

  AP -.->|mở khoá session cho sinh viên| SL
  SL -.->|mở trang hoặc gọi API của giảng viên| F[403 Không có quyền]
  TB -.->|mở trang của sinh viên| F
```

Đường nét đứt `AP → SL` là chỗ hai vai nối với nhau: sinh viên chỉ có bài để làm sau khi giảng viên duyệt. Mọi màn hình 1–6 đều nằm trong sơ đồ, và cả hai vai đi được từ Đăng nhập.
