// Đổi dữ liệu app điểm danh cũ → bảng dd_*. Dữ liệu bịa, không có học sinh thật.
import { describe, it, expect } from 'vitest'
import { bienDoi, loiTepNoi, sqlChep, thuTuLich } from '../scripts/chuyenDiemDanh/bienDoi.mjs'
import { doiChieu } from '../scripts/chuyenDiemDanh/doiChieu.mjs'
import { duLieuCuGia, noiGia } from './sql/duLieuCuGia'

describe('chuyển dữ liệu app điểm danh cũ', () => {
  it('đọc ngày học từ chữ lịch (đủ các kiểu đang có ở app cũ)', () => {
    const thu = { '7-cn: 19h-20h30': [6, 7], '4-6: 19h': [3, 5], '3-5': [2, 4], '3-5: 17H30-19H': [2, 4], '4-6 (17h30-19h)': [3, 5], '2,4,6': [1, 3, 5], '2-4-6': [1, 3, 5],
      'thứ 3-5:19h-20h30': [2, 4], 'thứ 7-cn: 9h-10h30': [6, 7], '3-5: 17h3--19h': [2, 4], '19h-20h': [], '': [] }
    for (const [lich, kq] of Object.entries(thu)) expect([lich, thuTuLich(lich)]).toEqual([lich, kq])
  })
  it('giữ id gốc, sửa tên, nối tài khoản, ngày học riêng, bỏ xếp lớp của em đã xoá', () => {
    const cu = duLieuCuGia(), moi = bienDoi(cu, noiGia)
    expect(moi.dd_hoc_sinh.map(e => [e.id.slice(-2), e.ten, !!e.user_id])).toEqual([['21', "Tên Đúng D'An", true], ['22', 'Lê Bình', false], ['23', 'Em Đã Xoá', false]])
    expect(moi.dd_hs_lop).toHaveLength(cu.student_classes.length - 1)
    expect(moi.dd_hs_lop[0]).toMatchObject({ la_chinh: true, thu_phi: true, ngay_hoc: [6], vao_lop: '2026-01-10' })
    expect(moi.dd_tg_buoi.map(b => b.trang_thai)).toEqual(['present', 'absent'])
  })
  it('tệp nối sai → báo, không chép', () => {
    expect(loiTepNoi(duLieuCuGia(), noiGia)).toEqual([])
    const [a, b] = duLieuCuGia().students
    expect(loiTepNoi(duLieuCuGia(), { hocSinh: { la: 'x', [a.id]: 'u', [b.id]: 'u' } })).toHaveLength(2)
  })
  it('SQL: một giao dịch, dừng khi đích đã có dữ liệu, chỉ --lam-lai mới xoá', () => {
    const sql = sqlChep(bienDoi(duLieuCuGia()))
    expect(sql).toMatch(/^begin;[\s\S]*commit;\n$/)
    expect(sql).toContain('bang_dich_da_co_du_lieu')
    expect(sql).not.toContain('truncate')
    expect(sqlChep(bienDoi(duLieuCuGia()), { lamLai: true })).toContain('truncate')
  })
  it('đối chiếu: khớp hết khi chép đúng, chỉ ra chỗ lệch khi sai tiền hoặc mất dòng', () => {
    const cu = duLieuCuGia(), moi = bienDoi(cu, noiGia)
    expect(doiChieu(cu, moi, '2026-03').flatMap(m => m.lech)).toEqual([])
    const sai = structuredClone(moi)
    sai.dd_hoc_phi[0].so_tien += 1000
    sai.dd_diem_danh.pop()
    const lech = doiChieu(cu, sai, '2026-03').filter(m => m.lech.length).map(m => m.muc)
    expect(lech).toEqual(expect.arrayContaining(['Doanh thu theo lớp, tháng học phí', 'Tiền nhận theo tháng đóng', 'Số dòng', 'Điểm danh theo lớp, tháng']))
    const khongThu = structuredClone(moi)
    khongThu.dd_hs_lop[0].thu_phi = false
    expect(doiChieu(cu, khongThu, '2026-03').find(m => m.muc === 'Còn nợ từng em').lech.length).toBeGreaterThan(0)
  })
})
