// Quy tắc điểm danh theo lớp (trợ giảng / giáo viên đánh dấu vắng). Hàm thuần: không gọi mạng, không giao diện.
// Ngày luôn là chuỗi 'YYYY-MM-DD', tháng 'YYYY-MM'; thứ: 1 = thứ Hai … 7 = Chủ nhật (như isodow của Postgres).
import { xepTheoTenGoi } from './ten'

/** tên ngắn của thứ: TEN_THU[1] = 'T2' … TEN_THU[7] = 'CN' */
export const TEN_THU = ['', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

/** ngày hôm nay theo giờ Việt Nam ('YYYY-MM-DD'), không phụ thuộc múi giờ của máy */
export const ngayVN = (luc = new Date()) => new Date(luc.getTime() + 7 * 3600e3).toISOString().slice(0, 10)

/** thứ của 1 ngày: 1 = thứ Hai … 7 = Chủ nhật */
export const thuCuaNgay = ngay => new Date(`${ngay}T00:00:00Z`).getUTCDay() || 7

/** '2026-12-30' → '30/12' (hoặc '30/12/2026' nếu dayDu) */
export function ngayGon(ngay, dayDu = false) {
  if (!ngay) return ''
  const [nam, thang, n] = ngay.split('-')
  return dayDu ? `${n}/${thang}/${nam}` : `${n}/${thang}`
}

/** ngày kèm thứ: '2026-12-30' → 'T4 30/12' */
export const ngayKemThu = ngay => `${TEN_THU[thuCuaNgay(ngay)]} ${ngayGon(ngay)}`

/** lớp nên chọn sẵn cho 1 ngày: lớp có lịch hôm đó và chưa điểm danh → lớp có lịch hôm đó → '' (để người dạy tự chọn, tránh chọn nhầm lớp) */
export function lopNenChon(cacLop, ngay) {
  const thu = thuCuaNgay(ngay)
  const coLich = cacLop.filter(l => l.lich_thu?.includes(thu))
  return (coLich.find(l => !l.da_diem_danh) || coLich[0])?.id || ''
}

/** lớp này có lịch học ngày đó không (lớp chưa khai lịch → coi như có) */
export const coLichNgay = (lop, ngay) => !lop?.lich_thu?.length || lop.lich_thu.includes(thuCuaNgay(ngay))

/** số liệu trang Tổng quan trong ngày: { soLop có lịch, chuaDiemDanh: [tên lớp], attended: lượt có mặt } */
export function lopTrongNgay(cacLop, ngay) {
  const coLich = cacLop.filter(l => l.lich_thu?.includes(thuCuaNgay(ngay)))
  return { soLop: coLich.length, chuaDiemDanh: coLich.filter(l => !l.da_diem_danh).map(l => l.ten), attended: cacLop.reduce((s, l) => s + Number(l.co_mat || 0), 0) }
}

/**
 * Dòng từ máy chủ → danh sách để đánh dấu, xếp theo tên gọi; em hôm nay không có lịch xuống cuối.
 * Buổi chưa ghi: em có lịch mặc định có mặt, em không có lịch để trống. Buổi đã ghi: giữ đúng như đã ghi.
 */
export function dongDeDanhDau(dong) {
  const daGhi = dong.some(d => d.trang_thai)
  return dong
    .map(d => ({ ...d, tt: d.trang_thai || (!daGhi && d.hoc_hom_nay ? 'present' : null) }))
    .sort((a, b) => (b.hoc_hom_nay - a.hoc_hom_nay) || xepTheoTenGoi(a.ten, b.ten) || a.ten.localeCompare(b.ten, 'vi'))
}

/** bấm vào 1 em: có mặt ↔ vắng; em không có lịch hôm đó thì trống → có mặt → trống (không tính vắng) */
export function doiDau(d) {
  if (!d.hoc_hom_nay) return { ...d, tt: d.tt ? null : 'present' }
  return { ...d, tt: d.tt === 'present' ? 'absent' : 'present' }
}

/** đếm nhanh { coMat, vang, chuaGhi } — chuaGhi chỉ tính em có lịch hôm đó */
export const demDau = dong => ({
  coMat: dong.filter(d => d.tt === 'present').length,
  vang: dong.filter(d => d.tt === 'absent').length,
  chuaGhi: dong.filter(d => !d.tt && d.hoc_hom_nay).length,
})

/**
 * Bảng điểm danh cả tháng của 1 lớp từ các dòng máy chủ (dd_diem_danh_thang).
 * @returns { ngay: [ngày có học], em: [{ id, ten, o: { ngày: 'present' | 'absent' }, bu: [{ ngay, lop, choNgay }], coMat, vang, hocBu }] }
 * Buổi vắng đã được bù có dấu trong `daBu: Set<ngày>`.
 */
export function bangThang(dong) {
  const ngay = [...new Set(dong.filter(d => d.loai === 'hoc' && d.ngay).map(d => d.ngay))].sort()
  const em = new Map()
  for (const d of dong) {
    if (!em.has(d.hoc_sinh_id)) em.set(d.hoc_sinh_id, { id: d.hoc_sinh_id, ten: d.ten, o: {}, bu: [], daBu: new Set(), coMat: 0, vang: 0, hocBu: 0 })
    const e = em.get(d.hoc_sinh_id)
    if (!d.ngay) continue
    if (d.loai === 'bu') {
      e.bu.push({ ngay: d.ngay, lop: d.lop_khac, choNgay: d.bu_cho_ngay })
      if (d.bu_cho_ngay) e.daBu.add(d.bu_cho_ngay)
      e.hocBu++
    } else {
      e.o[d.ngay] = d.trang_thai
      if (d.trang_thai === 'present') e.coMat++
      else e.vang++
    }
  }
  return { ngay, em: [...em.values()].sort((a, b) => xepTheoTenGoi(a.ten, b.ten) || a.ten.localeCompare(b.ten, 'vi')) }
}

const LOI = {
  khong_co_quyen_lop: 'Bạn chưa được giao lớp này',
  ngay_chua_toi: 'Chưa tới ngày này',
  lop_da_khoa: 'Lớp đã khoá',
  em_khong_thuoc_lop: 'Có em không thuộc lớp này, hãy tải lại trang',
  em_da_co_trong_lop: 'Em đã có tên trong lớp này, không cần ghi học bù',
  khong_co_buoi_vang: 'Không thấy buổi vắng đã chọn',
  lop_dich_khong_hop_le: 'Lớp chuyển đến không hợp lệ',
  chi_giao_vien: 'Chỉ giáo viên làm được việc này',
}
/** lỗi máy chủ → câu dễ hiểu; lỗi trùng dòng (23505) → nói rõ đã ghi rồi */
export function loiDeHieu(error) {
  if (!error) return ''
  if (error.code === '23505') return 'Đã có dòng này rồi, không ghi trùng'
  return LOI[error.message] || `Lỗi: ${error.message}`
}
