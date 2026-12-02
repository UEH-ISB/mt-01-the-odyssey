# ADR-001 — Front-end framework (2026-11-30)

- **Context:** web app cho 2 vai, dùng được ở 360 px, deploy công khai (`de-bai.md` "Yêu cầu đầu ra"); hai trang chính Test bank và My PLO result dạng dashboard (`buoi-03_ex.md` Ex 1.2); nhóm sinh viên, 15 buổi, công cụ miễn phí hoặc rẻ.
- **Options:** Streamlit · Next.js · React + Vite + TypeScript (React Router).
- **Decision:** React + Vite + TypeScript, định tuyến bằng React Router — thay cho Next.js đã chọn trong /tech-matching cùng ngày.
- **Why:** _(nháp — người học xác nhận)_ SPA thuần gọi API FastAPI riêng nên không cần server render của Next.js; kiểm soát bố cục 360 px; đúng stack của giáo trình Ex 1.2.
- **Cost:** thêm stack JS/TS và một bản build/deploy thứ hai; chặn trang theo vai ở client chỉ là UX — server vẫn phải trả 403; mọi biến `VITE_*` lộ ra trình duyệt, không đặt API key ở FE.
