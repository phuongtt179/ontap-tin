import { describe, it, expect } from 'vitest'
import { tinhHinhThu, doanhThuTheoNam } from './tongQuanHocPhi'

const dong = (em, lop, them = {}, h = {}) => ({ hoc_sinh_id: em, lop_id: lop, thu_phi: true, vao_lop: '2026-06-01', em: { ten: em, trang_thai: 'active', ...h }, lop: { ten: lop, hoc_phi: 500000, trang_thai: 'active' }, ...them })
const phi = (em, lop, so_tien, trang_thai = 'paid', thang = '2026-12') => ({ hoc_sinh_id: em, lop_id: lop, thang, trang_thai, so_tien })

describe('tinhHinhThu', () => {
  it('em học 2 lớp = 2 khoản, dùng số sửa riêng, bỏ em tạm nghỉ / chưa vào lớp / lớp khoá', () => {
    const ds = [dong('An', 'A'), dong('An', 'B'), dong('Bình', 'A'), dong('Chi', 'A', {}, { trang_thai: 'on_leave' }), dong('Dũng', 'A', { vao_lop: '2027-01-02' }),
      dong('Em', 'K', { lop: { ten: 'K', hoc_phi: 9, trang_thai: 'locked' } })]
    const kq = tinhHinhThu(ds, [phi('An', 'A', '450000'), phi('An', 'B', 300000, 'unpaid'), phi('An', 'A', 1, 'paid', '2026-11')], '2026-12')
    expect(kq).toEqual({ soLop: 2, soEm: 2, daDong: 1, chuaDong: 2, tienDaDong: 450000, tienChuaDong: 800000, phanTram: 36 })
  })
  it('em đóng rồi nghỉ vẫn tính vào đã thu; chưa có gì → 0%', () => {
    expect(tinhHinhThu([], [phi('X', 'A', 500000)], '2026-12')).toMatchObject({ daDong: 1, tienDaDong: 500000, chuaDong: 0, phanTram: 100 })
    expect(tinhHinhThu([], [], '2026-12').phanTram).toBe(0)
  })
})

it('doanhThuTheoNam: năm mới trước, có quý và tháng, bỏ khoản chưa đóng', () => {
  const kq = doanhThuTheoNam([phi('a', 'A', '100', 'paid', '2026-03'), phi('a', 'A', 50, 'paid', '2026-12'), phi('a', 'A', 9, 'unpaid', '2026-12')], '2027-01')
  expect(kq.map(n => [n.nam, n.tong])).toEqual([[2027, 0], [2026, 150]])
  expect(kq[1].quy).toEqual([100, 0, 0, 50])
  expect(kq[1].thang[2]).toEqual({ thang: '2026-03', tien: 100 })
})
