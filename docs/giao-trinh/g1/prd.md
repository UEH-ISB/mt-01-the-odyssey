# PRD — ULO Loop *(tên tạm)*

> Nguồn: [`docs/de-bai.md`](../../de-bai.md) · [brief](brief.md) · [wireframe và UI flow](ui-flow.md) · bản nháp chạy được: [`web/`](web/). PRD là tài liệu sống: đổi hướng thì sửa PRD **trong cùng PR với code**. Dòng không có trong đề bài được ghi *(giả định)* và nhắc lại ở §9.

## 1. Bối cảnh & Mục tiêu

Hướng nghiên cứu gốc là "hệ thống AI agent chuẩn hóa nâng cao chất lượng đào tạo đại học", case Trường Tài năng – UEH. MT-01 hạ nó xuống một vòng lặp đo được: **learning outcome đo theo từng ULO** từ bài trắc nghiệm, thay cho một tổng điểm.

**Phạm vi giai đoạn này: chỉ ULO, bỏ qua PLO** *(chốt 2026-12-17)*. ULO (unit learning outcome) là chuẩn đầu ra của **một môn**, lấy từ syllabus; PLO (program learning outcome) là chuẩn đầu ra của **cả chương trình**, nhiều môn cùng góp vào. Đề bài viết theo PLO; đội đo ULO trước vì câu hỏi và nội dung môn đều nằm trong một môn. Nối ULO lên PLO qua ma trận ULO–PLO trong syllabus là việc của giai đoạn sau.

```
Syllabus + nội dung môn → AI sinh kho đề (100–150 câu mỗi chương), gắn ULO, gợi ý trọng số → GIẢNG VIÊN DUYỆT
        → assignment 10 câu rút từ kho câu đã duyệt, mỗi session → mức đạt theo từng ULO
        → ULO còn thiếu → đoạn cần đọc (có nguồn) → assignment bù → mức đạt mới
```

| Mục tiêu | Thấy được ở đâu |
|---|---|
| G1. Mọi câu hỏi qua tay giảng viên trước khi tới sinh viên | Không câu `PENDING` nào xuất hiện trong assignment; API duyệt từ vai khác trả 403 |
| G2. Sinh viên biết mức đạt từng ULO và vì sao | Mỗi con số mở ra được bảng câu hỏi × trọng số đã tạo ra nó |
| G3. Sinh viên được chỉ đúng chỗ cần đọc | Mỗi gợi ý kèm vị trí trong nội dung môn; không có đoạn khớp thì nói rõ, không đoán |
| G4. Giảng viên thấy lỗ hổng của chính bộ đề | Bảng độ phủ: ULO nào chưa có câu đã duyệt |
| G5. Cả hai vai thấy ULO có tiến lên qua các session không | Mức đạt từng ULO theo thời gian, cho từng sinh viên và cả lớp |

## 2. User personas

| Vai trò | Mô tả | Mục tiêu chính | Quyền hạn |
|---|---|---|---|
| **Giảng viên** | Phụ trách một hoặc vài môn; có syllabus và bài giảng; ít thời gian soạn đề | Có test bank gắn ULO đáng tin; biết lớp yếu ULO nào | Nộp syllabus và nội dung; sửa trọng số, duyệt câu hỏi **của môn mình**; xem kết quả **lớp mình** |
| **Sinh viên** | Học môn, làm assignment sau mỗi session; muốn biết nên ôn gì | Biết mình thiếu ULO nào và bù bằng cách nào | Làm assignment; xem kết quả ULO và gợi ý đọc **của mình** |

**Ma trận quyền** — kiểm ở handler phía server; ẩn nút trên giao diện không phải kiểm quyền.

| Hành động | Giảng viên của môn | Giảng viên khác | Sinh viên |
|---|:-:|:-:|:-:|
| Nộp syllabus, nội dung | ✓ | 403 | 403 |
| Xem test bank (kể cả `PENDING`, đáp án) | ✓ | 403 | 403 |
| Sửa trọng số, duyệt câu hỏi | ✓ | 403 | 403 |
| Xem kết quả lớp | ✓ | 403 | 403 |
| Làm assignment, xem kết quả của mình | 403 | 403 | ✓ (chỉ của mình) |
| Xem kết quả của sinh viên khác | chỉ lớp mình | 403 | 403 |

## 3. User stories

Tiêu chí chấp nhận viết để **test được**. P0 = cần cho "Acceptance demo" của đề bài.

| # | Story | Tiêu chí chấp nhận | Ưu tiên | Trang |
|---|---|---|---|---|
| US1 | Là giảng viên, tôi muốn tải syllabus và nội dung môn lên, để hệ thống sinh test bank | Gửi 2 file → thấy tiến trình → thấy "N câu đang `PENDING`" (kho đề cỡ 100–150 câu mỗi chương); lỗi thì file đã chọn vẫn còn và có **Thử lại** | P0 | Nộp môn học |
| US2 | Là giảng viên, tôi muốn thấy mỗi câu kèm ULO, trọng số gợi ý và nguồn, để biết câu đó đo gì | Mỗi câu hiện: nội dung, đáp án đúng, ULO × trọng số, mục nội dung đã sinh ra nó | P0 | Test bank |
| US3 | Là giảng viên, tôi muốn sửa trọng số ULO của câu đang `PENDING` | Sửa được khi `PENDING`; câu `APPROVED` → server trả 409 | P0 | Test bank |
| US4 | Là giảng viên, tôi muốn duyệt một hoặc nhiều câu, để chỉ câu đã duyệt mới vào assignment | Luôn qua hộp xác nhận; sau khi duyệt câu chuyển `APPROVED`; vai khác gọi API → 403 | P0 | Test bank |
| US5 | Là giảng viên, tôi muốn biết ULO nào chưa có câu đã duyệt | Bảng độ phủ đếm câu đã duyệt theo từng ULO; ULO bằng 0 được đánh dấu | P0 | Test bank |
| US6 | Là sinh viên, tôi muốn làm assignment 10 câu của session | 10 câu **rút từ kho** câu `APPROVED` của chương ứng với session, không đưa cả kho; phản hồi không chứa đáp án; session chưa đủ câu đã duyệt thì thấy trạng thái chờ | P0 | Assignment |
| US7 | Là sinh viên, tôi muốn xác nhận trước khi nộp | Hộp xác nhận nêu số câu và các câu chưa trả lời | P0 | Assignment |
| US8 | Là sinh viên, tôi muốn thấy mức đạt từng ULO và ULO còn thiếu | Mỗi ULO: phần trăm, thanh, nhãn chữ "Đạt" / "Đang thiếu" (không chỉ dựa vào màu) | P0 | Kết quả ULO |
| US9 | Là sinh viên, tôi muốn biết con số đó đến từ đâu | "Vì sao?" mở bảng: câu, đúng/sai, trọng số, phép tính | P0 | Kết quả ULO |
| US10 | Là sinh viên, tôi muốn được chỉ đúng đoạn cần đọc cho ULO còn thiếu | Mỗi gợi ý có vị trí trong nội dung môn và các câu đã làm sai dẫn tới nó; không có đoạn khớp → thông báo, không gợi ý | P0 | Kết quả ULO |
| US11 | Là sinh viên, tôi muốn làm assignment mới tập trung vào ULO còn thiếu | Chỉ câu `APPROVED` có ULO đang thiếu; nộp xong thấy mức đạt mới và chênh lệch so với lần trước | P0 | Kết quả ULO → Assignment |
| US12 | Là người dùng, khi mở trang ngoài quyền tôi muốn biết lý do | Trang 403 nói vai nào được làm việc đó; không có gì bị thay đổi | P0 | 403 |
| US13 | Là giảng viên, tôi muốn xem mức đạt ULO của lớp mình | Trung bình lớp theo ULO và bảng từng sinh viên; chỉ lớp mình | P1 | Kết quả lớp |
| US14 | Là giảng viên, tôi muốn từ chối hoặc sửa nội dung một câu AI sinh | — | P2 | Test bank |
| US15 | Là sinh viên, tôi muốn xem tiến độ từng ULO qua các lần nộp, để biết mình có tiến lên không | Mỗi ULO có một chuỗi mức đạt theo lần nộp (assignment chính và bù), ghi rõ lần nộp nào, session nào; ULO chưa có câu đo hiện "0 câu" | P1 | Kết quả ULO |
| US16 | Là giảng viên, tôi muốn xem tiến độ ULO của cả lớp qua các session, để biết ULO nào cả lớp chưa tiến | Mỗi ULO: trung bình lớp sau từng session và số sinh viên đang thiếu; chỉ lớp mình, lớp khác → 403 | P1 | Kết quả lớp |
| US17 | Là giảng viên, tôi muốn biết sinh viên nào đang thiếu ULO nào, để nhắc đúng người | Lọc theo ULO → danh sách sinh viên đang thiếu, kèm số assignment bù đã làm và đã tick đọc gợi ý chưa | P1 | Kết quả lớp |
| US18 | Là giảng viên, tôi muốn mở tiến độ của một sinh viên trong lớp | Thấy đúng những gì sinh viên đó thấy ở US8, US9, US15 (kể cả "Vì sao?"); sinh viên lớp khác → 403 | P1 | Kết quả lớp → chi tiết sinh viên |
| US19 | Là sinh viên, tôi muốn biết mình còn bao nhiêu thời gian làm bài; hết giờ thì bài tự nộp với các câu đã trả lời | Đồng hồ đếm ngược luôn hiện trên trang Assignment; giờ bắt đầu và hạn nộp do **server** ghi, bài nộp sau hạn bị từ chối; hết giờ → tự nộp, không qua hộp xác nhận US7, rồi báo rõ là đã nộp tự động; tải lại trang không làm lại từ đầu | P1 | Assignment |

## 4. Luồng chính (happy path)

Bước 1–9 và 13 theo "Acceptance demo" của đề bài. Bước 10–12 là phần theo dõi tiến độ (US15–US18, P1), nằm ngoài demo. Mỗi bước là một màn hình trong [`ui-flow.md`](ui-flow.md); màn hình tiến độ chưa có ở đó. Các con số dưới đây chỉ để minh hoạ.

1. Giảng viên đăng nhập → **Nộp môn học**: chọn syllabus và nội dung → *Gửi và sinh test bank*.
2. Màn hình **đang xử lý** hiện 4 bước → xong: "Đã sinh 128 câu cho Chương 1… đang `PENDING`" → *Mở test bank để duyệt*.
3. **Test bank** mở sẵn tab *Chờ duyệt*: xem câu, nguồn, ULO × trọng số → lọc theo ULO hoặc theo mục nội dung → sửa một trọng số.
4. Chọn một hoặc nhiều câu → *Duyệt* → **hộp xác nhận** (số câu, từng câu, đáp án, ULO, trọng số, hệ quả) → *Duyệt* → câu thành `APPROVED`, bảng độ phủ ULO cập nhật.
5. Đăng xuất, đăng nhập vai sinh viên → **Assignment**: session vừa duyệt chuyển từ "Chờ giảng viên duyệt" sang *Bắt đầu · 10 câu* (rút từ kho câu đã duyệt).
6. Làm 10 câu → *Nộp bài* → **xác nhận nộp** → "Đang tính mức đạt theo từng ULO…".
7. **Kết quả ULO của tôi**: 2/4 ULO đã đạt, còn thiếu ULO2 và ULO3; mở *Vì sao 26%?* thấy từng câu và trọng số.
8. **Đọc gì để bù**: hai mục của bài giảng tuần 1 cho ULO3; ULO2 báo "chưa có bài đọc để gợi ý" cho câu 1.8.
9. Tick *đã đọc xong* → *Làm assignment mới* → 10 câu đã duyệt nhắm vào ULO2, ULO3 → nộp → mức đạt mới kèm chênh lệch so với lần trước.
10. **Tiến độ của tôi** (sinh viên): mỗi ULO một chuỗi mức đạt theo lần nộp, ví dụ ULO3 26% (Session 1) → 71% (Bù 1); bấm một điểm thấy lần nộp đó và *Vì sao?*.
11. Đăng nhập lại vai giảng viên → **Kết quả lớp · Tiến độ**: trung bình lớp từng ULO sau mỗi session và số sinh viên đang thiếu, ví dụ ULO2 trung bình lớp 51% sau Session 2, 4/6 sinh viên còn thiếu.
12. Lọc theo ULO3 → danh sách sinh viên đang thiếu, kèm số assignment bù đã làm và đã tick đọc chưa → mở một sinh viên → thấy đúng màn hình tiến độ sinh viên đó thấy ở bước 10. Mở sinh viên lớp khác → 403.
13. Mở trang 403 bằng vai sinh viên → *Thử gọi API duyệt* → `POST /questions/2.11/approve → 403`.

## 5. Human-in-the-loop

Agent **không bao giờ tự duyệt**: mọi câu AI sinh ra bắt đầu ở `PENDING`. *(de-bai.md năng lực A)*

```mermaid
stateDiagram-v2
    [*] --> PENDING: AI sinh câu + gợi ý ULO, trọng số
    PENDING --> PENDING: giảng viên sửa trọng số
    PENDING --> APPROVED: giảng viên của môn xác nhận duyệt
    APPROVED --> [*]: được đưa vào assignment
    note right of APPROVED: Khoá trọng số. Vai khác gọi duyệt → 403
```

| Hành động rủi ro | Vì sao rủi ro | Xác nhận ở đâu | Thấy gì trước khi bấm | Phía server |
|---|---|---|---|---|
| **Duyệt câu hỏi** | Câu sai hoặc trọng số sai sẽ tới sinh viên và làm sai mức đạt ULO | Hộp thoại trên Test bank | Nội dung câu, đáp án đúng, ULO × trọng số, số câu, "sinh viên sẽ nhận các câu này", "câu đã duyệt không sửa được trọng số" | Chỉ giảng viên của môn; vai khác → **403**. `APPROVED` chỉ đạt được qua endpoint này |
| **Sửa trọng số** | Đổi cách tính mức đạt | Ngay trên thẻ câu hỏi, chỉ khi `PENDING` | Trọng số từng ULO và tổng | Chỉ giảng viên của môn; câu `APPROVED` → **409** *(giả định)* |
| **Nộp assignment** | Bài đã nộp không sửa được *(giả định)* | Hộp thoại trên Assignment; hết giờ thì tự nộp, không hỏi (US19) | Số câu chưa trả lời và là câu nào; thời gian còn lại | Chỉ chính sinh viên đó; chỉ nhận câu `APPROVED` |
| **Nộp môn học** | Tốn lượt gọi LLM; sinh thêm câu vào test bank | Nút gửi trên trang Nộp môn học | Tên 2 file, ghi chú "câu sinh ra ở `PENDING`" | Chỉ giảng viên của môn; câu mới không ghi đè câu cũ *(giả định)* |

## 6. Xử lý lỗi & giới hạn

Câu chữ dưới đây là câu người dùng đọc trên màn hình.

| Tình huống | Người dùng thấy |
|---|---|
| Đang sinh test bank | "Đang sinh test bank… Kho 100–150 câu có thể mất vài phút. Bạn có thể ở lại trang này; chưa có gì được gửi tới sinh viên." + 4 bước tiến trình |
| Sinh test bank thất bại, LLM trả sai định dạng | "Không sinh được test bank. Mô hình trả về 3 câu sai định dạng (thiếu đáp án đúng) nên hệ thống không lưu câu nào. Hai file bạn chọn vẫn còn bên dưới." + *Thử lại* |
| Chưa có môn (giảng viên) | "Chưa có môn học nào. Tải syllabus và nội dung môn lên…" + *Nộp môn học* |
| Chưa đủ câu đã duyệt (sinh viên) | "Giảng viên chưa duyệt đủ câu hỏi cho session này. Khi duyệt xong, assignment sẽ hiện ở đây. Bạn chưa cần làm gì." — **hành vi đúng**, không phải lỗi *(de-bai.md "Vòng lặp theo từng sinh viên")* |
| Chưa nộp bài nào | "Bạn chưa nộp assignment nào. Kết quả ULO xuất hiện sau khi bạn nộp assignment đầu tiên." |
| Đang chấm | "Đang tính mức đạt theo từng ULO… Hệ thống đang chấm bài và tìm phần cần đọc cho ULO còn thiếu." |
| Không có đoạn đọc khớp | "Chưa có bài đọc để gợi ý cho câu 1.8. Nội dung môn chưa có đoạn nào khớp với câu này, nên hệ thống không gợi ý gì thay vì đoán. Hãy hỏi giảng viên phần này." |
| Lưu trọng số thất bại | "Không lưu được trọng số của câu 2.11. Mất kết nối tới server. Giá trị bạn nhập vẫn còn trên trang." + *Lưu lại* |
| Nộp bài thất bại | "Chưa nộp được bài. Mất kết nối tới server. Câu trả lời của bạn vẫn còn trên trang." + *Nộp lại* |
| Còn ít thời gian | "Còn 2 phút. Hết giờ, bài sẽ được nộp với các câu bạn đã trả lời." |
| Hết giờ, bài tự nộp | "Đã hết giờ. Bài của bạn đã được nộp tự động với 8/10 câu đã trả lời; 2 câu bỏ trống tính như sai." |
| Sai mật khẩu | "Sai tên đăng nhập hoặc mật khẩu. Tên đăng nhập vẫn được giữ, bạn chỉ cần nhập lại mật khẩu." |
| Ngoài quyền | Trang 403 nói rõ vai nào được làm việc đó và "Không có dữ liệu nào bị thay đổi." |

**Hệ thống KHÔNG làm được, và nói thẳng với người dùng:** chấm tự luận · trả lời ngoài nội dung môn đã tải lên · tự duyệt câu hỏi · bảo đảm trọng số AI gợi ý là đúng (chỉ có hiệu lực sau khi giảng viên duyệt) · đo ULO chưa có câu nào đo (hiện "0 câu", không hiện 0%).

## 7. Dữ liệu

| Dữ liệu | Nguồn | Định dạng |
|---|---|---|
| ULO | mục chuẩn đầu ra trong syllabus mẫu `data/de-cuong/BUS2051-phan-tich-du-lieu.md` (5 ULO, file ghi là `CLO1`–`CLO5`) | Markdown |
| Syllabus | `data/de-cuong/BUS2051-phan-tich-du-lieu.md` (mẫu) | Markdown |
| PLO | `data/plo.md` — **chưa dùng** ở giai đoạn này | Markdown |
| Nội dung môn | tự soạn giả lập, 9 mục cho 3 session | Markdown / PDF |
| Bài nộp | **mô phỏng**, tên giả | JSON |

Chỉ dùng dữ liệu công khai, mô phỏng hoặc đã ẩn danh. Không dùng dữ liệu sinh viên thật.

**Thực thể:** `Course` · `Session` · `Section` (mục nội dung: vị trí, trích đoạn) · `Question` (4 lựa chọn, đáp án, `status`, `source` → Section) · `QuestionULO` (câu × ULO × trọng số) · `Assignment` (một sinh viên × 10 câu đã rút từ kho) · `Submission` (sinh viên × câu → lựa chọn) · `ULOResult` (tính ra, không lưu tay).

**Cách tính mức đạt** — phải truy ngược được *(de-bai.md năng lực B)*:

> mức đạt(ULO) = Σ trọng số các câu **đúng** có ULO đó ÷ Σ trọng số **mọi câu đã nộp** có ULO đó (mỗi câu lấy lần trả lời mới nhất)

Ví dụ với dữ liệu mẫu (`web/src/lib/mock.ts`), ULO3 của sinh viên Nguyễn An sau Session 1:

| Câu | Trọng số ULO3 | Kết quả |
|---|---|---|
| 1.3 | 0,4 | đúng |
| 1.4 | 1,0 | sai |
| 1.5 | 1,0 | sai |
| 1.9 | 0,6 | sai |
| 1.10 | 0,5 | đúng |

→ (0,4 + 0,5) ÷ (0,4 + 1,0 + 1,0 + 0,6 + 0,5) = 0,9 ÷ 3,5 = **26%**.

**Hợp đồng trích nguồn:** mỗi câu hỏi giữ `source` là mục nội dung đã sinh ra nó. Gợi ý đọc cho một ULO = các mục `source` của những câu sinh viên **làm sai** có ULO đó. Câu không có `source` thì không sinh gợi ý; giao diện nói rõ là không có.

**API** — front-end chỉ gọi qua [`web/src/lib/api.ts`](web/src/lib/api.ts). Bảng dưới là tóm tắt; request, response, mã lỗi và ma trận quyền đầy đủ ở [`api-contract.md`](api-contract.md):

| Method · route | Hàm `api.ts` | Vai | Ghi chú |
|---|---|---|---|
| `POST /auth/login` | `login` | mọi người | Vai do server cấp theo tài khoản |
| `POST /courses` | `uploadCourse` | giảng viên | Sinh câu ở `PENDING` |
| `GET /courses/{id}/questions` | `getQuestions` | giảng viên | Có đáp án và câu `PENDING` |
| `PATCH /questions/{id}` | `updateWeight` | giảng viên | 409 nếu đã `APPROVED` |
| `POST /questions/{id}/approve` | `approveQuestions` | giảng viên | Vai khác → 403 |
| `GET /courses/{id}/results` | `getClassResults` | giảng viên | P1 |
| `GET /me/sessions` | `getSessions` | sinh viên | Trạng thái: đã nộp · sẵn sàng · chờ duyệt |
| `GET /sessions/{id}/assignment` · `POST /me/assignments/next` | `getAssignment` | sinh viên | **Không** trả đáp án, trạng thái; 404 nếu chưa đủ câu đã duyệt |
| `POST /assignments/{id}/submit` | `submitAssignment` | sinh viên | |
| `GET /me/results` | `getMyResults` | sinh viên | Kèm bảng truy vết |
| `GET /me/recommendations` | `getRecommendations` | sinh viên | Kèm nguồn |

## 8. Tech stack (dự kiến)

| Khối | Lựa chọn | Nguồn / lý do |
|---|---|---|
| Front-end | **React 18 + Vite + TypeScript**, React Router; CSS thuần với design tokens | **đã chốt** 2026-12-15 · ADR-001 bên dưới |
| Back-end | Python, FastAPI | khung repo `src/main.py`, `src/api/routes.py` |
| Agent | LangGraph | `src/agents/graph.py` |
| LLM | *chưa chốt* — khung repo mặc định OpenAI `gpt-4o-mini` | `src/config.py`, `src/services/llm.py` |
| Lưu trữ | **PostgreSQL**; **Chroma** cho tìm đoạn nội dung | **đã chốt** 2026-12-15 · `src/config.py` đang mặc định SQLite, cần đổi |
| Deploy | Docker; nơi deploy *chưa chốt* | `Dockerfile`, `docker-compose.yml` |

**ADR-001 · Front-end dùng React, không dùng Streamlit**
- *Bối cảnh:* đề bài bản trước ghi "Streamlit trước, đẹp sau" và "Không Next.js ở bản cơ bản".
- *Phương án:* Streamlit · React + Vite · Next.js.
- *Quyết định:* React + Vite — **đã chốt 2026-12-15**. Next.js vẫn nằm ngoài phạm vi, đúng như đề bài.
- *Vì sao:* hai vai với ranh giới quyền, hộp xác nhận, 4 trạng thái mỗi trang và yêu cầu 360 px là thứ Streamlit làm khó; bài tập buổi 03 (Ex 1.2) cũng dạy React + Vite.
- *Cái giá:* thêm một bước build và một tầng API tách riêng; đội phải biết React cơ bản.
- `de-bai.md` "Phạm vi cố tình loại khỏi đề" đã được sửa theo quyết định này (2026-12-15).

## 9. Known Ambiguities

Cột "Bản nháp đang tạm làm" nói thật hành vi hiện tại của [`web/`](web/) để không ai nhầm đó là quyết định đã chốt.

| # | Chưa chốt | Bản nháp đang tạm làm | Ảnh hưởng | Chốt trước |
|---|---|---|---|---|
| 1 | Mức đạt dưới bao nhiêu thì ULO "đang thiếu"? | Hằng số `DRAFT_MISSING_BELOW` trong `mock.ts`; giao diện **không hiện con số**, chỉ hiện nhãn *chưa chốt* | Nhãn Đạt / Đang thiếu, gợi ý đọc | Ex 1.3 |
| 2 | Trọng số ULO trong một câu có buộc cộng bằng 1? | Không ép; hiện "Tổng 1.0" để giảng viên tự thấy | Validate ở server | Ex 1.3 |
| 3 | Assignment bù có đúng 10 câu không; vòng lặp dừng khi nào? | Tối đa 10 câu đã duyệt, ưu tiên câu làm sai; không giới hạn số vòng | Assignment bù | Ex 1.4 |
| 4 | "Đã đọc xong": tự xác nhận hay cần kiểm tra? | Một ô tick tự xác nhận | Nút mở assignment bù | Ex 1.4 |
| 5 | Giữ yêu cầu ESL của đề cũ? | Không làm | Phạm vi | G1 |
| 6 | Giữ vai quản lý chương trình và dashboard? | Không làm; chỉ 2 vai | Số vai, phân quyền | G1 |
| 7 | ~~`de-bai.md` ghi "Streamlit trước" nhưng front-end là React~~ — **đã chốt React** (2026-12-15) | React + Vite | `de-bai.md` đã sửa cho khớp | xong |
| 8 | Session mở assignment khi nào? | Khi kho có **đủ 10** câu đã duyệt (đủ rút một đề) | Trạng thái "chờ giảng viên duyệt" | Ex 1.3 |
| 9 | Câu bỏ trống tính thế nào? | Tính như sai | Mức đạt | Ex 1.3 |
| 10 | Có cho sửa trọng số sau khi duyệt, hoặc bỏ duyệt? | Không; server trả 409 | §5 | Ex 1.3 |
| 11 | Sinh viên có được thấy đáp án đúng sau khi nộp? | Chỉ thấy đúng / sai, không thấy đáp án | Bảng truy vết | Ex 1.3 |

| 12 | ~~Đo theo PLO hay ULO?~~ — **đã chốt ULO, bỏ qua PLO** (2026-12-17) | `web/` và `ui-flow.md` đã đổi sang ULO | §1, §7; `de-bai.md`, `api-contract.md` còn ghi PLO | xong |
| 13 | 3/5 ULO trong syllabus mẫu dùng động từ không đo được ("hiểu", "nắm được", "biết được") — gắn câu hỏi vào nguyên văn hay viết lại ULO trước? | Gắn nguyên văn | Gợi ý ULO của AI, độ phủ | Ex 1.3 |
| 14 | Golden dataset chia bao nhiêu case cho mỗi việc AI; ngưỡng đạt của từng chỉ số eval (brief "Đo thành công bằng gì") | Chưa có dataset | Kết luận eval vòng 1 | trước eval vòng 1 |
| 15 | "Tiến độ" vẽ theo mỗi lần nộp hay mỗi session? Mỗi điểm là mức đạt **cộng dồn** (công thức §7 lấy lần trả lời mới nhất của mỗi câu) hay mức đạt **riêng** của lần nộp đó? | Cộng dồn, mỗi điểm là một lần nộp (sinh viên) hoặc một session (lớp) | US15–US18; `api-contract.md` chưa có endpoint tiến độ | Ex 1.4 |
| 16 | Thời gian làm bài: bao nhiêu phút cho 10 câu; assignment bù có cùng mức giờ không; câu đã chọn có lưu dần lên server không (mất mạng lúc hết giờ thì mất bài nếu không lưu dần); câu bỏ trống khi tự nộp tính sao (xem dòng 9) | 15 phút cho mọi assignment, kể cả bù; không lưu dần; bỏ trống tính như sai | US19, §5 "Nộp assignment", §6 | Ex 1.3 |
| 17 | Rút 10 câu từ kho thế nào: ngẫu nhiên hay cân theo ULO; mỗi sinh viên một đề khác nhau hay cả lớp chung một đề; có tránh câu sinh viên đã làm không? Chương và session ứng với nhau ra sao (một chương nhiều session?) | Lấy 10 câu đầu của kho đã duyệt, cả lớp chung một đề; mỗi chương là một session; kho mẫu chỉ 32 câu | US6, US11, mức đạt (đề khác nhau thì trọng số khác nhau), API `getAssignment` | Ex 1.3 |

Câu 1–6 lấy nguyên từ `de-bai.md` "Cần chốt"; câu 7–11 phát sinh khi dựng màn hình; câu 12–13 phát sinh khi chuyển sang ULO; câu 14 phát sinh khi thiết kế lại chỉ số thành công; câu 15 phát sinh khi thêm story theo dõi tiến độ; câu 16 phát sinh khi thêm thời gian làm bài; câu 17 phát sinh khi đổi sang kho đề 100–150 câu mỗi chương.
