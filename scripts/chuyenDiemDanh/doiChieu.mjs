// So số liệu app cũ với bản đã chép. Phía cũ cộng thẳng từ bảng gốc (không qua bienDoi.mjs) để lỗi chép không tự che nhau. Hàm thuần.
import { cacThang, khoanNo, demBuoi, thangCach, THANG_BAT_DAU } from '../../src/domain/hocPhi.js'

/** cộng dồn theo khoá: gom(ds, x => 'khoá', x => số) */
function gom(ds, khoa, so = () => 1) {
  const kq = {}
  for (const x of ds) { const k = khoa(x); kq[k] = (kq[k] || 0) + Number(so(x)) }
  return kq
}

/** dạng chung cho 2 phía: tên trường kiểu mới, chỉ các trường cần để so */
const tuCu = cu => ({
  lop: cu.classes.map(l => ({ id: l.id, hoc_phi: l.tuition, trang_thai: l.status, an: !!l.deleted_at })),
  em: cu.students.map(s => ({ id: s.id, an: !!s.deleted_at, nghi: s.status === 'on_leave' })),
  hsLop: cu.student_classes.map(x => ({ hoc_sinh_id: x.student_id, lop_id: x.class_id, la_chinh: x.is_primary, thu_phi: x.charge_fee !== false, vao_lop: String(x.enrolled_at).slice(0, 10) })),
  diemDanh: cu.attendance.map(a => ({ hoc_sinh_id: a.student_id, lop_id: a.class_id, ngay: a.date, trang_thai: a.status })),
  hocPhi: cu.payments.map(p => ({ hoc_sinh_id: p.student_id, lop_id: p.class_id, thang: p.month, so_tien: p.amount, trang_thai: p.status, ngay_dong: p.paid_date })),
  buoi: cu.assistant_sessions.map(b => ({ tg: b.assistant_id, lop: b.class_id, thang: b.date.slice(0, 7), n: b.sessions_count })),
  gia: gom(cu.assistant_classes, g => `${g.assistant_id}|${g.class_id}`, g => g.rate_per_session ?? 100000),
  luong: cu.assistant_payments.map(l => ({ tg: l.assistant_id, thang: l.month, so: l.amount })),
})
const tuMoi = m => ({
  lop: m.dd_lop.map(l => ({ id: l.id, hoc_phi: l.hoc_phi, trang_thai: l.trang_thai, an: !!l.xoa_luc })),
  em: m.dd_hoc_sinh.map(s => ({ id: s.id, an: !!s.xoa_luc, nghi: s.trang_thai === 'on_leave' })),
  hsLop: m.dd_hs_lop, diemDanh: m.dd_diem_danh, hocPhi: m.dd_hoc_phi,
  buoi: m.dd_tg_buoi.map(b => ({ tg: b.tro_giang_id, lop: b.lop_id, thang: b.ngay.slice(0, 7), n: b.so_buoi })),
  gia: gom(m.dd_tg_lop, g => `${g.tro_giang_id}|${g.lop_id}`, g => g.don_gia),
  luong: m.dd_tg_luong.map(l => ({ tg: l.tro_giang_id, thang: l.thang, so: l.so_tien })),
})

/** các bảng số để so: { tên mục: { khoá: số } } */
function tomTat(d, thangNay) {
  const an = new Set([...d.em, ...d.lop].filter(x => x.an).map(x => x.id))
  const lop = new Map(d.lop.map(l => [l.id, l]))
  const hsLop = d.hsLop.filter(x => !an.has(x.hoc_sinh_id) && !an.has(x.lop_id))
  const daDong = d.hocPhi.filter(p => p.trang_thai === 'paid')
  const no = khoanNo(hsLop.map(x => ({ ...x, em: { ten: '' }, lop: { ten: '', ...lop.get(x.lop_id) } })), d.hocPhi, thangNay)
  const soBuoi = {}
  for (const thang of cacThang([thangCach(thangNay, -2), THANG_BAT_DAU].sort()[1], thangNay)) {
    const coMat = d.diemDanh.filter(a => a.trang_thai === 'present' && a.ngay.startsWith(thang))
    for (const x of hsLop.filter(y => y.thu_phi)) soBuoi[`${x.hoc_sinh_id}|${x.lop_id}|${thang}`] = demBuoi(x.hoc_sinh_id, x.lop_id, { lopCuaEm: hsLop, coMat })
  }
  return {
    'Số dòng': { lớp: d.lop.length, 'học sinh': d.em.length, 'điểm danh': d.diemDanh.length, 'học phí': d.hocPhi.length, 'buổi dạy': d.buoi.length, 'lương đã trả': d.luong.length },
    'Em đang học theo lớp': gom(hsLop, x => x.lop_id),
    'Em tạm nghỉ, đã xoá': { 'tạm nghỉ': d.em.filter(e => e.nghi).length, 'đã xoá': d.em.filter(e => e.an).length },
    'Điểm danh theo lớp, tháng': gom(d.diemDanh, a => `${a.lop_id}|${a.ngay.slice(0, 7)}|${a.trang_thai}`),
    'Doanh thu theo lớp, tháng học phí': gom(daDong, p => `${p.lop_id}|${p.thang}`, p => p.so_tien),
    'Tiền nhận theo tháng đóng': gom(daDong, p => String(p.ngay_dong).slice(0, 7), p => p.so_tien),
    'Còn nợ từng em': gom(no, k => `${k.hoc_sinh_id}|${k.lop_id}|${k.thang}`, k => k.soTien),
    'Số buổi 3 tháng gần nhất': soBuoi,
    'Buổi dạy theo tháng': gom(d.buoi, b => `${b.tg}|${b.lop}|${b.thang}`, b => b.n),
    'Lương tính theo tháng': gom(d.buoi, b => `${b.tg}|${b.thang}`, b => b.n * (d.gia[`${b.tg}|${b.lop}`] ?? 100000)),
    'Lương đã trả': gom(d.luong, l => `${l.tg}|${l.thang}`, l => l.so),
  }
}

/** @returns [{ muc, tong: [cũ, mới], lech: [{ khoa, cu, moi }] }] — mọi mục lech rỗng là khớp */
export function doiChieu(cu, moi, thangNay) {
  const a = tomTat(tuCu(cu), thangNay), b = tomTat(tuMoi(moi), thangNay)
  const cong = o => Object.values(o).reduce((s, v) => s + v, 0)
  return Object.keys(a).map(muc => ({
    muc, tong: [cong(a[muc]), cong(b[muc])],
    lech: [...new Set([...Object.keys(a[muc]), ...Object.keys(b[muc])])]
      .filter(k => (a[muc][k] ?? null) !== (b[muc][k] ?? null)).map(k => ({ khoa: k, cu: a[muc][k] ?? null, moi: b[muc][k] ?? null })),
  }))
}
