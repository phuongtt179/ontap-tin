// Tầng dữ liệu — danh sách lớp để điểm danh, thu phí: dd_lop, dd_hoc_sinh, dd_hs_lop. RLS: CHỈ giáo viên.
// Khác bảng classes / student_enrollments (khoá học, nộp bài): một em ngồi lớp A vẫn có thể học chương trình khác.
import { supabase } from '../lib/supabase'
import { layHet } from './layHet'

const COT_LOP = 'id, ten, mon, lich, lich_thu, hoc_phi, trang_thai, khoa_luc'
const COT_EM = 'id, user_id, ten, dien_thoai, dt_phu_huynh, ghi_chu, trang_thai'

/** mọi lớp chưa xoá (đang mở và đã khoá), xếp theo tên */
export function layLopThuPhi() {
  return supabase.from('dd_lop').select(COT_LOP).is('xoa_luc', null).order('ten').limit(500)
}

/** tên mọi lớp, kể cả lớp đã xoá — cho báo cáo doanh thu cũ */
export function layTenMoiLop() {
  return supabase.from('dd_lop').select('id, ten').order('ten').limit(1000)
}

/** thêm lớp (id rỗng) hoặc sửa lớp */
export function luuLopThuPhi({ id, ...dong }) {
  return id ? supabase.from('dd_lop').update(dong).eq('id', id).select('id') : supabase.from('dd_lop').insert(dong).select('id')
}

/** khoá lớp (ẩn khỏi điểm danh, thu phí) hoặc mở lại */
export function datKhoaLop(id, khoa) {
  return supabase.from('dd_lop').update({ trang_thai: khoa ? 'locked' : 'active', khoa_luc: khoa ? new Date().toISOString() : null }).eq('id', id).select('id')
}

/** xoá lớp: ẩn lớp và gỡ các em khỏi lớp, giữ lịch sử điểm danh + học phí */
export function anLopThuPhi(id) {
  return supabase.rpc('dd_xoa_lop', { p_id: id })
}

/** mọi em chưa nghỉ hẳn, kèm các lớp: { …, lop: [{ lop_id, la_chinh, thu_phi, vao_lop, ngay_hoc }] } */
export function layEmThuPhi() {
  return layHet(() => supabase.from('dd_hoc_sinh').select(`${COT_EM}, lop:dd_hs_lop(lop_id, la_chinh, thu_phi, vao_lop, ngay_hoc)`).is('xoa_luc', null))
}

/** thêm / sửa em cùng các lớp; chuyenLichSu: đổi lớp chính thì chuyển cả điểm danh, học phí cũ sang lớp mới */
export function luuEmThuPhi(em, chuyenLichSu) {
  return supabase.rpc('dd_luu_hoc_sinh', { p: em, p_chuyen_lich_su: !!chuyenLichSu })
}

/** cho em tạm nghỉ (không điểm danh, không thu phí) hoặc đi học lại */
export function datTamNghi(id, nghi) {
  return supabase.from('dd_hoc_sinh').update({ trang_thai: nghi ? 'on_leave' : 'active' }).eq('id', id).select('id')
}

/** em nghỉ hẳn: ẩn khỏi mọi danh sách, giữ lịch sử học phí */
export function anEmThuPhi(id) {
  return supabase.rpc('dd_xoa_hoc_sinh', { p_id: id })
}

/** chuyển nhiều em sang lớp khác, giữ dấu thu phí và lịch sử ở lớp cũ */
export function chuyenLopThuPhi(tuLop, denLop, ids) {
  return supabase.rpc('dd_chuyen_lop', { p_tu: tuLop, p_den: denLop, p_ids: ids })
}
