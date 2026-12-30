// Quy tắc học phí, còn nợ, doanh thu, lương trợ giảng — giữ ĐÚNG cách tính của app điểm danh cũ (repo DIEM_DANH) để số liệu so được với nhau.
//   · Học phí thu trọn tháng: theo mức của lớp, hoặc số tiền sửa riêng cho em trong tháng. Số buổi chỉ để xem, không nhân ra tiền.
//   · Lớp phụ không thu phí: buổi học cộng về lớp chính. Lớp phụ có thu phí: tính riêng.
//   · Còn nợ không lưu ở đâu cả: em có thu phí, đã vào lớp từ tháng đó, mà chưa có dòng "đã đóng" → còn nợ.
// Hàm thuần: không gọi mạng, không giao diện. Tháng 'YYYY-MM', ngày 'YYYY-MM-DD'.
import { xepTheoTenGoi } from './ten.js'

/** app cũ bắt đầu theo dõi khoản nợ từ tháng này */
export const THANG_BAT_DAU = '2026-01'
/** đơn giá 1 buổi dạy khi chưa đặt riêng cho lớp */
export const DON_GIA_MAC_DINH = 100000

/** số tiền để hiện: 500000 → '500.000 đ' */
export const tienVN = so => `${Math.round(Number(so) || 0).toLocaleString('vi-VN')} đ`

/** tháng để hiện: '2026-12' → '12/2026' */
export const thangGon = thang => String(thang || '').split('-').reverse().join('/')

/** tháng cách `thang` n tháng (n âm = lùi) */
export function thangCach(thang, n) {
  const [nam, t] = thang.split('-').map(Number)
  const so = nam * 12 + (t - 1) + n
  return `${Math.floor(so / 12)}-${String(so % 12 + 1).padStart(2, '0')}`
}

/** ngày đầu và ngày cuối của tháng */
export function khoangThang(thang) {
  const [nam, t] = thang.split('-').map(Number)
  return { tu: `${thang}-01`, den: `${thang}-${String(new Date(Date.UTC(nam, t, 0)).getUTCDate()).padStart(2, '0')}` }
}

/** các tháng từ `tu` đến `den`, tính cả 2 đầu (tu > den → rỗng) */
export function cacThang(tu, den) {
  const ds = []
  for (let t = tu; t <= den; t = thangCach(t, 1)) ds.push(t)
  return ds
}

/**
 * Các lớp có buổi học được tính vào học phí của lớp lopId.
 * Lớp không thu phí gộp vào MỘT lớp thu phí: lớp chính; lớp chính không thu phí thì lớp thu phí đầu tiên theo id (để không đếm 2 lần).
 */
export function lopTinhVaoPhi(lopId, dsLop) {
  const thuPhi = dsLop.filter(l => l.thu_phi)
  const nhan = thuPhi.find(l => l.la_chinh) ?? [...thuPhi].sort((a, b) => a.lop_id.localeCompare(b.lop_id))[0]
  return [lopId, ...(nhan?.lop_id === lopId ? dsLop.filter(l => !l.thu_phi).map(l => l.lop_id) : [])]
}

/** số buổi của 1 em tính vào học phí lớp lopId: buổi có mặt + buổi học bù (học bù tính cho lớp gốc) */
export function demBuoi(emId, lopId, { lopCuaEm, coMat, hocBu = [] }) {
  const tinh = new Set(lopTinhVaoPhi(lopId, lopCuaEm.filter(l => l.hoc_sinh_id === emId)))
  return coMat.filter(d => d.hoc_sinh_id === emId && tinh.has(d.lop_id)).length
    + hocBu.filter(b => b.hoc_sinh_id === emId && tinh.has(b.lop_goc_id)).length
}

/** em đã vào lớp trong tháng đó hoặc trước đó chưa */
export const daVaoLop = (vaoLop, thang) => !vaoLop || vaoLop.slice(0, 7) <= thang

/**
 * Danh sách thu phí 1 lớp trong tháng.
 * @param lop { id, hoc_phi } @param dsEm [{ hoc_sinh_id, thu_phi, vao_lop, em: { ten, trang_thai, ghi_chu } }] của lớp
 * @param duLieu { lopCuaEm: mọi dòng dd_hs_lop của các em, coMat, hocBu: trong tháng, hocPhi: dòng đã ghi của lớp trong tháng }
 */
export function bangThuPhi(lop, thang, dsEm, duLieu) {
  return dsEm
    .filter(d => d.thu_phi && d.em.trang_thai !== 'on_leave' && daVaoLop(d.vao_lop, thang))
    .map(d => {
      const p = duLieu.hocPhi.find(x => x.hoc_sinh_id === d.hoc_sinh_id && x.lop_id === lop.id)
      return {
        hoc_sinh_id: d.hoc_sinh_id, lop_id: lop.id, ten: d.em.ten, ghiChuEm: d.em.ghi_chu || '',
        soBuoi: demBuoi(d.hoc_sinh_id, lop.id, duLieu),
        soTien: Number(p?.so_tien ?? lop.hoc_phi ?? 0), suaRieng: !!p && p.trang_thai === 'unpaid',
        daDong: p?.trang_thai === 'paid', ngayDong: p?.ngay_dong || null, ghiChu: p?.ghi_chu || '',
      }
    })
    .sort((a, b) => xepTheoTenGoi(a.ten, b.ten) || a.ten.localeCompare(b.ten, 'vi'))
}

/** tổng của danh sách thu phí: { tong, daDong, chuaDong, tienDaDong, tienChuaDong } */
export function tongThuPhi(bang) {
  const dong = bang.filter(r => r.daDong), chua = bang.filter(r => !r.daDong)
  const cong = ds => ds.reduce((s, r) => s + r.soTien, 0)
  return { tong: bang.length, daDong: dong.length, chuaDong: chua.length, tienDaDong: cong(dong), tienChuaDong: cong(chua) }
}

/**
 * Các khoản còn nợ của những tháng ĐÃ QUA (từ THANG_BAT_DAU đến tháng trước tháng hiện tại), mới nhất trước.
 * Giống app cũ: bỏ lớp đã khoá; em tạm nghỉ vẫn hiện; tính từ tháng vào lớp; số tiền sửa riêng thay mức của lớp.
 * @param dsEmLop [{ hoc_sinh_id, lop_id, thu_phi, vao_lop, em: { ten, ghi_chu }, lop: { ten, hoc_phi, trang_thai } }]
 * @param hocPhi [{ hoc_sinh_id, lop_id, thang, trang_thai, so_tien }]
 */
export function khoanNo(dsEmLop, hocPhi, thangNay) {
  const khoa = (e, l, t) => `${e}|${l}|${t}`
  const ghi = new Map(hocPhi.map(p => [khoa(p.hoc_sinh_id, p.lop_id, p.thang), p]))
  const no = []
  for (const thang of cacThang(THANG_BAT_DAU, thangCach(thangNay, -1)).reverse()) {
    for (const d of dsEmLop) {
      if (!d.thu_phi || d.lop.trang_thai === 'locked' || !daVaoLop(d.vao_lop, thang)) continue
      const p = ghi.get(khoa(d.hoc_sinh_id, d.lop_id, thang))
      if (p?.trang_thai === 'paid') continue
      no.push({ hoc_sinh_id: d.hoc_sinh_id, lop_id: d.lop_id, ten: d.em.ten, lop: d.lop.ten, thang,
        soTien: Number(p?.so_tien ?? d.lop.hoc_phi ?? 0), ghiChuEm: d.em.ghi_chu || '' })
    }
  }
  return no
}

/** gom các khoản nợ theo em: [{ id, ten, tong, khoan }], nợ nhiều tiền trước */
export function gomNoTheoEm(no) {
  const em = new Map()
  for (const k of no) {
    if (!em.has(k.hoc_sinh_id)) em.set(k.hoc_sinh_id, { id: k.hoc_sinh_id, ten: k.ten, tong: 0, khoan: [] })
    const e = em.get(k.hoc_sinh_id)
    e.tong += k.soTien
    e.khoan.push(k)
  }
  return [...em.values()].sort((a, b) => b.tong - a.tong || xepTheoTenGoi(a.ten, b.ten))
}

/**
 * Mọi khoản học phí của 1 em, mới nhất trước: khoản đã ghi (cả lớp cũ) + tháng chưa ghi của các lớp đang thu phí, đến hết thangNay.
 * @param em { id, ten, ghi_chu, trang_thai, lop: [{ lop_id, thu_phi, vao_lop }] } @param daGhi dòng dd_hoc_phi của em, kèm lop.ten
 */
export function lichSuHocPhi(em, cacLop, daGhi, thangNay) {
  const chung = { hoc_sinh_id: em.id, ten: em.ten, ghiChuEm: em.ghi_chu || '' }
  const ds = daGhi.map(p => ({ ...chung, lop_id: p.lop_id, lop: p.lop?.ten || '', thang: p.thang, soTien: Number(p.so_tien),
    daDong: p.trang_thai === 'paid', ngayDong: p.ngay_dong, ghiChu: p.ghi_chu || '' }))
  for (const l of em.lop) {
    const lop = cacLop.find(x => x.id === l.lop_id)
    if (!l.thu_phi || !lop || lop.trang_thai === 'locked') continue
    const vao = (l.vao_lop || '').slice(0, 7)
    for (const thang of cacThang(vao > THANG_BAT_DAU ? vao : THANG_BAT_DAU, thangNay)) {
      if (thang === thangNay && em.trang_thai === 'on_leave') continue
      if (!daGhi.some(p => p.lop_id === l.lop_id && p.thang === thang)) ds.push({ ...chung, lop_id: l.lop_id, lop: lop.ten, thang, soTien: Number(lop.hoc_phi || 0), daDong: false, ngayDong: null, ghiChu: '' })
    }
  }
  return ds.sort((a, b) => b.thang.localeCompare(a.thang) || a.lop.localeCompare(b.lop, 'vi'))
}

/** doanh thu theo THÁNG HỌC PHÍ, chia theo lớp: { thang: [...], lop: [{ id, ten, theoThang, tong }], tongThang, tong } — chỉ khoản đã đóng */
export function doanhThuTheoLop(hocPhi, cacLop, tuThang, denThang) {
  const thang = cacThang(tuThang, denThang)
  const lop = cacLop.map(l => ({ id: l.id, ten: l.ten, theoThang: Object.fromEntries(thang.map(t => [t, 0])), tong: 0 }))
  const cua = new Map(lop.map(l => [l.id, l]))
  for (const p of hocPhi) {
    const l = cua.get(p.lop_id)
    if (p.trang_thai !== 'paid' || !l || !(p.thang in l.theoThang)) continue
    l.theoThang[p.thang] += Number(p.so_tien)
    l.tong += Number(p.so_tien)
  }
  const tongThang = Object.fromEntries(thang.map(t => [t, lop.reduce((s, l) => s + l.theoThang[t], 0)]))
  return { thang, lop: lop.filter(l => l.tong > 0), tongThang, tong: lop.reduce((s, l) => s + l.tong, 0) }
}

/** tổng theo quý của 1 năm từ tổng từng tháng: [q1, q2, q3, q4] */
export const tongTheoQuy = (tongThang, nam) => [1, 4, 7, 10].map(dau =>
  [0, 1, 2].reduce((s, i) => s + (tongThang[`${nam}-${String(dau + i).padStart(2, '0')}`] || 0), 0))

/**
 * Bảng lương 1 tháng: số buổi dạy × đơn giá từng lớp.
 * @param buoi [{ tro_giang_id, lop_id, so_buoi }] @param giao [{ tro_giang_id, lop_id, don_gia }]
 * @returns [{ id, ten, lop: [{ id, ten, soBuoi, donGia }], tongBuoi, thanhTien, daTra }] — em nào không có buổi thì không có dòng
 */
export function bangLuong(troGiang, cacLop, buoi, giao, luong) {
  const gia = new Map(giao.map(g => [`${g.tro_giang_id}|${g.lop_id}`, Number(g.don_gia)]))
  return troGiang.map(t => {
    const cua = buoi.filter(b => b.tro_giang_id === t.id)
    const lop = cacLop.filter(l => cua.some(b => b.lop_id === l.id)).map(l => ({
      id: l.id, ten: l.ten, donGia: gia.get(`${t.id}|${l.id}`) ?? DON_GIA_MAC_DINH,
      soBuoi: cua.filter(b => b.lop_id === l.id).reduce((s, b) => s + b.so_buoi, 0),
    }))
    return { id: t.id, ten: t.ten, lop, tongBuoi: lop.reduce((s, l) => s + l.soBuoi, 0),
      thanhTien: lop.reduce((s, l) => s + l.soBuoi * l.donGia, 0), daTra: luong.find(x => x.tro_giang_id === t.id) || null, coDong: cua.length > 0 }
  }).filter(t => t.coDong || t.daTra)
}

/** bấm 1 ô lưới buổi dạy: trống → đi dạy → vắng → trống */
export const doiOBuoiDay = tt => tt === 'present' ? 'absent' : tt === 'absent' ? null : 'present'

/**
 * Lưới buổi dạy đã sửa → dòng cần ghi và cần xoá.
 * @param cu dòng dd_tg_buoi đang có của người đó trong tháng @param sua { 'lopId|ngày': 'present' | 'absent' | null } chỉ các ô đã bấm
 */
export function thayDoiBuoiDay(troGiangId, cu, sua) {
  const ghi = [], xoa = []
  for (const [khoa, tt] of Object.entries(sua)) {
    const [lop_id, ngay] = khoa.split('|')
    const dong = cu.find(b => b.lop_id === lop_id && b.ngay === ngay)
    if ((dong?.trang_thai || null) === tt) continue
    if (tt) ghi.push({ tro_giang_id: troGiangId, lop_id, ngay, trang_thai: tt, so_buoi: tt === 'present' ? 1 : 0 })
    else xoa.push(dong.id)
  }
  return { ghi, xoa }
}
