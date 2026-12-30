// Quy tắc danh sách lớp để điểm danh, thu phí (dd_lop, dd_hs_lop): form thêm / sửa em, xếp danh sách. Hàm thuần.
import { xepTheoTenGoi } from './ten'

/** đặt lớp thứ i làm lớp chính (mỗi em đúng 1 lớp chính, lớp chính luôn thu phí); lớp chính cũ giữ dấu thu phí để không tự nhiên mất tiền */
export const doiLopChinh = (dsLop, i) => dsLop.map((l, j) => ({ ...l, la_chinh: j === i, thu_phi: j === i || l.thu_phi }))

/** bỏ lớp thứ i; bỏ đúng lớp chính thì lớp đầu còn lại thành lớp chính */
export function boLop(dsLop, i) {
  const con = dsLop.filter((_, j) => j !== i)
  return con.length && !con.some(l => l.la_chinh) ? doiLopChinh(con, 0) : con
}

/** lỗi của form em ('' = lưu được) */
export function loiEm({ ten, lop }) {
  if (!ten.trim()) return 'Chưa nhập họ tên'
  if (lop.some(l => !l.lop_id)) return 'Có dòng chưa chọn lớp'
  if (new Set(lop.map(l => l.lop_id)).size !== lop.length) return 'Một lớp bị chọn hai lần'
  return ''
}

/** form → dữ liệu cho hàm máy chủ dd_luu_hoc_sinh */
export const emDeLuu = (id, f) => ({
  id: id || null, ten: f.ten.trim(), user_id: f.user_id || null, dien_thoai: f.dien_thoai, dt_phu_huynh: f.dt_phu_huynh, ghi_chu: f.ghi_chu,
  lop: f.lop.map(l => ({ lop_id: l.lop_id, la_chinh: !!l.la_chinh, thu_phi: !!(l.la_chinh || l.thu_phi), vao_lop: l.vao_lop || null, ngay_hoc: l.ngay_hoc?.length ? l.ngay_hoc : null })),
})

/** các em của 1 lớp ('' = mọi em, 'chua' = chưa có lớp), xếp theo tên gọi; em tạm nghỉ xuống cuối */
export const emCuaLop = (cacEm, lopId) => cacEm
  .filter(e => !lopId || (lopId === 'chua' ? !e.lop.length : e.lop.some(l => l.lop_id === lopId)))
  .sort((a, b) => (a.trang_thai === 'on_leave') - (b.trang_thai === 'on_leave') || xepTheoTenGoi(a.ten, b.ten) || a.ten.localeCompare(b.ten, 'vi'))
