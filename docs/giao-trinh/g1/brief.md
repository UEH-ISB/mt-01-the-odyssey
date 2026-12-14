# PLO Loop *(tên tạm)* — Brief

**Mã đề:** MT-01   **Đội:** _(điền mã đội)_   **Ngày:** 14/12/2026

## Bài toán
Một giảng viên Trường Tài năng ra bài trắc nghiệm sau mỗi buổi học, nhưng việc câu nào đo chuẩn đầu ra chương trình (PLO) nào không được ghi lại, nên không ai biết bài kiểm tra đã phủ đủ PLO chưa. Sinh viên nhận về một tổng điểm: 6/10 không nói được em yếu "ra quyết định bằng dữ liệu" hay yếu "giao tiếp chuyên môn". Sau bài kiểm tra cả lớp học tiếp cùng một nội dung, nên lỗ hổng của từng người nằm nguyên đó tới cuối kỳ. *(de-bai.md "Vấn đề")*

## Người dùng mục tiêu
**Vai trò 1 — Giảng viên:** cần một ngân hàng câu hỏi gắn PLO mà mình kiểm soát được. Đo bằng: số câu đã duyệt, và số PLO của môn chưa có câu nào đo.

**Vai trò 2 — Sinh viên:** cần biết mình thiếu PLO nào và phải đọc lại đúng phần nào. Đo bằng: mức đạt theo từng PLO, trước và sau assignment bù.

## Giải pháp
PLO Loop biến mỗi bài trắc nghiệm thành một phép đo theo từng PLO, rồi giao cho từng sinh viên đúng phần cần đọc và một bài mới nhắm vào PLO còn thiếu.

- **Sinh và duyệt:** giảng viên tải syllabus và nội dung môn; AI sinh câu hỏi, gắn PLO và gợi ý trọng số; giảng viên sửa trọng số và duyệt. Câu chưa duyệt không bao giờ tới tay sinh viên.
- **Thấy chỗ hổng của đề:** bảng độ phủ cho giảng viên biết PLO nào chưa có câu nào đo.
- **Đo:** mỗi session một assignment 10 câu; nộp xong sinh viên thấy mức đạt từng PLO và bấm "Vì sao?" để xem câu nào, trọng số nào tạo ra con số đó.
- **Bù:** với PLO còn thiếu, sinh viên được chỉ đúng mục trong nội dung môn, rồi làm assignment mới ưu tiên những câu đã làm sai.

## Vì sao cần AI
| Bắt buộc có LLM | Phần mềm thường là đủ |
|---|---|
| Sinh câu trắc nghiệm từ nội dung môn | Đăng nhập, phân quyền, trạng thái `PENDING` / `APPROVED` |
| Gợi ý PLO và trọng số cho từng câu (một câu đo nhiều PLO) | Chấm đáp án, tính mức đạt theo trọng số |
| Tìm đúng đoạn nội dung khớp với phần sinh viên làm sai | Chọn câu đã duyệt cho assignment bù |

Bỏ LLM đi thì giảng viên phải tự soạn câu, tự gán PLO và tự tìm đoạn đọc cho từng sinh viên, tức là quay lại đúng cách làm hôm nay. AI chỉ **đề xuất**; con người duyệt trước khi bất cứ thứ gì có hiệu lực.

## Không làm (Non-goals)
- Không tích hợp LMS thật (Canvas, Moodle); nhập file là đủ.
- Không chấm bài tự luận; chỉ trắc nghiệm.
- Không multi-agent, không fine-tune, không vector DB có phí.
- Không tự công bố: AI không tự duyệt câu hỏi hay trọng số.
- Không dùng dữ liệu sinh viên thật. *(de-bai.md "Phạm vi cố tình loại khỏi đề", "Dữ liệu và giới hạn")*

## Đo thành công bằng gì
- **Phân quyền:** gọi API duyệt bằng vai sinh viên trả **403** trong 100% lần thử.
- **Chất lượng AI:** golden dataset **≥ 45 case** có bảng số liệu eval vòng 1 (PLO gợi ý đúng, đoạn đọc trích đúng). Ngưỡng đạt do đội chốt, xem PRD §9.
- **Dùng được:** cả 6 trang chạy ở **360 px**, không cuộn ngang; chạy trọn "Acceptance demo" của đề bài.

Chi tiết: [PRD](prd.md) · [Wireframe và UI flow](ui-flow.md) · [bản chạy được](web/)
