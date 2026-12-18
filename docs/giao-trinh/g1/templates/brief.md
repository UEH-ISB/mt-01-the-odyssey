<!--
Template brief — copy file này ra thư mục của đội, đổi tên thành brief.md, xoá mọi khối chú thích như khối này.
Khung lấy từ docs/giao-trinh/docs_sp/gate-1-chot-de-tai.md mục "1 · 1-page brief"; bài mẫu đã điền: docs/giao-trinh/g1/brief.md.
Giới hạn: MỘT trang. Không gói được vào một trang nghĩa là đội chưa chốt được bài toán.
-->

# <Tên sản phẩm> *(tên tạm)* — Brief

**Mã đề:** <AI20K-0XX>   **Đội:** <P-XXX>   **Ngày:** <dd/mm/yyyy>

## Bài toán
<!-- 2–3 câu. Ai gặp vấn đề gì, trong tình huống nào, hôm nay họ xử lý ra sao và hậu quả là gì. Nói về người, không nói về công nghệ. Dẫn nguồn mục của đề bài. -->
<Ai> đang <làm việc gì>, nhưng <chỗ hỏng>, nên <hậu quả cụ thể>. *(de-bai.md "<mục>")*

## Người dùng mục tiêu
<!-- Ít nhất 2 vai trò (yêu cầu tối thiểu của chương trình). Mỗi vai: cần gì và đo bằng gì. -->
**Vai trò 1 — <ai>:** cần <điều gì>. Đo bằng: <chỉ số>.

**Vai trò 2 — <ai>:** cần <điều gì>. Đo bằng: <chỉ số>.

## Giải pháp
<!-- Một câu sản phẩm làm gì, rồi 3–5 gạch đầu dòng nó làm bằng cách nào. Mỗi gạch có tên động từ in đậm. -->
<Tên sản phẩm> <làm gì, trong một câu>.

- **<Bước 1>:** <...>. <Điều AI không bao giờ tự làm, nếu có.>
- **<Bước 2>:** <...>
- **<Bước 3>:** <...>

## Vì sao cần AI
<!-- Bỏ LLM đi thì sản phẩm hỏng ở đâu? Không trả lời được câu này thì đề đang sai hướng. Cột trái chỉ ghi việc thật sự cần LLM. -->
| Bắt buộc có LLM | Phần mềm thường là đủ |
|---|---|
| <việc 1 cần LLM> | <đăng nhập, phân quyền, trạng thái…> |
| <việc 2 cần LLM> | <tính toán, chấm điểm…> |
| <việc 3 cần LLM> | <chọn, lọc, lưu…> |

Bỏ LLM đi thì <người dùng phải tự làm gì>, tức là quay lại đúng cách làm hôm nay. AI chỉ **đề xuất**; con người duyệt trước khi bất cứ thứ gì có hiệu lực.

## Không làm (Non-goals)
<!-- 3–5 gạch. Thứ đội cố tình không làm trong 6 tuần. Đội bỏ mục này gần như luôn phình scope ở tuần 4. Ghi cả phạm vi giai đoạn (ví dụ MT-01: chỉ đo ULO, bỏ qua PLO). -->
- Không <...>.
- Không <...>.
- Không dùng dữ liệu người dùng thật. *(de-bai.md "Dữ liệu và giới hạn")*

## Đo thành công bằng gì
<!-- Đo phần AI làm bằng golden dataset ≥ 45 case (de-bai.md "Yêu cầu đầu ra"). Mỗi việc AI ở bảng "Vì sao cần AI" có ít nhất một chỉ số. Phân quyền và giao diện kiểm bằng test, không phải chỉ số thành công. Ngưỡng chưa chốt thì ghi chưa chốt và trỏ về PRD §9. -->
Golden dataset **≥ 45 case** do người gán nhãn, có bảng số liệu eval vòng 1.

| Việc AI làm | Một case gồm | Chỉ số |
|---|---|---|
| <việc 1> | <đầu vào + nhãn đúng> | <% đúng / độ lệch / …> |
| <việc 2> | <...> | <...> |
| <việc 3> | <đầu vào + đáp án đúng hoặc "không có"> | <% đúng; % case "không có" mà hệ thống nói không có> |

Chia bao nhiêu case mỗi việc và ngưỡng đạt: *chưa chốt*, xem PRD §9.

Chi tiết: [PRD](prd.md) · [Wireframe và UI flow](ui-flow.md)
