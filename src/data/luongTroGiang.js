// Tầng dữ liệu — trợ giảng đi dạy và lương: dd_tro_giang, dd_tg_lop (lớp được giao + đơn giá), dd_tg_buoi, dd_tg_luong. RLS: CHỈ giáo viên.
// Lớp được giao ở đây cũng là lớp trợ giảng điểm danh được (hàm máy chủ dd_duoc_day), nếu đã nối với tài khoản.
import { supabase } from '../lib/supabase'
import { layHet } from './layHet'
import { khoangThang } from '../domain/hocPhi'

/** trợ giảng kèm lớp được giao: { id, user_id, ten, dien_thoai, ghi_chu, giao: [{ lop_id, don_gia }] } */
export function layNguoiDay() {
  return supabase.from('dd_tro_giang').select('id, user_id, ten, dien_thoai, ghi_chu, giao:dd_tg_lop(lop_id, don_gia)').order('ten').limit(200)
}

/** thêm / sửa trợ giảng cùng các lớp được giao và đơn giá */
export function luuNguoiDay(p) {
  return supabase.rpc('dd_luu_tro_giang', { p })
}

/** các buổi dạy trong tháng (mọi trợ giảng) */
export function layBuoiDay(thang) {
  const { tu, den } = khoangThang(thang)
  return layHet(() => supabase.from('dd_tg_buoi').select('id, tro_giang_id, lop_id, ngay, so_buoi, trang_thai').gte('ngay', tu).lte('ngay', den))
}

/** ghi các ô đã đổi của lưới buổi dạy: ghi = dòng thêm / sửa, xoa = id các dòng bỏ. Trả { error } */
export async function luuBuoiDay({ ghi, xoa }) {
  const kq = await Promise.all([
    ghi.length ? supabase.from('dd_tg_buoi').upsert(ghi, { onConflict: 'tro_giang_id,lop_id,ngay' }) : {},
    xoa.length ? supabase.from('dd_tg_buoi').delete().in('id', xoa) : {},
  ])
  return { error: kq.find(r => r.error)?.error || null }
}

/** lương đã trả của tháng */
export function layLuongDaTra(thang) {
  return supabase.from('dd_tg_luong').select('id, tro_giang_id, thang, so_tien, tra_luc').eq('thang', thang).limit(200)
}

/** đánh dấu đã trả lương tháng (trả lại lần nữa → sửa số tiền) */
export function traLuong(troGiangId, thang, soTien) {
  return supabase.from('dd_tg_luong').upsert({ tro_giang_id: troGiangId, thang, so_tien: soTien, tra_luc: new Date().toISOString() }, { onConflict: 'tro_giang_id,thang' })
}

/** bỏ dấu đã trả lương */
export function boTraLuong(id) {
  return supabase.from('dd_tg_luong').delete().eq('id', id)
}
