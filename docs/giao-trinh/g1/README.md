# Gate 1 — bài mẫu cho MT-01

Bộ bài mẫu cho các deliverable của Gate 1 và các tài liệu thiết kế đi kèm, soạn từ [`docs/de-bai.md`](../../de-bai.md) theo [`docs_sp/gate-1-chot-de-tai.md`](../docs_sp/gate-1-chot-de-tai.md).

| Deliverable | File |
|---|---|
| 1-page brief | [`brief.md`](brief.md) |
| PRD | [`prd.md`](prd.md) |
| API contract FE ↔ BE | [`api-contract.md`](api-contract.md) |
| Wireframe / UI flow | [`ui-flow.md`](ui-flow.md) · ảnh trong `img/` |
| Kiến trúc 5 khối (bài tập 1.1) | [`architecture-5block.md`](architecture-5block.md) |
| Kế hoạch back-end (bài tập 1.3) | [`backend-plan.md`](backend-plan.md) · [`tasks.json`](tasks.json) |
| AI agent: nhiệm vụ và quy tắc (bài tập 1.4) | [`agent.md`](agent.md) |
| AI agent: thiết kế graph (bài tập 4.1) | [`agent-graph.md`](agent-graph.md) |
| ADR mức orchestration (buổi 4, mục 3.3) | [`adr-orchestration.md`](adr-orchestration.md) |
| Bản nháp chạy được | [`web/`](web/) — React 18 + Vite + TypeScript |
| Quy trình xây project (bảng tóm tắt 14 bước) | [`quy-trinh.md`](quy-trinh.md) |
| Template brief và PRD | [`templates/brief.md`](templates/brief.md) · [`templates/prd.md`](templates/prd.md) |

> **Cho mentor:** đây là bài mẫu, chỉ đưa ra **sau khi** đội đã tự làm bản của mình. Những điểm đề bài để ngỏ không được chốt hộ ở đây: xem PRD §9.

## Chạy bản nháp

Cần Node.js 20 trở lên.

```bash
cd docs/giao-trinh/g1/web
npm install
npm run dev          # mở http://localhost:5173
```

| Tài khoản demo | Mật khẩu | Vai |
|---|---|---|
| `gv.demo` | `demo` | Giảng viên |
| `sv.demo` | `demo` | Sinh viên |

Dữ liệu là giả lập, nằm trong bộ nhớ: tải lại trang là về trạng thái ban đầu.

## Thử trọn vòng lặp (theo "Acceptance demo" của đề bài)

1. Đăng nhập `sv.demo` → **Assignment**: Session 3 đang "Chờ giảng viên duyệt".
2. Đăng xuất, đăng nhập `gv.demo` → **Test bank** → lọc *Chương 3* → tick "Chọn 10 câu đang chờ duyệt" → *Duyệt 10 câu* → xác nhận.
3. Đăng nhập lại `sv.demo` → Session 3 đã có nút *Bắt đầu · 10 câu*.
4. Làm Session 2: đồng hồ đếm ngược 15 phút ở góc trên; nộp bài.
5. **Kết quả ULO** → mở *Vì sao 26%?* → đọc phần gợi ý → tick đã đọc → *Làm assignment mới* → nộp → mức đạt mới kèm chênh lệch; bảng **Tiến độ qua các lần nộp** có thêm một cột.
6. Đăng nhập `gv.demo` → **Kết quả lớp**: tiến độ ULO của lớp sau mỗi session; lọc theo một ULO → *Tiến độ* của một sinh viên. Mở `/lecturer/results/sv99` → 403 (sinh viên lớp khác).
7. Vẫn ở vai sinh viên, mở `/lecturer/test-bank` → bị chuyển tới trang 403 → *Thử gọi API duyệt bằng vai sinh viên* → `403`.

## Xem từng trạng thái

Bảng "Bản nháp" ở góc phải dưới chuyển trang sang `loading · empty · error · confirm` qua `?state=`; trang làm assignment có thêm `warn` (còn ~2 phút) và `timeout` (hết giờ, tự nộp), trang Kết quả ULO có `auto` (thông báo đã nộp tự động). Thêm `&clean=1` để ẩn bảng này khi chụp ảnh; `?as=gv.demo` hoặc `?as=sv.demo` đăng nhập sẵn; `?demo=bu` thêm sẵn một assignment bù đã nộp để xem tiến độ hai điểm. Tất cả chỉ có ở bản nháp.

## Cấu trúc `web/src`

```
lib/api.ts       mọi lời gọi "server" đi qua đây; kiểm quyền bằng need(role); tính mức đạt ULO, tiến độ, hạn nộp
lib/mock.ts      dữ liệu giả lập: 5 ULO (từ syllabus mẫu), 3 chương = 3 session, 9 mục nội dung, 32 câu hỏi, lớp 6 sinh viên
lib/types.ts     kiểu dữ liệu dùng chung
lib/hooks.tsx    đăng nhập, tải dữ liệu, trạng thái ép qua ?state=
components/      Shell (thanh bên, điều hướng mobile) · ui (badge, modal, trạng thái)
pages/           Login · Upload · TestBank · ClassResults (kèm tiến độ một sinh viên) · Assignment · MyUlo · Forbidden
styles/          tokens.css (màu, chữ, khoảng cách) · app.css
```

Khi có back-end thật, chỉ thay phần thân các hàm trong `lib/api.ts`; bảng API ở PRD §7.
