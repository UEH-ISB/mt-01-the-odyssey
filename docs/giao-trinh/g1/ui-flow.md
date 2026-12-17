# MT-01 — Wireframe & UI flow

Nguồn: [`docs/de-bai.md`](../../de-bai.md) · [PRD](prd.md) §3–§6 · yêu cầu màn hình: [`gate-1-chot-de-tai.md`](../docs_sp/gate-1-chot-de-tai.md) "3 · Wireframe / UI Flow".

Các ảnh dưới đây chụp từ **bản nháp React đang chạy** trong [`web/`](web/) (cách chạy: [README](README.md)), không phải ảnh vẽ. Dữ liệu là giả lập. Nhãn vàng *chưa chốt* đánh dấu giá trị còn để ngỏ (PRD §9). Mỗi trang xem được từng trạng thái qua `?state=` (bảng "Bản nháp" ở góc phải dưới).

Giai đoạn này đo theo **ULO** (chuẩn đầu ra học phần), bỏ qua PLO (PRD §1). Năm ULO lấy nguyên văn từ syllabus mẫu `data/de-cuong/BUS2051-phan-tich-du-lieu.md`. Kho đề mẫu chỉ có 32 câu cho 3 chương; kho thật dự kiến 100–150 câu mỗi chương (PRD §3 US1). Bản nháp coi mỗi chương là một session (PRD §9 dòng 17 chưa chốt).

| Route | Trang | Vai | Trạng thái xem được | Story |
|---|---|---|---|---|
| `/login` | Đăng nhập | mọi người | ok · loading · error | — |
| `/lecturer/upload` | Nộp môn học | giảng viên | ok · loading · done · error | US1 |
| `/lecturer/test-bank` | **Test bank** ★ | giảng viên | ok · loading · empty · error · confirm | US2–US5 |
| `/lecturer/results` | **Kết quả lớp · tiến độ** | giảng viên | ok · loading · empty | US13, US16, US17 |
| `/lecturer/results/:id` | Tiến độ một sinh viên | giảng viên | ok · loading · 403 (lớp khác) | US18 |
| `/student/assignment` | Danh sách assignment | sinh viên | ok · loading · empty | US6 |
| `/student/assignment/:key` | Làm assignment | sinh viên | ok · loading · empty · error · confirm · warn · timeout | US6, US7, US19 |
| `/student/results` | **Kết quả ULO của tôi** ★ | sinh viên | ok · loading · empty · auto | US8–US11, US15 |
| `/403` | Không có quyền | mọi người | — | US12 |

## Màn hình

### 1 · Test bank — giảng viên, màn hình chính
![Test bank](img/01-test-bank.png)

- **Thấy:** 4 con số của kho đề; **độ phủ ULO** của các câu đã duyệt (ULO4 đang 0 câu vì câu biểu đồ của Chương 3 chưa duyệt); từng câu với trạng thái, mục nội dung đã sinh ra nó, đáp án, ULO × trọng số AI gợi ý và tổng trọng số.
- **Làm:** lọc theo chương, trạng thái (mở sẵn *Chờ duyệt*), **ULO** và **mục nội dung**, vì kho mỗi chương có cả trăm câu; sửa trọng số câu `PENDING`; duyệt từng câu hoặc chọn nhiều câu rồi duyệt một lần.
- **API:** `getQuestions` · `updateWeight` · `approveQuestions` — **Đề bài:** năng lực A — **Story:** US2–US5.

### 2 · Kết quả ULO của tôi — sinh viên, màn hình chính
![Kết quả ULO của tôi](img/02-my-ulo.png)

- **Thấy:** "2/4 ULO đã đạt"; mỗi ULO có phần trăm, thanh và nhãn chữ *Đạt* / *Đang thiếu*; "Vì sao 26%?" mở bảng câu × đúng/sai × trọng số kèm phép tính; bảng **Tiến độ qua các lần nộp**; **Đọc gì để bù** trích đúng mục trong nội dung môn và nêu câu nào dẫn tới gợi ý đó.
- **Làm:** mở truy vết; tick đã đọc xong; mở assignment mới cho ULO còn thiếu.
- **API:** `getMyResults` · `getRecommendations` · `getAssignment('next')` — **Đề bài:** năng lực B, C — **Story:** US8–US11, US15.

### 3 · Theo dõi tiến độ — sinh viên và giảng viên
| Sinh viên: sau một assignment bù | Giảng viên: một sinh viên trong lớp |
|---|---|
| ![Tiến độ của tôi](img/11-my-progress.png) | ![Tiến độ một sinh viên](img/12-student-progress.png) |

![Kết quả lớp](img/09-class-results.png)

- **Spider chart theo ULO:** mỗi trục là một ULO, tâm 0%, vòng ngoài 100%. Vẽ hai lớp: lần đầu (xám, nét đứt) và lần mới nhất (màu brand, tô nền); hình càng phình ra ngoài, càng gần đạt hết. ULO chưa có câu đo (ULO4) có trục mờ và nhãn "0 câu", không bị vẽ như 0%. Rê chuột lên một đỉnh để xem số; bảng bên cạnh giữ đủ mọi lần nộp cho người không đọc được hình.
- **Sinh viên (US15):** mỗi ULO một chuỗi mức đạt theo lần nộp (*Session 1* → *Bù 1*) và cột *Thay đổi*. Ví dụ ULO3 26% → 71%.
- **Lớp (US16):** trung bình lớp từng ULO sau mỗi session và số sinh viên đang thiếu. ULO4 hiện "0 câu", không hiện 0%.
- **Sinh viên đang thiếu (US17):** lọc theo ULO; mỗi dòng có số assignment bù đã làm và đã tick đọc chưa; *Tiến độ* mở màn hình của sinh viên đó.
- **Một sinh viên (US18):** đúng những gì sinh viên đó thấy, kể cả *Vì sao?*.
- Mỗi điểm là mức đạt **cộng dồn** (công thức PRD §7); cộng dồn hay tính riêng từng lần: *chưa chốt* (PRD §9 dòng 15).
- **API:** `getMyResults` · `getClassResults` · `getStudentResults` — `api-contract.md` **chưa có** endpoint cho tiến độ.

### 4 · Làm bài có giới hạn thời gian
| Đang làm | Còn dưới 2 phút |
|---|---|
| ![Làm assignment](img/08-assignment-run.png) | ![Sắp hết giờ](img/08-assignment-warn.png) |

![Đã nộp tự động](img/13-auto-submit.png)

- **Thấy:** đồng hồ đếm ngược luôn ở góc trên; dòng "10 câu rút từ kho N câu đã duyệt · 15 phút". Số phút và cách rút câu *chưa chốt* (PRD §9 dòng 16, 17).
- **Còn ≤ 2 phút:** đồng hồ đổi màu và có thông báo "Hết giờ, bài sẽ được nộp với các câu bạn đã trả lời."
- **Hết giờ:** bài tự nộp, **không** qua hộp xác nhận; trang kết quả báo "Đã hết giờ. Bài của bạn đã được nộp tự động với 8/10 câu…".
- Hạn nộp do server ghi lúc mở bài; tải lại trang không chạy lại đồng hồ; nộp quá hạn thì server trả 409. **Story:** US19.

### 5 · Xác nhận trước hành động rủi ro
| Duyệt câu hỏi (giảng viên) | Nộp bài (sinh viên) |
|---|---|
| ![Xác nhận duyệt](img/03-confirm-approve.png) | ![Xác nhận nộp](img/03-confirm-submit.png) |

- **Duyệt:** thấy nội dung câu, đáp án đúng, ULO × trọng số và hệ quả ("sinh viên sẽ nhận các câu này", "câu đã duyệt không sửa được trọng số") trước khi bấm.
- **Nộp bài:** thấy còn bao nhiêu câu chưa trả lời, là câu nào, và thời gian còn lại.
- Giao diện chỉ hỏi lại; **server vẫn kiểm quyền**: vai khác gọi duyệt nhận 403 (màn hình 7). PRD §5.

### 6 · Đang xử lý
![Đang sinh test bank](img/04-upload-loading.png)

- Bốn bước tiến trình, "Kho 100–150 câu có thể mất vài phút" (chưa đo), "chưa có gì được gửi tới sinh viên".
- Sau khi nộp bài cũng có trạng thái này: "Đang tính mức đạt theo từng ULO…".

### 7 · Lỗi / không trả lời được
| Sinh test bank thất bại | Không có quyền (403) |
|---|---|
| ![Lỗi sinh test bank](img/05-upload-error.png) | ![403](img/05-forbidden.png) |

![Sinh viên lớp khác](img/12-student-forbidden.png)

- **Lỗi sinh test bank:** nói rõ nguyên nhân, không lưu câu hỏng, giữ nguyên hai file đã chọn, có *Thử lại*.
- **Không có nguồn:** thẻ vàng "Chưa có bài đọc để gợi ý cho câu 1.8… không gợi ý gì thay vì đoán" ở màn hình 2.
- **403:** nói vai nào được làm việc đó; nút *Thử gọi API duyệt bằng vai sinh viên* hiện đúng dòng `POST /questions/2.11/approve → 403` cho Acceptance demo. Giảng viên mở sinh viên lớp khác cũng nhận 403, "Không có dữ liệu nào bị thay đổi."

### 8 · Trạng thái rỗng
| Sinh viên: chưa đủ câu được duyệt | Giảng viên: chưa có môn |
|---|---|
| ![Danh sách assignment](img/06-assignment-list.png) | ![Test bank rỗng](img/06-test-bank-empty.png) |

- **Sinh viên:** Session 3 hiện "Chờ giảng viên duyệt" cùng câu giải thích; đây là **hành vi đúng** (de-bai.md "Vòng lặp theo từng sinh viên"), nên câu chữ nói điều gì xảy ra tiếp chứ không xin lỗi. Session sẵn sàng hiện *Bắt đầu · 10 câu · 15 phút*.
- **Giảng viên:** "Chưa có môn học nào" kèm nút *Nộp môn học*.

### Các trang còn lại
| Đăng nhập | Nộp môn học |
|---|---|
| ![Đăng nhập](img/00-login.png) | ![Nộp môn học](img/10-upload.png) |

### Ở 360 px
![Ba trang ở 360 px](img/07-mobile-360.png)

Thanh bên chuyển thành thanh điều hướng dưới đáy; thẻ xếp một cột; trang không cuộn ngang (de-bai.md "dùng được trên màn hình 360 px"). Bảng tiến độ, bảng lớp và hàng nút chọn chương cuộn ngang **bên trong** khung của chúng.

## UI flow

```mermaid
flowchart LR
  L[Đăng nhập] -->|sai mật khẩu| LE[Lỗi: giữ tên đăng nhập] --> L
  L --> R{Vai do server cấp}

  R -->|Giảng viên| HC{Đã có môn?}
  HC -->|Chưa| E1[Rỗng: chưa có môn] --> UP[Nộp môn học]
  HC -->|Có| TB[Test bank: kho đề theo chương]
  TB -->|Nộp nội dung mới| UP
  UP -->|Gửi| P1[Đang sinh kho đề]
  P1 -->|OK| DN[Xong: N câu PENDING] --> TB
  P1 -->|LLM lỗi| ER1[Lỗi + Thử lại] --> UP
  TB -->|Lọc chương · trạng thái · ULO · mục| TB
  TB -->|Sửa trọng số câu PENDING| TB
  TB -->|Duyệt 1 hoặc nhiều câu| CF1[Xác nhận: câu · đáp án · ULO · trọng số]
  CF1 -->|Huỷ| TB
  CF1 -->|Duyệt| AP[Câu thành APPROVED] --> TB
  TB --> CR[Kết quả lớp: tiến độ ULO theo session]
  CR -->|Lọc theo ULO| CM[Sinh viên đang thiếu]
  CM -->|Tiến độ| SD[Tiến độ một sinh viên]
  CM -.->|sinh viên lớp khác| F

  R -->|Sinh viên| SL[Danh sách assignment]
  SL -->|Kho chương chưa đủ câu đã duyệt| E2[Chờ giảng viên duyệt]
  SL -->|Session sẵn sàng| AS[Làm assignment: 10 câu rút từ kho, đồng hồ]
  SL -->|Session đã nộp| MY
  AS -->|Nộp bài| CF2[Xác nhận nộp: câu còn trống, thời gian còn lại]
  AS -->|Hết giờ| P2
  CF2 -->|Làm tiếp| AS
  CF2 -->|Nộp| P2[Đang tính mức đạt]
  P2 -->|OK| MY[Kết quả ULO của tôi + tiến độ]
  P2 -->|Mất kết nối| ER2[Lỗi: giữ câu trả lời + Nộp lại] --> AS
  MY -->|ULO thiếu, có đoạn khớp| RD[Gợi ý đọc + nguồn]
  MY -->|ULO thiếu, không có đoạn khớp| NS[Không gợi ý, hỏi giảng viên]
  RD -->|Đã đọc xong| AS2[Assignment bù cho ULO thiếu]
  AS2 -->|Nộp hoặc hết giờ| MY

  AP -.->|mở khoá session cho sinh viên| SL
  MY -.->|bài nộp mới cập nhật| CR
  SL -.->|mở trang hoặc gọi API của giảng viên| F[403 Không có quyền]
  TB -.->|mở trang của sinh viên| F
```

Hai đường nét đứt nối hai vai: `AP → SL` (sinh viên chỉ có bài để làm sau khi giảng viên duyệt) và `MY → CR` (bài sinh viên nộp hiện lên tiến độ của lớp). Mọi màn hình 1–8 đều nằm trong sơ đồ, và cả hai vai đi được từ Đăng nhập.

## Bản nháp chưa làm

- Spider chart chỉ vẽ lần đầu và lần mới nhất; có từ 3 lần nộp trở lên thì các lần giữa chỉ có trong bảng.
- Phân trang hoặc tìm kiếm trong kho đề: bộ lọc đủ cho 32 câu mẫu; kho 100–150 câu mỗi chương sẽ cần thêm.
- Bấm một điểm trên bảng tiến độ để mở *Vì sao?* của riêng lần nộp đó (PRD §4 bước 10).
- Lưu dần câu trả lời lên server trong lúc làm bài (PRD §9 dòng 16).
- Lớp giả lập chỉ có 6 sinh viên; số assignment bù của họ là nhãn có sẵn, chưa tính vào mức đạt.
