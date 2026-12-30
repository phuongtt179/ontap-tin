// Số liệu tab Tổng quan của trang Học phí. Đếm theo KHOẢN (1 em học 2 lớp thu phí = 2 khoản) để khớp với tab Theo lớp.
// Hàm thuần: không gọi mạng, không giao diện.
import { bangThuPhi, tongThuPhi, tongTheoQuy, cacThang, THANG_BAT_DAU } from './hocPhi.js'

/**
 * Tình hình thu của 1 tháng. Đã thu = mọi khoản đã đóng của tháng (kể cả em đã nghỉ sau khi đóng); chưa thu = các em đang học còn thiếu.
 * @param dsEmLop, hocPhi như data/hocPhi.layTongHopHocPhi @returns { soLop, soEm, daDong, chuaDong, tienDaDong, tienChuaDong, phanTram }
 */
export function tinhHinhThu(dsEmLop, hocPhi, thang) {
  const cuaThang = hocPhi.filter(p => p.thang === thang)
  const theoLop = new Map()
  for (const d of dsEmLop) if (d.lop.trang_thai === 'active') theoLop.set(d.lop_id, [...(theoLop.get(d.lop_id) || []), d])
  const bang = [...theoLop].flatMap(([id, ds]) => bangThuPhi({ id, hoc_phi: ds[0].lop.hoc_phi }, thang, ds, { lopCuaEm: [], coMat: [], hocPhi: cuaThang }))
  const { chuaDong, tienChuaDong } = tongThuPhi(bang)
  const dong = cuaThang.filter(p => p.trang_thai === 'paid')
  const tienDaDong = dong.reduce((s, p) => s + Number(p.so_tien), 0)
  return { soLop: theoLop.size, soEm: new Set(bang.map(b => b.hoc_sinh_id)).size, daDong: dong.length, chuaDong, tienDaDong, tienChuaDong,
    phanTram: tienDaDong + tienChuaDong ? Math.round(tienDaDong / (tienDaDong + tienChuaDong) * 100) : 0 }
}

/** doanh thu từng năm (theo tháng học phí, chỉ khoản đã đóng), năm mới nhất trước: [{ nam, tong, quy: [4 số], thang: [{ thang, tien }] }] */
export function doanhThuTheoNam(hocPhi, thangNay) {
  const tongThang = {}
  for (const p of hocPhi) if (p.trang_thai === 'paid' && p.thang >= THANG_BAT_DAU) tongThang[p.thang] = (tongThang[p.thang] || 0) + Number(p.so_tien)
  const cacNam = new Set([...Object.keys(tongThang), thangNay].map(t => Number(t.slice(0, 4))))
  return [...cacNam].sort((a, b) => b - a).map(nam => {
    const thang = cacThang(`${nam}-01`, `${nam}-12`).map(t => ({ thang: t, tien: tongThang[t] || 0 }))
    return { nam, tong: thang.reduce((s, t) => s + t.tien, 0), quy: tongTheoQuy(tongThang, nam), thang }
  })
}
