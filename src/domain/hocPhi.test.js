import { describe, it, expect } from 'vitest'
import { thangCach, khoangThang, cacThang, lopTinhVaoPhi, demBuoi, bangThuPhi, tongThuPhi, khoanNo, doanhThuTheoLop, tongTheoQuy, bangLuong, tienVN } from './hocPhi'
import { tienBangChu, tenTepBienLai, dongBienLai } from './bienLai'

describe('tháng', () => {
  it('qua năm, năm nhuận', () => {
    expect(thangCach('2026-12', 1)).toBe('2027-01')
    expect(thangCach('2027-01', -1)).toBe('2026-12')
    expect(khoangThang('2028-02').den).toBe('2028-02-29')
    expect(cacThang('2026-11', '2027-02')).toEqual(['2026-11', '2026-12', '2027-01', '2027-02'])
    expect(cacThang('2027-02', '2027-01')).toEqual([])
  })
})

const L = (lop_id, la_chinh, thu_phi, hoc_sinh_id = 'e') => ({ hoc_sinh_id, lop_id, la_chinh, thu_phi })
describe('em học 2 lớp', () => {
  it('học chia buổi: lớp phụ không thu phí → buổi cộng về lớp chính', () => {
    const ds = [L('A', true, true), L('B', false, false)]
    expect(lopTinhVaoPhi('A', ds)).toEqual(['A', 'B'])
    expect(demBuoi('e', 'A', { lopCuaEm: ds, coMat: [{ hoc_sinh_id: 'e', lop_id: 'A' }, { hoc_sinh_id: 'e', lop_id: 'B' }, { hoc_sinh_id: 'x', lop_id: 'A' }] })).toBe(2)
  })
  it('học đủ 2 lớp: mỗi lớp đếm riêng', () => {
    const ds = [L('A', true, true), L('D', false, true)]
    expect(lopTinhVaoPhi('A', ds)).toEqual(['A'])
    expect(lopTinhVaoPhi('D', ds)).toEqual(['D'])
  })
  it('lớp chính không thu phí → gộp vào lớp thu phí đầu tiên, không đếm 2 lần', () => {
    const ds = [L('C', true, false), L('B', false, true), L('A', false, true)]
    expect(lopTinhVaoPhi('A', ds)).toEqual(['A', 'C'])
    expect(lopTinhVaoPhi('B', ds)).toEqual(['B'])
  })
  it('học bù tính cho lớp gốc, không tính cho lớp đến ngồi', () => {
    const ds = [L('D35', true, true)]
    expect(demBuoi('e', 'D35', { lopCuaEm: ds, coMat: [], hocBu: [{ hoc_sinh_id: 'e', lop_goc_id: 'D35', lop_id: 'D7' }] })).toBe(1)
  })
})

describe('danh sách thu phí', () => {
  const lop = { id: 'A', hoc_phi: 500000 }
  const em = (id, them = {}, h = {}) => ({ hoc_sinh_id: id, lop_id: 'A', la_chinh: true, thu_phi: true, vao_lop: '2026-06-01', em: { ten: id, trang_thai: 'active', ...h }, ...them })
  const ds = [em('An'), em('Bình'), em('Cúc', { vao_lop: '2027-01-02' }), em('Dũng', { thu_phi: false }), em('Em nghỉ', {}, { trang_thai: 'on_leave' }), em('Giang')]
  const bang = bangThuPhi(lop, '2026-12', ds, { lopCuaEm: ds, coMat: [], hocPhi: [
    { hoc_sinh_id: 'An', lop_id: 'A', trang_thai: 'paid', so_tien: '450000', ngay_dong: '2026-12-05' },
    { hoc_sinh_id: 'Bình', lop_id: 'A', trang_thai: 'unpaid', so_tien: 300000 }] })
  it('bỏ em chưa vào lớp, em không thu phí, em tạm nghỉ', () => expect(bang.map(b => b.ten)).toEqual(['An', 'Bình', 'Giang']))
  it('số tiền: đã đóng → sửa riêng → mức của lớp', () => expect(bang.map(b => b.soTien)).toEqual([450000, 300000, 500000]))
  it('tổng', () => expect(tongThuPhi(bang)).toEqual({ tong: 3, daDong: 1, chuaDong: 2, tienDaDong: 450000, tienChuaDong: 800000 }))
})

describe('còn nợ', () => {
  const dong = (them = {}, lop = {}) => ({ hoc_sinh_id: 'e', lop_id: 'A', thu_phi: true, vao_lop: '2026-10-15', em: { ten: 'An' }, lop: { ten: 'A', hoc_phi: 500000, trang_thai: 'active', ...lop }, ...them })
  it('từ tháng vào lớp đến tháng trước, bỏ tháng đã đóng, dùng số sửa riêng', () => {
    const no = khoanNo([dong()], [
      { hoc_sinh_id: 'e', lop_id: 'A', thang: '2026-11', trang_thai: 'paid', so_tien: 500000 },
      { hoc_sinh_id: 'e', lop_id: 'A', thang: '2026-12', trang_thai: 'unpaid', so_tien: 0 }], '2027-01')
    expect(no.map(n => [n.thang, n.soTien])).toEqual([['2026-12', 0], ['2026-10', 500000]])
  })
  it('lớp khoá, lớp không thu phí → không có nợ', () => {
    expect(khoanNo([dong({}, { trang_thai: 'locked' }), dong({ thu_phi: false })], [], '2027-01')).toEqual([])
  })
})

it('doanh thu theo lớp chỉ tính khoản đã đóng', () => {
  const d = doanhThuTheoLop([
    { lop_id: 'A', thang: '2026-12', trang_thai: 'paid', so_tien: 5 }, { lop_id: 'A', thang: '2027-01', trang_thai: 'paid', so_tien: '7' },
    { lop_id: 'A', thang: '2026-12', trang_thai: 'unpaid', so_tien: 100 }, { lop_id: 'A', thang: '2026-10', trang_thai: 'paid', so_tien: 100 },
  ], [{ id: 'A', ten: 'A' }, { id: 'B', ten: 'B' }], '2026-11', '2027-01')
  expect(d.tong).toBe(12)
  expect(d.lop.map(l => l.id)).toEqual(['A'])
  expect(d.tongThang).toEqual({ '2026-11': 0, '2026-12': 5, '2027-01': 7 })
  expect(tongTheoQuy(d.tongThang, 2026)).toEqual([0, 0, 0, 5])
})

it('lương = số buổi × đơn giá từng lớp, lớp chưa đặt giá dùng mặc định', () => {
  const [t, ...khac] = bangLuong([{ id: 't', ten: 'Sơn' }, { id: 'u', ten: 'Vy' }], [{ id: 'A', ten: 'A' }, { id: 'B', ten: 'B' }],
    [{ tro_giang_id: 't', lop_id: 'A', so_buoi: 1 }, { tro_giang_id: 't', lop_id: 'A', so_buoi: 1 }, { tro_giang_id: 't', lop_id: 'B', so_buoi: 1 }, { tro_giang_id: 't', lop_id: 'B', so_buoi: 0 }],
    [{ tro_giang_id: 't', lop_id: 'A', don_gia: '120000' }], [])
  expect(t).toMatchObject({ tongBuoi: 3, thanhTien: 340000, daTra: null })
  expect(khac).toEqual([])
})

describe('biên lai', () => {
  it.each([[0, 'Không đồng'], [500000, 'Năm trăm nghìn đồng'], [450000, 'Bốn trăm năm mươi nghìn đồng'], [1205000, 'Một triệu hai trăm lẻ năm nghìn đồng'],
    [321015, 'Ba trăm hai mươi mốt nghìn không trăm mười lăm đồng'], [2000000, 'Hai triệu đồng']])('%d', (so, chu) => expect(tienBangChu(so)).toBe(chu))
  it('tên tệp không dấu, ghi chú chỉ in khi có', () => {
    expect(tenTepBienLai({ ten: 'Nguyễn Văn Đạt', thang: '2026-12' })).toBe('Bien-lai-Nguyen-Van-Dat-2026-12.png')
    expect(dongBienLai({ ten: 'An', lop: 'A', ghiChu: '' })).toHaveLength(3)
  })
  it('tiền kiểu Việt Nam', () => expect(tienVN('500000')).toBe('500.000 đ'))
})
