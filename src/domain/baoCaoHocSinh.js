// Quy tắc báo cáo học tập gửi phụ huynh (components/teacher/StudentReportModal): bài thực hành đánh giá theo MỨC T/H/C
// (Thông tư 27, xem utils/muc.js) — không dùng điểm số (điểm AI chấm nháp chỉ để gợi ý mức cho giáo viên).
// Hàm thuần: không gọi mạng, không giao diện → kiểm tra tự động (baoCaoHocSinh.test.js).
import { mucCua } from '../utils/muc.js'

/** đếm bài thực hành theo mức → { T, H, C, tong } (bài chưa có mức thì bỏ qua) */
export function demTheoMuc(subs = []) {
  const d = { T: 0, H: 0, C: 0, tong: 0 }
  for (const s of subs) {
    const m = mucCua(s)
    if (m) { d[m]++; d.tong++ }
  }
  return d
}

/**
 * Xếp loại tổng quan của báo cáo → 'T' (Hoàn thành tốt) | 'H' (Hoàn thành) | 'C' (Cần cố gắng).
 * Có bài thực hành trong kỳ: hơn 1/3 số bài mức C → C; ngược lại từ một nửa số bài mức T trở lên → T; còn lại → H.
 * Chưa có bài thực hành: theo tỉ lệ bài học đã hoàn thành (từ 80% → T, từ 50% → H, dưới 50% → C).
 */
export function xepLoaiBaoCao(dem, tiLeHoanThanh = 0) {
  if (dem?.tong > 0) {
    if (dem.C * 3 > dem.tong) return 'C'
    return dem.T * 2 >= dem.tong ? 'T' : 'H'
  }
  return tiLeHoanThanh >= 0.8 ? 'T' : tiLeHoanThanh >= 0.5 ? 'H' : 'C'
}

/**
 * Tháng (YYYY-MM) của 1 mốc thời gian theo giờ Việt Nam (UTC+7). Mốc trong cơ sở dữ liệu lưu giờ UTC, nên bài nộp từ
 * 0h đến trước 7h sáng ngày 1 (giờ VN) nếu cắt chuỗi UTC sẽ bị tính sang tháng trước. Mốc rỗng / sai → ''.
 */
export function thangVN(moc) {
  if (!moc) return ''
  const t = new Date(moc).getTime()
  if (Number.isNaN(t)) return ''
  return new Date(t + 7 * 3600 * 1000).toISOString().slice(0, 7)
}

/**
 * Tổng hợp luyện bài ở ngân hàng bài (Python / Scratch — bảng bai_luyen_nop, điểm thang 10) → { soBai, soLan, soBaiDat }.
 * soBai: số bài khác nhau đã nộp · soLan: tổng số lần nộp · soBaiDat: số bài có lần nộp đạt điểm tối đa (10).
 */
export function tongHopLuyenBai(nops = []) {
  const caoNhat = new Map()
  for (const n of nops) caoNhat.set(n.bai_id, Math.max(caoNhat.get(n.bai_id) ?? 0, Number(n.diem) || 0))
  return { soBai: caoNhat.size, soLan: nops.length, soBaiDat: [...caoNhat.values()].filter(d => d >= 10).length }
}

/** nhãn hiển thị của xếp loại báo cáo */
export const NHAN_XEP_LOAI = {
  T: { ten: 'Hoàn thành tốt', cls: 'bg-green-100 text-green-700' },
  H: { ten: 'Hoàn thành', cls: 'bg-blue-100 text-blue-700' },
  C: { ten: 'Cần cố gắng', cls: 'bg-amber-100 text-amber-700' },
}
