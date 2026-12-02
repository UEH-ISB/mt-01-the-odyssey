# Kiến trúc 5 khối — MT-01 (mức tổng quan)

> Nguồn: `docs/de-bai.md` (Ba năng lực; Hai vai và ranh giới quyền; Yêu cầu đầu ra) ·
> `docs/giao-trinh/slide/buoi-03.html` #overview, #dataflow, #definitions.
> Mức tổng quan: không endpoint, không bảng dữ liệu, không code.

```mermaid
flowchart LR
  GV(["Giảng viên"])
  SV(["Sinh viên"])

  subgraph APP["Hệ thống MT-01"]
    FE["Front-End"]
    BE["Back-End"]
    AG["AI Agent"]
    DB[("Database")]
  end

  LLM["LLM provider<br/>(dịch vụ ngoài)"]
  OPS["DevOps"]

  GV -->|"syllabus, nội dung môn, sửa và duyệt câu, trọng số"| FE
  SV -->|"bài làm assignment"| FE
  FE -->|"test bank, kết quả của lớp"| GV
  FE -->|"assignment, mức đạt theo PLO, gợi ý đọc"| SV

  FE -->|"yêu cầu kèm danh tính và vai"| BE
  BE -->|"dữ liệu đúng vai, hoặc từ chối 403"| FE

  BE -->|"việc cần AI: sinh câu (A), gợi ý đọc (C)"| AG
  AG -->|"câu + PLO + trọng số gợi ý (PENDING), đoạn trích"| BE

  AG -->|"prompt"| LLM
  LLM -->|"tokens"| AG

  BE -->|"ghi: câu, trạng thái duyệt, bài nộp, mức đạt"| DB
  DB -->|"đọc: câu đã duyệt, trọng số, kết quả"| BE
  AG -->|"truy vấn nội dung môn"| DB
  DB -->|"đoạn nội dung liên quan"| AG

  OPS -.->|"đóng gói, kiểm thử, deploy, giám sát"| APP

  classDef ext stroke-dasharray: 5 5
  class LLM ext
```

Ngoài hệ thống: **LLM provider**, viền nét đứt vì không thuộc hệ thống (#overview), trả phí theo lượt gọi và thay được.

## Blocks

> Chọn bằng /tech-matching ngày 2026-11-30, nguồn `docs/de-bai.md` ("Ba năng lực", "Yêu cầu đầu ra",
> "Phạm vi cố tình loại khỏi đề"). Ràng buộc: nhóm sinh viên, 15 buổi, công cụ miễn phí hoặc rẻ.

| Khối | Chức năng chung | Công nghệ | Lý do |
|---|---|---|---|
| Front-End | Hiển thị giao diện cho 2 vai và nhận thao tác người dùng | React + Vite + TypeScript (React Router) | SPA gọi API FastAPI riêng, kiểm soát được bố cục 360 px (`de-bai.md:93`) — xem `ADR-001-frontend.md` (đổi từ Next.js ngày 2026-11-30) |
| Back-End | Xác thực, kiểm vai trong handler, chạy quy tắc nghiệp vụ, điều phối Agent và dữ liệu | FastAPI | Đã có trong `src/`; Swagger `/docs` để gọi API duyệt trong demo 403 (`:95`, `:103`) |
| AI Agent | Dùng LLM sinh câu kèm PLO/trọng số gợi ý (A) và gợi ý phần cần đọc (C) | LangGraph | Đã có `src/agents/graph.py`; tách A và C thành node (`:51-55`, `:62-64`) |
| Database | Lưu bền câu hỏi, trạng thái duyệt, bài nộp, mức đạt và nội dung môn | PostgreSQL + pgvector | Bản ghi và embedding (cho C) chung một DB (`:60`, `:64`) |
| DevOps | Đóng gói, kiểm thử, deploy công khai và giám sát mọi khối | Render | Free 750 giờ/tháng, chạy được `Dockerfile` sẵn có (`:93`) |

**Open decisions**
- Postgres đặt ở đâu: Postgres free của Render hết hạn sau 30 ngày (render.com/docs/free). Trả phí, tạo lại, hay host khác?
- LLM provider: ngoài 5 khối, chưa chọn (repo đang cài `langchain-openai`).
- Lệch với `docs/systems/ARCHITECTURE_5BLOCKS.md` (2026-11-18): bản đó ghi FE "React / Next.js".
  Nay đã chốt React + Vite (ADR-001) — bản cũ cần cập nhật hay bỏ?
- B (tính mức đạt theo PLO) do Back-End hay AI Agent làm: sơ đồ đang để ngoài Agent vì
  `de-bai.md:58` viết "hệ thống tính" (A, C viết "AI tạo / AI gợi ý") — cần người học xác nhận.
