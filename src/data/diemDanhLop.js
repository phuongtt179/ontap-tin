// Tầng dữ liệu — điểm danh theo lớp + học bù, qua các hàm máy chủ dd_* (sql/2026-12-30_neon_diem_danh_hoc_phi.sql).
// Máy chủ tự kiểm tra: giáo viên mọi lớp, trợ giảng chỉ lớp được giao. Trợ giảng KHÔNG đọc thẳng được bảng dd_*.
import { supabase } from '../lib/supabase'
import { layHet } from './layHet'

/** mọi lượt điểm danh của 1 ngày ở tất cả các lớp (chỉ giáo viên đọc được) */
export function layDiemDanhNgay(ngay) {
  return layHet(() => supabase.from('dd_diem_danh').select('id, trang_thai').eq('ngay', ngay))
}

/** các lớp người đang đăng nhập điểm danh được: { id, ten, mon, lich, lich_thu, da_diem_danh, co_mat } (2 cột cuối của ngày đó) */
export function layLopDiemDanh(ngay) {
  return supabase.rpc('dd_lop_cua_toi', { p_ngay: ngay })
}

/** danh sách em của lớp trong 1 ngày: { hoc_sinh_id, ten, hoc_hom_nay, trang_thai, ghi_chu, da_bu_ngay } */
export function layBangDiemDanh(lopId, ngay) {
  return supabase.rpc('dd_bang_diem_danh', { p_lop: lopId, p_ngay: ngay })
}

/** lưu cả buổi; dong = [{ id, tt: 'present' | 'absent' | null, ghi_chu }] */
export function luuDiemDanh(lopId, ngay, dong) {
  return supabase.rpc('dd_luu_diem_danh', { p_lop: lopId, p_ngay: ngay, p_dong: dong })
}

/** xoá điểm danh cả buổi (chọn nhầm lớp / ngày); lượt học bù giữ lại */
export function xoaBuoiDiemDanh(lopId, ngay) {
  return supabase.rpc('dd_xoa_diem_danh', { p_lop: lopId, p_ngay: ngay })
}

/** các dòng điểm danh + học bù cả tháng của lớp → đưa vào domain/diemDanhLop.bangThang */
export function layDiemDanhThang(lopId, thang) {
  return supabase.rpc('dd_diem_danh_thang', { p_lop: lopId, p_thang: thang }).limit(20000)
}

// ───────── học bù ─────────

/** các em đến học bù ở buổi này của lớp */
export function layHocBuCuaBuoi(lopId, ngay) {
  return supabase.rpc('dd_hoc_bu_cua_buoi', { p_lop: lopId, p_ngay: ngay })
}

/** các em đang học lớp khác, có thể đến lớp này học bù: { hoc_sinh_id, ten, lop_goc_id, lop_goc } */
export function layEmCoTheBu(lopId) {
  return supabase.rpc('dd_hs_co_the_bu', { p_lop: lopId }).limit(5000)
}

/** các buổi vắng chưa bù của em ở lớp gốc (90 ngày gần nhất) */
export function layBuoiVangChuaBu(lopId, emId, lopGocId) {
  return supabase.rpc('dd_buoi_vang', { p_lop: lopId, p_hoc_sinh: emId, p_lop_goc: lopGocId })
}

/** ghi 1 lượt học bù; buChoNgay null = chưa rõ bù buổi nào */
export function themHocBu({ lopId, ngay, emId, lopGocId, buChoNgay, ghiChu }) {
  return supabase.rpc('dd_them_hoc_bu', { p_lop: lopId, p_ngay: ngay, p_hoc_sinh: emId, p_lop_goc: lopGocId, p_bu_cho: buChoNgay || null, p_ghi_chu: ghiChu || null })
}

/** bỏ 1 lượt học bù ghi nhầm */
export function boHocBu(id) {
  return supabase.rpc('dd_bo_hoc_bu', { p_id: id })
}
