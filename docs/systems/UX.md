# UX — MT-01 front-end

> Nguồn: `docs/systems/SPEC.md` (trang, API) · `docs/de-bai.md` (số trong ngoặc là dòng) · phỏng vấn người học
> ngày 2026-12-01 (ký hiệu **Q1–Q10**). Chỗ không có trong đề hay phỏng vấn ghi **(assumed)**.

## Page list

| Vai | Trang | Trang đầu sau Login | Ghi chú |
|---|---|---|---|
| Cả hai | Login | — | Đăng nhập xong vào trang đầu của vai (Q1) |
| Giảng viên | **Test bank** ★ | ✔ (Q1) | Duyệt từng câu và nhiều câu đã chọn (Q3); ở 360 px bảng thành card dọc (Q8) |
| Giảng viên | Upload course | | Ở lại trang tới khi sinh xong → nút **Mở Test bank** (Q2) |
| Giảng viên | Class results | | later (SPEC) |
| Sinh viên | **Assignment** | ✔ (Q1) | Chọn session → 10 câu đã duyệt → nộp có xác nhận (Q4) |
| Sinh viên | **My PLO result** ★ | | Tự mở sau khi nộp bài (Q4) |
| Cả hai | Không có quyền (403) | | Trang báo lỗi quyền (Q7) |
| Admin | Admin / Maintenance | | later, chưa thiết kế (SPEC #13) |

## User flows

### Giảng viên — nộp môn, sửa và duyệt test bank
1. Đăng nhập → vào **Test bank** (Q1). Chưa có môn nào → trạng thái trống có link **Upload course**.
2. **Upload course:** chọn file syllabus + nội dung môn (86, 100, 120) → bấm Nộp → ProgressBar chạy, giảng viên ở lại trang (Q2).
3. Sinh xong → thông báo "Test bank đã sẵn sàng — các câu ở trạng thái PENDING" + nút **Mở Test bank** (Q2).
4. **Test bank:** xem từng câu với PLO và trọng số gợi ý (94) → sửa một trọng số → Lưu (100).
5. Duyệt: bấm **Duyệt** trên một câu, hoặc tick nhiều câu → **Duyệt các câu đã chọn** (Q3) → badge đổi `PENDING` → `APPROVED` (95).
6. (later) **Class results:** xem mức đạt theo PLO của lớp mình (86).

### Sinh viên — làm bài, xem PLO, đọc, làm bài mới
1. Đăng nhập → vào **Assignment** (Q1) → chọn session.
2. Session chưa có đủ câu đã duyệt → trạng thái trống, không cho làm (Q5; 78–79).
3. Làm 10 câu (96) → bấm **Nộp bài** → hộp xác nhận "Nộp bài? Sau khi nộp không sửa được" → Đồng ý (Q4).
4. Tự chuyển sang **My PLO result** (Q4): một thanh mỗi PLO, PLO đang thiếu được đánh dấu bằng chữ + biểu tượng (Q10).
5. Mở một PLO → thấy câu và trọng số tạo ra con số (60) → mở **gợi ý đọc** với đoạn trích và vị trí trong nội dung môn (64, 102).
6. Bấm **Làm assignment mới** → assignment tập trung PLO thiếu, chỉ câu đã duyệt (63–64, 102) → quay lại bước 3.
7. Thử mở câu `PENDING` hoặc kết quả của sinh viên khác → server trả 403 → trang **Không có quyền** (85; Q7).

## States

| Trang | Loading | Empty | Error |
|---|---|---|---|
| Login | Nút Đăng nhập bị khoá + "Đang đăng nhập…" (assumed) | — | Sai tài khoản: báo ngay dưới form, giữ tên đăng nhập (assumed) |
| Upload course | ProgressBar tới khi sinh xong (Q2) | Chưa chọn file: nút Nộp bị khoá (assumed) | Báo lỗi **cụ thể** (sai định dạng / file quá lớn / AI lỗi hoặc quá thời gian), **giữ file đã chọn**, nút **Thử lại** (Q6) |
| Test bank | Khung xương bảng/card (assumed) | Chưa có môn: link Upload course · Môn chưa có câu: "Chưa có câu hỏi" (assumed) | Lưu trọng số hoặc duyệt thất bại: báo tại dòng/card đó, giữ giá trị vừa sửa (assumed) |
| Class results (later) | Khung xương (assumed) | "Chưa có sinh viên nộp bài" (assumed) | Theo quy tắc chung |
| Assignment | Khung xương câu hỏi (assumed) | "Chưa có câu được duyệt cho session này. Quay lại sau." — **không có nút làm bài** (Q5) | Nộp thất bại: giữ nguyên câu trả lời, nút Thử lại (assumed) |
| My PLO result | Khung xương thanh PLO (assumed) | "Bạn chưa nộp bài nào" + link Assignment (assumed) | Theo quy tắc chung |

**Quy tắc chung cho mọi trang (Q7):**
- **403** → trang **Không có quyền** ("Bạn không có quyền xem nội dung này") + link về trang đầu của vai.
- **401** (hết phiên) → về **Login**.
- **Mất kết nối / back-end không trả lời** → banner trên đầu trang + nút **Thử lại**; không xoá dữ liệu đang hiển thị.

## Accessibility targets

- Chuẩn: **WCAG 2.2 mức AA**.
- **Tương phản:** chữ thường ≥ **4.5:1**; chữ lớn và viền thành phần giao diện ≥ 3:1. Chỉ làm **nền sáng** (Q10).
- **Không dùng màu làm cách duy nhất** (WCAG 1.4.1): badge `PENDING` / `APPROVED` có chữ; PLO đang thiếu có chữ "Đang thiếu" + biểu tượng (Q10).
- **Chỉ bàn phím — mức tối thiểu** (Q9): Tab / Shift+Tab tới mọi thành phần tương tác theo thứ tự đọc; viền focus thấy rõ; Enter/Space bấm nút; đáp án là nhóm radio nên phím mũi tên đổi lựa chọn; hộp xác nhận nộp bài giữ focus bên trong và Esc để huỷ (assumed).
- **360 px** (93): không có thanh cuộn ngang ở trang nào; bảng Test bank thành **card dọc** dưới ~600 px (Q8); vùng bấm ≥ 24×24 px (WCAG 2.2, 2.5.8).
- Mọi ô nhập có nhãn; lỗi được đọc bởi trình đọc màn hình (assumed).

## Open questions

1. **Duyệt nhiều câu (Q3) cần API mới** — chưa có trong `SPEC.md` API list và `src/lib/api.ts`. Thêm, ví dụ `POST /questions/approve` với danh sách id (assumed), MUST hay later?
2. Ngưỡng để một PLO là "đang thiếu" (109) — quyết định thanh PLO đánh dấu thế nào.
3. Trọng số trong một câu có buộc cộng đủ 100% (110) — quyết định Test bank có chặn Lưu không.
4. Assignment mới có đúng 10 câu, và vòng lặp dừng khi nào (111).
5. Làm sao biết sinh viên "đã đọc xong" (112) — có cần nút "Tôi đã đọc" trước khi nhận assignment mới?
6. Đóng tab khi sinh câu đang chạy (Q2: giảng viên ở lại trang) — mở lại có thấy tiếp tiến trình không?
7. Vai Admin — chưa thiết kế luồng (SPEC #13).
