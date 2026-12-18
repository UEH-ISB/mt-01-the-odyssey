# Xây một project AI agent từ đề bài tới chạy thật — tóm tắt quy trình

Bảng dưới tóm tắt thứ tự làm, dựa trên chính dự án MT-01 trong repo này. Cột "Mẫu MT-01" trỏ tới bài mẫu đã làm. Cột "Buổi · Gate" lấy từ [`00-README.md`](../00-README.md) (15 buổi) và [`00-khung-danh-gia.md`](../00-khung-danh-gia.md) §1 (Gates G1–G6). Template để bắt đầu: [brief](templates/brief.md) · [PRD](templates/prd.md).

Nguyên tắc xuyên suốt: **viết trước, code sau**. Mỗi tài liệu là đầu vào của bước sau; đổi hướng thì sửa tài liệu **trong cùng PR với code** (PRD đầu file).

## Bảng tóm tắt

| # | Bước | Làm gì | Hiện vật | Mẫu MT-01 | Buổi · Gate | Xong khi (phép kiểm) |
|---|---|---|---|---|---|---|
| 1 | **Brief** | Một trang: bài toán, người dùng, giải pháp, vì sao cần AI, không làm gì, đo thành công bằng gì | `brief.md` | [brief.md](brief.md) | 01, 05 · G1 | Đọc hết trong 2 phút; bỏ LLM đi thì sản phẩm hỏng ở đúng chỗ bảng "Vì sao cần AI" chỉ ra |
| 2 | **PRD** | Mục tiêu đo được, persona + ma trận quyền, user stories có tiêu chí test được, luồng chính, human-in-the-loop, lỗi, dữ liệu, tech stack, **danh sách chưa chốt** | `prd.md` | [prd.md](prd.md) | 01, 05 · G1 | Mỗi story có tiêu chí chấp nhận kiểm được; mọi giả định nằm ở §9 |
| 3 | **UI flow + wireframe** | Vẽ mọi màn hình và đường đi giữa chúng; mỗi trang đủ trạng thái loading · empty · error · confirm; chạy ở 360 px | `ui-flow.md` + prototype | [ui-flow.md](ui-flow.md) · [web/](web/) | 09 · G1 | Mọi story P0 đi được trên sơ đồ; cả hai vai đi được từ Đăng nhập |
| 4 | **API contract** | Mỗi endpoint: method, route, vai được gọi, request, response, mã lỗi; ma trận quyền | `api-contract.md` | [api-contract.md](api-contract.md) | 08 · G1–G2 | Mỗi hàm trong `web/src/lib/api.ts` khớp đúng một endpoint; mỗi endpoint ghi rõ khi nào trả 403, 404, 409 |
| 5 | **Kiến trúc + ADR** | Chia khối, chọn bậc orchestration thấp nhất còn đủ; mỗi quyết định lớn một ADR (bối cảnh, phương án, cái giá) | `ARCHITECTURE.md`, ADR | [architecture-5block.md](architecture-5block.md) · [adr-orchestration.md](adr-orchestration.md) | 03 · G2 | Mỗi khối có một việc duy nhất; ADR nêu được phương án bị loại và vì sao |
| 6 | **Agent spec** | `agent.md`: nhiệm vụ, đầu vào, đầu ra, tool, **cấm gì**, giới hạn (số lần thử, chi phí). `agent-graph.md`: node, state, routing function | `agent.md`, `agent-graph.md` | [agent.md](agent.md) · [agent-graph.md](agent-graph.md) | 04 · G3 | Agent không tự duyệt, không ghi database; mỗi cạnh có điều kiện đều có routing function và nhánh mặc định |
| 7 | **Golden dataset** | ≥ 45 case do người gán nhãn, phủ **mọi việc AI làm** (MT-01: sinh câu · gắn ULO và trọng số · gợi ý đoạn đọc); chọn chỉ số cho từng việc | `eval/` | brief "Đo thành công bằng gì" | 10 · G4 | Đủ 45 case, có case "không có đáp án" (hệ thống phải nói không có); ngưỡng đạt ghi ở PRD §9 |
| 8 | **Kế hoạch back-end** | Chia tầng (router → dependency → service → data), mô hình dữ liệu, đường đi của request quan trọng; tách việc thành task | `backend-plan.md`, `tasks.json` | [backend-plan.md](backend-plan.md) · [tasks.json](tasks.json) | 03 (bài 1.3) | Mỗi task nhỏ đủ một PR; router không chứa quy tắc nghiệp vụ |
| 9 | **Xây và test API** | Viết endpoint theo contract; kiểm quyền **trong handler**; test mỗi endpoint cả đường đúng lẫn 403 / 409 | `src/api/`, `tests/test_api/` | [`src/api/routes.py`](../../../src/api/routes.py) (khung mẫu) | 02, 08 · G2 | `make test` xanh; gọi API duyệt bằng vai sinh viên trả 403; `make lint` sạch |
| 10 | **Xây agent** | Node, tool, state theo spec bước 6; RAG có trích nguồn; human-in-the-loop chặn trước khi có hiệu lực | `src/agents/` | [`src/agents/graph.py`](../../../src/agents/graph.py) (khung mẫu) | 04, 06, 07 · G3 | Câu AI sinh luôn ở `PENDING`; không có đoạn khớp thì nói không có, không đoán |
| 11 | **Eval vòng 1** | Chạy agent trên golden dataset, ghi bảng số theo chỉ số bước 7; so với ngưỡng | `eval/results/` | [`eval/results/report.md`](../../../eval/results/report.md) (khung trống) | 10 · G4 | Có bảng số thật (không phải "—"); before/after ở G5 |
| 12 | **Privacy + governance** | Che PII, audit log cho hành động rủi ro, khoá chi phí gọi LLM, case red-team | code + `eval/` | — | 11 · G5 | Log không chứa dữ liệu cá nhân; mỗi lần duyệt có dòng audit (ai, lúc nào, câu nào) |
| 13 | **Deploy + CI** | Docker, CI chạy lint + test, deploy lên cloud | `Dockerfile`, `.github/workflows/ci.yml`, live URL | [`Dockerfile`](../../../Dockerfile) · [`ci.yml`](../../../.github/workflows/ci.yml) | 12 · G4 | CI xanh trên PR; live URL trả `/health` = ok |
| 14 | **Monitoring** | Theo dõi hệ thống đang chạy (xem mục dưới) | log, dashboard, eval định kỳ | [`backend-plan.md`](backend-plan.md) §7 "Chưa chốt" câu 4 | 03 (slide `be-monitor`), 12 · G4–G5 | Khi có lỗi, tìm được request nào hỏng và vì sao **chỉ từ log** |

Lưu ý: CI hiện chỉ chạy trên PR nhắm vào `main` (`DA-LUOC.md` "Trạng thái cần biết trước"), và `eval/results/report.md` còn là khung trống.

## Monitoring cho MT-01 — theo dõi gì

| Theo dõi | Vì sao | Lấy từ đâu |
|---|---|---|
| Mỗi request: method, route, status code, thời gian xử lý | Thấy endpoint nào chậm, endpoint nào trả lỗi | log của uvicorn (buổi 03 slide `be-monitor`: mỗi request một dòng) |
| Tỷ lệ 4xx / 5xx theo route | 403 tăng đột ngột = có người thử vượt quyền; 5xx = code hỏng | log server |
| Mỗi lần gọi LLM: số token, chi phí, thời gian, model | Sinh 100–150 câu một chương tốn nhiều lượt gọi (PRD §5 "Nộp môn học") | log của service gọi LLM — *chưa chốt* ghi gì (`backend-plan.md` §7 "Chưa chốt" câu 4) |
| Số câu sinh ra sai định dạng, số lần agent phải soạn lại | Dấu hiệu prompt hoặc model xuống chất lượng | log của agent (`MAX_ATTEMPTS`, `agent.md`) |
| Audit log: ai duyệt câu nào, lúc nào | Truy ngược khi mức đạt ULO sai | bảng audit (buổi 11) |
| Chỉ số eval chạy lại định kỳ trên golden dataset | Đổi prompt, model hay dữ liệu thì biết chất lượng tăng hay giảm | `eval/` (bước 11) |

Ngưỡng cảnh báo cho từng dòng (bao nhiêu giây là chậm, bao nhiêu lỗi là báo động) là quyết định của đội, chưa chốt ở đây.

## Thứ tự và phụ thuộc

```mermaid
flowchart LR
  B[1 Brief] --> P[2 PRD] --> U[3 UI flow] --> A[4 API contract]
  P --> K[5 Kiến trúc + ADR] --> G[6 Agent spec]
  B --> D[7 Golden dataset]
  A --> BE[8 Kế hoạch BE] --> T[9 Xây + test API]
  G --> AG[10 Xây agent]
  T --> E[11 Eval vòng 1]
  AG --> E
  D --> E
  E --> PR[12 Privacy] --> DP[13 Deploy + CI] --> M[14 Monitoring]
  M -.->|lỗi, chi phí, chất lượng| P
```

Golden dataset (bước 7) làm **sớm**, ngay sau brief, không đợi agent xong: nó quyết định agent phải làm được gì. Monitoring quay ngược về PRD: số liệu thật là lý do sửa yêu cầu.
