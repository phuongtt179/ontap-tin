// Tầng dữ liệu — học phí: dd_hoc_phi (mỗi em, mỗi lớp, mỗi tháng 1 dòng) + dữ liệu để tính số buổi, còn nợ. RLS: CHỈ giáo viên.
import { supabase } from '../lib/supabase'
import { layHet } from './layHet'
import { khoangThang, THANG_BAT_DAU } from '../domain/hocPhi'

const loiDau = kq => kq.find(r => r.error)?.error || null

/** buổi có mặt + học bù trong tháng của các em, và mọi lớp của các em — để đếm buổi (domain/hocPhi.demBuoi) */
async function layBuoiCuaCacEm(ids, thang) {
  if (!ids.length) return { data: { lopCuaEm: [], coMat: [], hocBu: [] }, error: null }
  const { tu, den } = khoangThang(thang)
  const kq = await Promise.all([
    layHet(() => supabase.from('dd_hs_lop').select('id, hoc_sinh_id, lop_id, la_chinh, thu_phi').in('hoc_sinh_id', ids)),
    layHet(() => supabase.from('dd_diem_danh').select('id, hoc_sinh_id, lop_id').in('hoc_sinh_id', ids).eq('trang_thai', 'present').gte('ngay', tu).lte('ngay', den)),
    layHet(() => supabase.from('dd_hoc_bu').select('id, hoc_sinh_id, lop_goc_id').in('hoc_sinh_id', ids).gte('ngay', tu).lte('ngay', den)),
  ])
  return { error: loiDau(kq), data: { lopCuaEm: kq[0].data, coMat: kq[1].data, hocBu: kq[2].data } }
}

/** đủ dữ liệu cho domain/hocPhi.bangThuPhi của 1 lớp trong tháng → { data: { dsEm, duLieu }, error } */
export async function layThuPhiCuaLop(lopId, thang) {
  const [em, phi] = await Promise.all([
    supabase.from('dd_hs_lop').select('hoc_sinh_id, thu_phi, vao_lop, em:dd_hoc_sinh(ten, trang_thai, ghi_chu)').eq('lop_id', lopId).eq('thu_phi', true).limit(1000),
    supabase.from('dd_hoc_phi').select('hoc_sinh_id, lop_id, so_tien, trang_thai, ngay_dong, ghi_chu').eq('lop_id', lopId).eq('thang', thang).limit(1000),
  ])
  if (em.error || phi.error) return { data: null, error: em.error || phi.error }
  const buoi = await layBuoiCuaCacEm(em.data.map(e => e.hoc_sinh_id), thang)
  return buoi.error ? { data: null, error: buoi.error } : { data: { dsEm: em.data, duLieu: { ...buoi.data, hocPhi: phi.data } }, error: null }
}

/** ghi học phí 1 em 1 tháng (thêm hoặc sửa). ngayDong null → giữ là CHƯA đóng, chỉ đổi số tiền */
export function luuHocPhi({ emId, lopId, thang, soTien, soBuoi, ngayDong, ghiChu }) {
  return supabase.from('dd_hoc_phi').upsert({
    hoc_sinh_id: emId, lop_id: lopId, thang, so_tien: soTien, ngay_dong: ngayDong || null,
    ...(soBuoi != null && { so_buoi: soBuoi }),   // không biết số buổi (tab Còn nợ) → giữ số đã ghi
    trang_thai: ngayDong ? 'paid' : 'unpaid', ghi_chu: ghiChu?.trim() || null, sua_luc: new Date().toISOString(),
  }, { onConflict: 'hoc_sinh_id,lop_id,thang' }).select('id')
}

/** mọi khoản học phí của 1 em, kèm tên lớp (cả lớp đã xoá) */
export function layHocPhiCuaEm(emId) {
  return supabase.from('dd_hoc_phi').select('lop_id, thang, trang_thai, so_tien, ngay_dong, ghi_chu, lop:dd_lop(ten)').eq('hoc_sinh_id', emId).order('thang', { ascending: false }).limit(1000)
}

/** đủ dữ liệu cho domain/hocPhi.khoanNo và doanhThuTheoLop: mọi dòng học phí từ THANG_BAT_DAU + các em đang có thu phí */
export async function layTongHopHocPhi() {
  const kq = await Promise.all([
    layHet(() => supabase.from('dd_hs_lop').select('id, hoc_sinh_id, lop_id, thu_phi, vao_lop, em:dd_hoc_sinh(ten, trang_thai, ghi_chu), lop:dd_lop(ten, hoc_phi, trang_thai)').eq('thu_phi', true)),
    layHet(() => supabase.from('dd_hoc_phi').select('id, hoc_sinh_id, lop_id, thang, trang_thai, so_tien').gte('thang', THANG_BAT_DAU)),
  ])
  return { data: { dsEmLop: kq[0].data, hocPhi: kq[1].data }, error: loiDau(kq) }
}

/** các khoản đã thu theo NGÀY ĐÓNG trong tháng (đối chiếu tiền mặt / chuyển khoản) */
export function layKhoanDaThu(thang) {
  const { tu, den } = khoangThang(thang)
  return layHet(() => supabase.from('dd_hoc_phi')
    .select('id, thang, so_tien, ngay_dong, ghi_chu, em:dd_hoc_sinh(ten), lop:dd_lop(ten)')
    .eq('trang_thai', 'paid').gte('ngay_dong', tu).lte('ngay_dong', den))
}
