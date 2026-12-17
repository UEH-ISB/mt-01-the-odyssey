// Dữ liệu giả lập cho bản nháp MT-01. Không có tên hay dữ liệu sinh viên thật.
import type { Ulo, Question, Section, Status } from './types'

export const COURSE = { id: 'BUS2051', name: 'Phân tích dữ liệu kinh doanh' }

// ULO = chuẩn đầu ra học phần, lấy từ syllabus mẫu data/de-cuong/BUS2051-phan-tich-du-lieu.md (file ghi CLO1–CLO5).
// Giữ nguyên văn, kể cả động từ khó đo ("hiểu", "nắm được", "biết được") — PRD §9 dòng 13.
export const ULOS: Ulo[] = [
  { id: 'ULO1', text: 'Hiểu các khái niệm cơ bản về dữ liệu và phân tích dữ liệu' },
  { id: 'ULO2', text: 'Nắm được quy trình làm sạch dữ liệu' },
  { id: 'ULO3', text: 'Vận dụng được thống kê mô tả để tóm tắt một bộ dữ liệu kinh doanh' },
  { id: 'ULO4', text: 'Thiết kế được một biểu đồ trực quan phù hợp với loại dữ liệu cho trước' },
  { id: 'ULO5', text: 'Biết được vai trò của đạo đức trong sử dụng dữ liệu' },
]

// Bản nháp: mỗi chương ứng một session, kho đề của chương là nơi rút assignment (PRD §9 dòng 17 chưa chốt).
export const SESSIONS = [
  { id: 1, title: 'Dữ liệu và kiểu dữ liệu' },
  { id: 2, title: 'Làm sạch dữ liệu' },
  { id: 3, title: 'Thống kê mô tả và biểu đồ' },
]

export const SECTIONS: Section[] = [
  { id: '1.1', session: 1, title: 'Dữ liệu trong kinh doanh', where: 'Bài giảng tuần 1 · Mục 1.1', excerpt: 'Mỗi dòng của bảng là một đơn vị quan sát. Dữ liệu sơ cấp do doanh nghiệp tự thu thập; dữ liệu thứ cấp do bên khác thu thập cho mục đích khác.' },
  { id: '1.2', session: 1, title: 'Kiểu dữ liệu và thang đo', where: 'Bài giảng tuần 1 · Mục 1.2', excerpt: 'Thang đo quyết định phép tính nào có nghĩa: biến định danh chỉ đếm được tần suất, biến tỷ lệ mới tính được trung bình và tỷ số.' },
  { id: '1.3', session: 1, title: 'Đạo đức khi dùng dữ liệu', where: 'Bài giảng tuần 1 · Mục 1.3', excerpt: 'Dữ liệu cá nhân chỉ được dùng đúng mục đích đã xin phép và phải ẩn danh trước khi chia sẻ.' },
  { id: '2.1', session: 2, title: 'Xử lý giá trị thiếu', where: 'Bài giảng tuần 2 · Mục 2.1', excerpt: 'Với phân phối lệch, điền trung vị ít làm méo dữ liệu hơn điền trung bình. Xoá dòng làm mất mẫu và có thể gây lệch.' },
  { id: '2.2', session: 2, title: 'Trùng lặp, ngoại lai và định dạng', where: 'Bài giảng tuần 2 · Mục 2.2', excerpt: 'Giá trị nằm ngoài khoảng Q1 − 1,5·IQR đến Q3 + 1,5·IQR được coi là ngoại lai; kiểm tra nguồn nhập trước khi quyết định giữ hay bỏ.' },
  { id: '2.3', session: 2, title: 'Ghi lại quy trình làm sạch', where: 'Bài giảng tuần 2 · Mục 2.3', excerpt: 'Mỗi bước làm sạch ghi rõ: làm gì, vì sao, bao nhiêu dòng bị ảnh hưởng — để người khác tái lập được.' },
  { id: '3.1', session: 3, title: 'Trung bình, trung vị và mode', where: 'Bài giảng tuần 3 · Mục 3.1', excerpt: 'Trung vị bền với giá trị ngoại lai; mode dùng được cho cả biến định danh.' },
  { id: '3.2', session: 3, title: 'Đo độ phân tán', where: 'Bài giảng tuần 3 · Mục 3.2', excerpt: 'Độ lệch chuẩn đo mức phân tán quanh trung bình; IQR = Q3 − Q1 và không bị ngoại lai chi phối.' },
  { id: '3.3', session: 3, title: 'Chọn biểu đồ', where: 'Bài giảng tuần 3 · Mục 3.3', excerpt: 'So sánh giữa các nhóm dùng biểu đồ cột; xu hướng theo thời gian dùng biểu đồ đường. Tiêu đề nên nói thẳng kết luận.' },
]

const q = (
  id: string, text: string, options: string[], answer: number,
  ulos: Record<string, number>, source: string | null, status: Status = 'APPROVED',
): Question => ({ id, session: Number(id[0]), text, options, answer, ulos, source, status })

export const QUESTIONS: Question[] = [
  // Session 1 — đã duyệt đủ 10 câu, sinh viên mẫu đã nộp
  q('1.1', 'Bảng đơn hàng có mỗi dòng là một đơn. "Đơn vị quan sát" của bảng là gì?', ['Khách hàng', 'Đơn hàng', 'Sản phẩm', 'Chi nhánh'], 1, { ULO1: 1 }, '1.1'),
  q('1.2', 'Biến nào sau đây là biến định danh (nominal)?', ['Mã chi nhánh', 'Doanh thu', 'Số lượng bán', 'Điểm hài lòng 1–5'], 0, { ULO1: 1 }, '1.2'),
  q('1.3', 'Điểm hài lòng từ 1 đến 5 sao thuộc thang đo nào?', ['Định danh', 'Khoảng', 'Thứ bậc', 'Tỷ lệ'], 2, { ULO1: 0.6, ULO3: 0.4 }, '1.2'),
  q('1.4', 'Phép tính nào có nghĩa với biến "mã bưu điện"?', ['Trung bình', 'Tổng', 'Độ lệch chuẩn', 'Đếm tần suất'], 3, { ULO3: 1 }, '1.2'),
  q('1.5', 'Muốn so sánh doanh thu trung bình giữa các chi nhánh, cột doanh thu phải ở kiểu dữ liệu nào?', ['Văn bản', 'Số', 'Ngày', 'Logic'], 1, { ULO3: 1 }, '1.2'),
  q('1.6', 'Dùng số điện thoại khách hàng cho một chiến dịch khác khi chưa xin phép là vi phạm nguyên tắc nào?', ['Tối thiểu hoá dữ liệu', 'Sao lưu định kỳ', 'Đồng thuận và đúng mục đích', 'Chính xác'], 2, { ULO5: 1 }, '1.3'),
  q('1.7', 'Trước khi chia sẻ bảng lương cho nhóm phân tích, cần làm gì trước?', ['Ẩn danh thông tin cá nhân', 'Sắp xếp theo lương', 'Đổi sang PDF', 'Thêm biểu đồ'], 0, { ULO5: 0.7, ULO1: 0.3 }, '1.3'),
  q('1.8', 'Thuật ngữ "outlier" trong báo cáo tiếng Anh tương ứng với khái niệm nào?', ['Giá trị thiếu', 'Giá trị trung bình', 'Biến phụ thuộc', 'Giá trị ngoại lai'], 3, { ULO2: 1 }, null),
  q('1.9', 'Nguồn nào là dữ liệu sơ cấp của doanh nghiệp?', ['Báo cáo ngành của bên thứ ba', 'Khảo sát khách hàng do công ty tự thực hiện', 'Số liệu của cơ quan thống kê', 'Bài báo'], 1, { ULO3: 0.6, ULO1: 0.4 }, '1.1'),
  q('1.10', 'Cách nào giúp đồng nghiệp nước ngoài hiểu đúng cột "DT_T3"?', ['Giữ nguyên tên cột', 'Đổi màu cột', 'Thêm data dictionary song ngữ mô tả cột', 'Ẩn cột'], 2, { ULO2: 0.5, ULO3: 0.5 }, '1.2'),
  // Session 2 — 10 câu đã duyệt, 2 câu chờ duyệt
  q('2.1', 'Cột thu nhập thiếu 3% và phân phối lệch phải. Cách điền nào hợp lý nhất?', ['Trung bình', 'Số 0', 'Trung vị', 'Giá trị lớn nhất'], 2, { ULO2: 1 }, '2.1'),
  q('2.2', 'Xoá mọi dòng có ô trống mang rủi ro gì?', ['Mất mẫu và có thể gây lệch', 'Tăng số dòng', 'Đổi kiểu dữ liệu', 'Không có rủi ro'], 0, { ULO1: 0.5, ULO2: 0.5 }, '2.1'),
  q('2.3', 'Hai dòng có cùng mã đơn và cùng nội dung. Đây là vấn đề gì?', ['Ngoại lai', 'Trùng lặp', 'Giá trị thiếu', 'Sai kiểu dữ liệu'], 1, { ULO1: 1 }, '2.2'),
  q('2.4', 'Quy tắc IQR coi một giá trị là ngoại lai khi nó nằm ngoài khoảng nào?', ['Trung bình ± 1', 'Min đến Max', 'Q1 đến Q3', 'Q1 − 1,5·IQR đến Q3 + 1,5·IQR'], 3, { ULO2: 1 }, '2.2'),
  q('2.5', 'Một đơn hàng 2 tỷ trong khi các đơn khác dưới 50 triệu. Việc đầu tiên nên làm là gì?', ['Xoá ngay', 'Kiểm tra lại nguồn nhập', 'Thay bằng trung bình', 'Bỏ qua'], 1, { ULO2: 0.6, ULO5: 0.4 }, '2.2'),
  q('2.6', 'Vì sao nên ghi lại từng bước làm sạch dữ liệu?', ['Để file nặng hơn', 'Để tăng số dòng', 'Để người khác tái lập và kiểm tra được', 'Không cần thiết'], 2, { ULO5: 1 }, '2.3'),
  q('2.7', '"TP.HCM", "HCM" và "Ho Chi Minh" trong cùng một cột là vấn đề gì?', ['Không nhất quán định dạng', 'Ngoại lai', 'Giá trị thiếu', 'Trùng dòng'], 0, { ULO1: 1 }, '2.2'),
  q('2.8', 'Cột ngày lẫn "dd/mm/yyyy" và "mm/dd/yyyy". Hệ quả dễ xảy ra nhất là gì?', ['File nặng hơn', 'Mất cột', 'Không ảnh hưởng', 'Phân tích theo thời gian bị sai'], 3, { ULO2: 0.7, ULO1: 0.3 }, '2.2'),
  q('2.9', 'Điền giá trị thiếu bằng trung bình làm thay đổi đại lượng nào rõ nhất?', ['Số dòng giảm', 'Độ phân tán giảm', 'Trung vị tăng gấp đôi', 'Kiểu dữ liệu'], 1, { ULO2: 1 }, '2.1'),
  q('2.10', 'Viết ghi chú làm sạch cho báo cáo tiếng Anh, câu nào rõ nhất?', ['"Fixed data"', '"Data ok"', '"Replaced 12 missing income values with the median"', '"Cleaned"'], 2, { ULO2: 1 }, '2.3'),
  q('2.11', 'Khi nào nên giữ lại một giá trị ngoại lai?', ['Khi nó là quan sát thật và có ý nghĩa kinh doanh', 'Luôn xoá', 'Khi file nhỏ', 'Không bao giờ'], 0, { ULO2: 0.7, ULO5: 0.3 }, '2.2', 'PENDING'),
  q('2.12', 'Bản ghi quy trình làm sạch nên có những gì?', ['Chỉ tên người làm', 'Bước làm, lý do, số dòng bị ảnh hưởng', 'Chỉ ngày thực hiện', 'Màu của ô'], 1, { ULO5: 0.5, ULO2: 0.5 }, '2.3', 'PENDING'),
  // Session 3 — AI vừa sinh, cả 10 câu chờ duyệt
  q('3.1', 'Dữ liệu lương có vài giá trị rất cao. Thước đo trung tâm nào đại diện tốt hơn?', ['Trung bình', 'Trung vị', 'Mode', 'Giá trị lớn nhất'], 1, { ULO3: 1 }, '3.1', 'PENDING'),
  q('3.2', 'Mode là thước đo duy nhất dùng được cho loại biến nào?', ['Định danh', 'Tỷ lệ', 'Khoảng', 'Liên tục'], 0, { ULO3: 0.6, ULO1: 0.4 }, '3.1', 'PENDING'),
  q('3.3', 'Độ lệch chuẩn đo điều gì?', ['Vị trí trung tâm', 'Số quan sát', 'Mức phân tán quanh trung bình', 'Giá trị lớn nhất'], 2, { ULO3: 1 }, '3.2', 'PENDING'),
  q('3.4', 'Hai chi nhánh có cùng doanh thu trung bình, A có độ lệch chuẩn lớn hơn. Kết luận nào đúng?', ['A ổn định hơn', 'A bán nhiều hơn', 'Không kết luận được gì', 'Doanh thu của A biến động hơn'], 3, { ULO3: 1 }, '3.2', 'PENDING'),
  q('3.5', 'So sánh doanh thu của 4 chi nhánh trong một quý nên dùng biểu đồ nào?', ['Biểu đồ tròn', 'Biểu đồ cột', 'Biểu đồ phân tán', 'Biểu đồ đường'], 1, { ULO4: 1 }, '3.3', 'PENDING'),
  q('3.6', 'Xem xu hướng doanh thu trong 24 tháng nên dùng biểu đồ nào?', ['Biểu đồ cột chồng', 'Biểu đồ tròn', 'Biểu đồ đường', 'Biểu đồ hộp'], 2, { ULO4: 1 }, '3.3', 'PENDING'),
  q('3.7', 'Biểu đồ hộp (boxplot) cho thấy trực tiếp điều gì?', ['Trung vị, tứ phân vị và ngoại lai', 'Trung bình và tổng', 'Tần suất từng giá trị', 'Tương quan giữa hai biến'], 0, { ULO4: 0.5, ULO3: 0.5 }, '3.2', 'PENDING'),
  q('3.8', 'Trục tung không bắt đầu từ 0 trên biểu đồ cột có thể gây ra điều gì?', ['Mất dữ liệu', 'Sai đơn vị', 'Không ảnh hưởng', 'Phóng đại chênh lệch'], 3, { ULO4: 0.6, ULO5: 0.4 }, '3.3', 'PENDING'),
  q('3.9', 'Khoảng tứ phân vị (IQR) bằng gì?', ['Max − Min', 'Q3 − Q1', 'Q2 − Q1', 'Trung bình − Trung vị'], 1, { ULO3: 1 }, '3.2', 'PENDING'),
  q('3.10', 'Tiêu đề biểu đồ nào truyền đạt tốt nhất cho ban giám đốc?', ['"Biểu đồ 1"', '"Doanh thu"', '"Doanh thu Q3 tăng 12% nhờ chi nhánh miền Tây"', '"Số liệu"'], 2, { ULO4: 1 }, '3.3', 'PENDING'),
]

/** Bài nộp có sẵn của sinh viên mẫu cho Session 1: sai câu 1.4, 1.5, 1.8, 1.9. */
export const SEED_ANSWERS: Record<string, number> = {
  '1.1': 1, '1.2': 0, '1.3': 2, '1.4': 0, '1.5': 0, '1.6': 2, '1.7': 0, '1.8': 0, '1.9': 0, '1.10': 2,
}

/** Bản nháp: ?demo=bu thêm một assignment bù đã nộp để xem màn hình tiến độ. Sai 1.5 và 1.8. */
export const DEMO_BU_ANSWERS: Record<string, number> = {
  '1.3': 2, '1.4': 3, '1.5': 0, '1.8': 0, '1.9': 1, '2.1': 2, '2.4': 3, '2.8': 3, '2.9': 1, '2.10': 2,
}

/**
 * Lớp giả lập (tên giả). Mỗi sinh viên ghi câu làm SAI theo session; câu còn lại của session coi như đúng.
 * Mức đạt của lớp được TÍNH từ đây bằng cùng công thức với sinh viên, không gõ tay con số.
 * bu, read: số assignment bù đã nộp và đã tick "đọc xong" chưa — chỉ là nhãn, chưa tính vào mức đạt.
 */
export const CLASS_STUDENTS = [
  { id: 'sv01', name: 'Nguyễn An', wrong: { 1: ['1.4', '1.5', '1.8', '1.9'] }, bu: 0, read: false },
  { id: 'sv02', name: 'Trần Bình', wrong: { 1: ['1.3', '1.8'], 2: ['2.4', '2.9', '2.10'] }, bu: 1, read: true },
  { id: 'sv03', name: 'Lê Chi', wrong: { 1: ['1.4', '1.5'], 2: ['2.1'] }, bu: 1, read: true },
  { id: 'sv04', name: 'Phạm Dũng', wrong: { 1: ['1.4', '1.6', '1.8', '1.9', '1.10'], 2: ['2.1', '2.4', '2.5', '2.9'] }, bu: 0, read: false },
  { id: 'sv05', name: 'Hoàng Giang', wrong: { 1: ['1.8'], 2: ['2.8'] }, bu: 0, read: false },
  { id: 'sv06', name: 'Vũ Hạnh', wrong: { 1: ['1.5', '1.8', '1.10'], 2: ['2.2', '2.4', '2.9', '2.10'] }, bu: 2, read: true },
] as { id: string; name: string; wrong: Record<number, string[]>; bu: number; read: boolean }[]

/** Bản nháp: thời gian làm một assignment. PRD §9 dòng 16 CHƯA chốt — giao diện hiện nhãn "chưa chốt". */
export const DRAFT_MINUTES = 15

/**
 * Ngưỡng tạm để bản nháp chạy được. de-bai.md "Cần chốt" câu 1 CHƯA chốt con số này —
 * giao diện không hiện con số, chỉ hiện nhãn "chưa chốt".
 */
export const DRAFT_MISSING_BELOW = 0.5
