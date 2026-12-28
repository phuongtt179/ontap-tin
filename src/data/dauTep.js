// Tầng dữ liệu — bảng bai_nop_dau_tep (dấu tệp bài nộp, để báo nộp trùng). Chỉ giáo viên / trợ giảng đọc ghi được (RLS).
import { supabase } from '../lib/supabase'
import { kemHoTen } from './tenHocSinh'

/** bài nộp chưa có dấu tệp: các bài `ids` trước, rồi bài khác cùng khoá (hàm máy chủ bai_thieu_dau_tep) */
export function layBaiThieuDauTep(ids, grade, so) {
  return supabase.rpc('bai_thieu_dau_tep', { p_ids: ids, p_grade: grade, p_so: so })
}

/** lưu dấu tệp vừa tính; tệp đã có dấu (người khác tính trước) thì bỏ qua */
export function luuDauTep(dong) {
  return supabase.from('bai_nop_dau_tep').upsert(dong, { onConflict: 'file_url', ignoreDuplicates: true })
}

/** các bài trong `ids` trùng tệp với bạn khác (hàm máy chủ tim_bai_trung) → [{ submission_id, kieu, ti_le, ten_ban, ten_bai, luc }] */
export function timBaiTrung(ids) {
  return kemHoTen(supabase.rpc('tim_bai_trung', { p_ids: ids }), (t, tenCua) => ({ ...t, ten_ban: tenCua(t.ban_id, t.ten_ban) }))
}
