// Dữ liệu BỊA theo đúng dạng app điểm danh cũ — cho tests/chuyenDiemDanh.test.js và thử cả quy trình chép trên Postgres cục bộ.
const id = n => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const luc = '2026-01-10T18:30:00+00:00'
const [A, B, CU] = [11, 12, 13].map(id), [AN, BINH, XOA] = [21, 22, 23].map(id), TG = id(31)

/** 3 lớp (1 đã khoá), 3 em (1 đã xoá, 1 học hai lớp mà lớp phụ không thu), điểm danh, học phí, lương */
export const duLieuCuGia = () => ({
  classes: [
    { id: A, name: 'Lớp A ', subject: 'python', schedule: '7-cn: 19h', tuition: 500000, status: 'active', locked_at: null, deleted_at: null, created_at: luc },
    { id: B, name: 'Lớp B', subject: null, schedule: '3-5', tuition: 400000, status: 'active', locked_at: null, deleted_at: null, created_at: luc },
    { id: CU, name: 'Lớp cũ', subject: 'tin', schedule: '', tuition: 300000, status: 'locked', locked_at: '2026-02-01T00:00:00', deleted_at: null, created_at: luc }],
  students: [
    { id: AN, name: 'Tên Sai', phone: '', parent_phone: '000', note: null, status: 'active', deleted_at: null, created_at: luc },
    { id: BINH, name: 'Lê  Bình', phone: null, parent_phone: null, note: "ghi 'nháy'", status: 'on_leave', deleted_at: null, created_at: luc },
    { id: XOA, name: 'Em Đã Xoá', phone: null, parent_phone: null, note: null, status: 'active', deleted_at: luc, created_at: luc }],
  student_classes: [
    { id: id(41), student_id: AN, class_id: A, is_primary: true, charge_fee: true, enrolled_at: luc },
    { id: id(42), student_id: AN, class_id: B, is_primary: false, charge_fee: false, enrolled_at: luc },
    { id: id(43), student_id: BINH, class_id: B, is_primary: true, charge_fee: null, enrolled_at: '2026-02-01T00:00:00+00:00' },
    { id: id(44), student_id: XOA, class_id: A, is_primary: true, charge_fee: true, enrolled_at: luc }],
  attendance: [
    { id: id(51), student_id: AN, class_id: A, date: '2026-02-07', status: 'present', note: null, updated_at: luc },
    { id: id(52), student_id: AN, class_id: B, date: '2026-02-10', status: 'present', note: null, updated_at: luc },
    { id: id(53), student_id: BINH, class_id: B, date: '2026-02-10', status: 'absent', note: 'ốm', updated_at: luc }],
  payments: [
    { id: id(61), student_id: AN, class_id: A, month: '2026-01', amount: 500000, sessions: 4, paid_date: '2026-01-15', status: 'paid', note: 'CK', updated_at: luc },
    { id: id(62), student_id: AN, class_id: A, month: '2026-02', amount: 250000, sessions: null, paid_date: null, status: 'unpaid', note: null, updated_at: luc },
    { id: id(63), student_id: XOA, class_id: CU, month: '2026-01', amount: 300000, sessions: 8, paid_date: '2026-02-01', status: 'paid', note: null, updated_at: luc }],
  assistants: [{ id: TG, name: 'Người Dạy', phone: null, note: null, created_at: luc }],
  assistant_classes: [{ id: id(71), assistant_id: TG, class_id: A, rate_per_session: 120000 }],
  assistant_sessions: [
    { id: id(81), assistant_id: TG, class_id: A, date: '2026-02-07', sessions_count: 1, status: null, note: null },
    { id: id(82), assistant_id: TG, class_id: A, date: '2026-02-08', sessions_count: 0, status: 'absent', note: null }],
  assistant_payments: [{ id: id(91), assistant_id: TG, month: '2026-02', amount: 120000, note: null, paid_at: luc }],
})

/** tệp nối giả: AN nối tài khoản học sinh id 3, sửa tên, chỉ học thứ Bảy */
export const noiGia = { hocSinh: { [AN]: id(3) }, suaTen: { [AN]: "Tên Đúng D'An" }, ngayHoc: [{ hocSinh: AN, lop: A, thu: [6] }] }
