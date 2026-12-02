# FE_PLAN — MT-01 front-end (người học duyệt 2026-12-01 — giữ trang mẫu Vite trên đĩa, chỉ bỏ import)

> Nguồn: `CLAUDE.md` ("Front-end") · `docs/systems/SPEC.md` (# = dòng API list) · `docs/systems/UX.md` (Q1–Q10)
> · `src/lib/api.ts`. Chỗ không có trong các nguồn ghi **(assumed)**.
> Không thêm thư viện nào ngoài `react-router-dom` đã cài.

## 1. Route tree (React Router, chế độ declarative `<BrowserRouter>` + `<Routes>`)

```
/                         → chuyển hướng theo vai: lecturer → /lecturer/test-bank · student → /student/assignment (UX Q1)
/login                    LoginPage                      (công khai)
/forbidden                ForbiddenPage                  (403 — UX Q7)
/lecturer                 RequireRole(lecturer) → LecturerLayout
  ├─ test-bank            TestBankPage ★     ?course=<id>
  ├─ upload               UploadCoursePage
  └─ results              ClassResultsPage   (later)     ?course=<id>
/student                  RequireRole(student)  → StudentLayout
  ├─ assignment           AssignmentPage     ?session=<id>
  └─ results              MyPloResultPage ★
*                         NotFoundPage (assumed)
/admin                    — later, chưa tạo (SPEC #13)
```

`RequireRole` chỉ để điều hướng cho đúng (UX). **Quyền thật do server kiểm và trả 403** (de-bai.md:88).

## 2. Component tree và dữ liệu mỗi component cần

| Trang | Component | Hàm `api.ts` (SPEC #) |
|---|---|---|
| **LoginPage** | LoginForm · RolePicker (assumed) | `login` (#1) |
| **LecturerLayout** / **StudentLayout** | AppHeader (tên, vai, Đăng xuất) · `<Outlet/>` | — (đọc AuthContext) |
| **TestBankPage** ★ | CourseSelect | `getMyCourses` (#12) |
| | QuestionTable (≥ 600 px) / QuestionReviewCard (< 600 px, UX Q8) | `getQuestions` (#3) |
| | ├─ WeightEditor | `updateWeight` (#4) |
| | ├─ StatusBadge | — (từ dữ liệu câu) |
| | └─ ApproveButton | `approveQuestion` (#5) |
| | BulkApproveBar (tick nhiều câu, UX Q3) | **chưa có API** — UX Open question 1 |
| | EmptyState → link Upload | — |
| **UploadCoursePage** | FileDrop · ProgressBar · nút **Mở Test bank** (UX Q2) · ErrorBanner + Thử lại (UX Q6) | `uploadCourse` (#2) |
| **ClassResultsPage** (later) | ClassTable · PloBar | `getClassResults` (#11) |
| **AssignmentPage** | SessionSelect | `getMySessions` (#14) |
| | QuestionCard × 10 → AnswerOptions (radio) | `getAssignment` (#6) |
| | SubmitBar → ConfirmDialog (UX Q4) | `submitAssignment` (#7) |
| | EmptyState "Chưa có câu được duyệt…" — không có nút làm bài (UX Q5) | — |
| **MyPloResultPage** ★ | PloBars (mỗi PLO một PloBar + nhãn "Đang thiếu") | `getMyResults` (#8) |
| | TraceList (câu + trọng số, de-bai.md:60) | — (trong `PloResult.trace`) |
| | ReadingCard → SourceChip | `getRecommendations` (#9) |
| | NextAssignmentButton | `nextAssignment` (#10) |
| **ForbiddenPage** / **NotFoundPage** | thông báo + link về trang đầu của vai | — |

Component dùng chung (`src/components/common/`): RequireRole · AppHeader · LoadingSkeleton · EmptyState · ErrorBanner · ConfirmDialog.

## 3. State nằm ở đâu, và vì sao

| State | Nằm ở | Vì sao |
|---|---|---|
| Đăng nhập: token + user (vai) | `AuthContext` trong bộ nhớ (assumed) | Mọi trang cần biết vai để điều hướng; **không** để `localStorage` (dễ lộ khi bị XSS). Hệ quả: tải lại trang thì phải đăng nhập lại — xem Rủi ro 2 |
| Môn đang xem, session đang làm | URL `?course=` / `?session=` | Tải lại trang không mất; nút Back của trình duyệt đúng; gửi link được |
| Dữ liệu từ server (câu hỏi, kết quả, gợi ý) | state cục bộ của trang qua hook `useApi` tự viết trong `src/lib/` | Không thêm thư viện (React Query… phải hỏi trước — CLAUDE.md); mỗi trang tự tải lại khi mở |
| Trọng số đang sửa, các câu đang tick | state cục bộ của QuestionTable / QuestionReviewCard | Chỉ một component dùng; gửi lên server khi bấm Lưu / Duyệt |
| Câu trả lời đang làm | state của AssignmentPage | Gom 10 câu để nộp một lần (#7); mất khi 401 — đúng lựa chọn UX Q7 |
| Tiến trình upload | state của UploadCoursePage | Chỉ trang này dùng; giảng viên ở lại trang (UX Q2) |

## 4. Loading / empty / error

- Hook `useApi(fn)` trả `{ status: 'loading' | 'success' | 'error', data, error, retry }`.
- `loading` → `LoadingSkeleton` · dữ liệu rỗng → `EmptyState` với câu chữ trong `UX.md` "States".
- Lỗi (UX Q7): **401** → về `/login` · **403** → `/forbidden` · **mạng / server không trả lời** → `ErrorBanner` + nút Thử lại, giữ dữ liệu đang hiện.
- Để làm được điều trên, `api.ts` cần một kiểu lỗi có `status` (ví dụ `ApiError`) khi thay stub bằng HTTP thật ở Ex 1.3 — stub hiện chưa ném lỗi.

## 5. Năm rủi ro lớn nhất

| # | Rủi ro | Hậu quả | Giảm bằng |
|---|---|---|---|
| 1 | Tin rằng ẩn nút / `RequireRole` là kiểm quyền | Sinh viên gọi thẳng API duyệt được → hỏng Acceptance demo (de-bai.md:102–103) | Server trả 403 (Ex 1.3); FE_CHECK gọi API bằng vai sinh viên |
| 2 | Lưu token sai chỗ | `localStorage` lộ token khi XSS; bộ nhớ thì mất khi tải lại trang | Chốt cùng back-end ở Ex 1.3 (ví dụ cookie `HttpOnly` do server đặt) — **quyết định của người học** |
| 3 | `api.ts` lệch `API.md` | Trang gọi sai route / sai kiểu khi nối back-end | Mọi HTTP chỉ trong `api.ts`; đối chiếu từng #n với `API.md` ở Ex 1.3 |
| 4 | Các điểm "Cần chốt" chưa trả lời (de-bai.md:109–112) + API duyệt nhiều câu chưa có | WeightEditor, PloBar "Đang thiếu", NextAssignmentButton phải làm lại | Placeholder trước; chốt các câu này trước bước 6 (Features) |
| 5 | 360 px: Test bank nhiều cột, sửa trọng số trên điện thoại | Cuộn ngang, nút quá nhỏ, khó bấm | Card dưới 600 px (UX Q8); `--target-min` 24 px; kiểm ở bước 7 bằng DevTools 360 px |

## 6. Sẽ tạo gì sau khi được duyệt (chỉ placeholder)

- **Trang** (`src/app/`): `router.tsx` · `LoginPage` · `ForbiddenPage` · `NotFoundPage` · `lecturer/` LecturerLayout, TestBankPage, UploadCoursePage, ClassResultsPage · `student/` StudentLayout, AssignmentPage, MyPloResultPage.
- **Component** (`src/components/`): `common/` (6 cái ở mục 2) · `lecturer/` (CourseSelect, QuestionTable, QuestionReviewCard, WeightEditor, StatusBadge, ApproveButton, BulkApproveBar, FileDrop, ProgressBar, ClassTable, PloBar) · `student/` (SessionSelect, QuestionCard, AnswerOptions, SubmitBar, PloBars, TraceList, ReadingCard, SourceChip, NextAssignmentButton) · `auth/` (LoginForm, RolePicker, AuthContext).
- Mỗi placeholder chỉ hiện **tên của nó và vai**, không dữ liệu thật, không gọi `api.ts`.
- `src/main.tsx` render router và import **chỉ** `src/styles/tokens.css`; bỏ trang mẫu Vite (`App.tsx`, `App.css`, `index.css`, `assets/`).
