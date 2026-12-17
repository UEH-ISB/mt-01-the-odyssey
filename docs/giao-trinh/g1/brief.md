# ULO Loop *(tên tạm)* — Brief

**Mã đề:** MT-01   **Đội:** _(điền mã đội)_   **Ngày:** 14/12/2026

## Bài toán
Một giảng viên Trường Tài năng ra bài trắc nghiệm sau mỗi buổi học, nhưng việc câu nào đo chuẩn đầu ra học phần (ULO, unit learning outcome) nào không được ghi lại, nên không ai biết bài kiểm tra đã phủ đủ ULO của môn chưa. Sinh viên nhận về một tổng điểm: 6/10 không nói được em yếu "làm sạch dữ liệu" hay yếu "thống kê mô tả". Sau bài kiểm tra cả lớp học tiếp cùng một nội dung, nên lỗ hổng của từng người nằm nguyên đó tới cuối kỳ. *(de-bai.md "Vấn đề"; đề bài viết theo PLO, giai đoạn này đo theo ULO, xem [PRD §1](prd.md#1-bối-cảnh--mục-tiêu))*

## Người dùng mục tiêu
**Vai trò 1 — Giảng viên:** cần một ngân hàng câu hỏi gắn ULO mà mình kiểm soát được. Đo bằng: số câu đã duyệt, và số ULO của môn chưa có câu nào đo.

**Vai trò 2 — Sinh viên:** cần biết mình thiếu ULO nào và phải đọc lại đúng phần nào. Đo bằng: mức đạt theo từng ULO, trước và sau assignment bù.

## Giải pháp
ULO Loop biến mỗi bài trắc nghiệm thành một phép đo theo từng ULO, rồi giao cho từng sinh viên đúng phần cần đọc và một bài mới nhắm vào ULO còn thiếu.

- **Sinh và duyệt:** giảng viên tải syllabus và nội dung môn; AI sinh câu hỏi, gắn ULO và gợi ý trọng số; giảng viên sửa trọng số và duyệt. Câu chưa duyệt không bao giờ tới tay sinh viên.
- **Thấy chỗ hổng của đề:** bảng độ phủ cho giảng viên biết ULO nào chưa có câu nào đo.
- **Đo:** mỗi session một assignment 10 câu; nộp xong sinh viên thấy mức đạt từng ULO và bấm "Vì sao?" để xem câu nào, trọng số nào tạo ra con số đó.
- **Bù:** với ULO còn thiếu, sinh viên được chỉ đúng mục trong nội dung môn, rồi làm assignment mới ưu tiên những câu đã làm sai.

## Vì sao cần AI
| Bắt buộc có LLM | Phần mềm thường là đủ |
|---|---|
| Sinh câu trắc nghiệm từ nội dung môn | Đăng nhập, phân quyền, trạng thái `PENDING` / `APPROVED` |
| Gợi ý ULO và trọng số cho từng câu (một câu đo nhiều ULO) | Chấm đáp án, tính mức đạt theo trọng số |
| Tìm đúng đoạn nội dung khớp với phần sinh viên làm sai | Chọn câu đã duyệt cho assignment bù |

Bỏ LLM đi thì giảng viên phải tự soạn câu, tự gán ULO và tự tìm đoạn đọc cho từng sinh viên, tức là quay lại đúng cách làm hôm nay. AI chỉ **đề xuất**; con người duyệt trước khi bất cứ thứ gì có hiệu lực.

## Không làm (Non-goals)
- Không tích hợp LMS thật (Canvas, Moodle); nhập file là đủ.
- Không chấm bài tự luận; chỉ trắc nghiệm.
- Không multi-agent, không fine-tune, không vector DB có phí.
- Không tự công bố: AI không tự duyệt câu hỏi hay trọng số.
- Không tính mức đạt PLO (chuẩn đầu ra chương trình) ở giai đoạn này; chỉ đo ULO của môn.
- Không dùng dữ liệu sinh viên thật. *(de-bai.md "Phạm vi cố tình loại khỏi đề", "Dữ liệu và giới hạn")*

## Đo thành công bằng gì
Chỉ đo phần AI làm, bằng một golden dataset **≥ 45 case** do người gán nhãn, có bảng số liệu eval vòng 1 *(de-bai.md "Yêu cầu đầu ra")*. Phân quyền và giao diện là phần mềm thường, kiểm bằng test, không tính là chỉ số thành công.

| Việc AI làm | Một case gồm | Chỉ số |
|---|---|---|
| Sinh câu hỏi | Một mục nội dung môn | % câu hợp lệ: 4 lựa chọn, đúng một đáp án, có `source` trỏ đúng mục đó |
| Gắn ULO và trọng số | Một câu hỏi + ULO, trọng số người gán | % câu có ULO gợi ý khớp nhãn; độ lệch trọng số so với nhãn |
| Gợi ý đoạn đọc | Câu sinh viên làm sai + đoạn đúng (hoặc "không có") | % trỏ đúng mục; % case "không có" mà hệ thống nói "không có" thay vì đoán |

Cả 3 việc đều phải có case trong dataset; chia bao nhiêu case mỗi việc và ngưỡng đạt của từng chỉ số: *chưa chốt*, xem PRD §9 dòng 14.

Chi tiết: [PRD](prd.md) · [Wireframe và UI flow](ui-flow.md) · [bản chạy được](web/)
