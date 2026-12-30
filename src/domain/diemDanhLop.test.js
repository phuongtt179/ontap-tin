import { describe, it, expect } from 'vitest'
import { ngayVN, thuCuaNgay, ngayGon, ngayKemThu, lopNenChon, coLichNgay, dongDeDanhDau, doiDau, demDau, bangThang, loiDeHieu } from './diemDanhLop'

describe('ngày theo giờ Việt Nam', () => {
  it('23h30 UTC đã là ngày hôm sau ở Việt Nam', () => {
    expect(ngayVN(new Date('2026-12-30T16:59:00Z'))).toBe('2026-12-30')
    expect(ngayVN(new Date('2026-12-30T17:00:00Z'))).toBe('2026-12-31')
  })
  it('thứ: 30/12/2026 là thứ Tư, 3/1/2027 là Chủ nhật', () => {
    expect(thuCuaNgay('2026-12-30')).toBe(3)
    expect(thuCuaNgay('2027-01-03')).toBe(7)
    expect(ngayKemThu('2026-12-30')).toBe('T4 30/12')
    expect(ngayGon('2026-12-30', true)).toBe('30/12/2026')
  })
})

describe('chọn sẵn lớp', () => {
  const lop = [{ id: 'A', lich_thu: [6, 7] }, { id: 'D7', lich_thu: [6, 7], da_diem_danh: true }, { id: 'B', lich_thu: [3, 5] }]
  it('lớp có lịch hôm đó và chưa điểm danh', () => {
    expect(lopNenChon(lop, '2026-12-30')).toBe('B')
    expect(lopNenChon([lop[1], lop[0]], '2027-01-02')).toBe('A')
  })
  it('không lớp nào có lịch → không chọn hộ', () => expect(lopNenChon(lop, '2026-12-28')).toBe(''))
  it('báo ngày không có lịch', () => {
    expect(coLichNgay(lop[0], '2026-12-29')).toBe(false)
    expect(coLichNgay({ lich_thu: [] }, '2026-12-29')).toBe(true)
  })
})

describe('đánh dấu', () => {
  const dong = [
    { hoc_sinh_id: 1, ten: 'Phan Thử Tên', hoc_hom_nay: false, trang_thai: null },
    { hoc_sinh_id: 2, ten: 'Trần Văn Bình', hoc_hom_nay: true, trang_thai: null },
    { hoc_sinh_id: 3, ten: 'Lê An', hoc_hom_nay: true, trang_thai: null },
  ]
  it('buổi mới: em có lịch mặc định có mặt; em không có lịch để trống, ở cuối', () => {
    expect(dongDeDanhDau(dong).map(d => [d.hoc_sinh_id, d.tt])).toEqual([[3, 'present'], [2, 'present'], [1, null]])
  })
  it('buổi đã ghi: em mới thêm sau không tự thành có mặt', () => {
    const da = dong.map(d => d.hoc_sinh_id === 3 ? { ...d, trang_thai: 'absent' } : d)
    expect(dongDeDanhDau(da).map(d => d.tt)).toEqual(['absent', null, null])
    expect(demDau(dongDeDanhDau(da))).toEqual({ coMat: 0, vang: 1, chuaGhi: 1 })
  })
  it('em không có lịch hôm đó không bao giờ thành vắng', () => {
    const a = doiDau({ hoc_hom_nay: false, tt: null })
    expect(a.tt).toBe('present')
    expect(doiDau(a).tt).toBe(null)
    expect(doiDau({ hoc_hom_nay: true, tt: 'present' }).tt).toBe('absent')
  })
})

it('bảng tháng: vắng đã bù vẫn là vắng, học bù đếm riêng', () => {
  const b = bangThang([
    { hoc_sinh_id: 1, ten: 'An', ngay: '2027-01-05', trang_thai: 'absent', loai: 'hoc' },
    { hoc_sinh_id: 1, ten: 'An', ngay: '2027-01-07', trang_thai: 'present', loai: 'hoc' },
    { hoc_sinh_id: 1, ten: 'An', ngay: '2027-01-09', trang_thai: 'present', loai: 'bu', lop_khac: 'D7CN', bu_cho_ngay: '2027-01-05' },
    { hoc_sinh_id: 2, ten: 'Bình', ngay: null, trang_thai: null, loai: 'hoc' },
  ])
  expect(b.ngay).toEqual(['2027-01-05', '2027-01-07'])
  expect(b.em[0]).toMatchObject({ coMat: 1, vang: 1, hocBu: 1 })
  expect(b.em[0].daBu.has('2027-01-05')).toBe(true)
  expect(b.em[1]).toMatchObject({ ten: 'Bình', coMat: 0, vang: 0 })
})

it('lỗi máy chủ thành câu dễ hiểu', () => {
  expect(loiDeHieu({ message: 'khong_co_quyen_lop' })).toBe('Bạn chưa được giao lớp này')
  expect(loiDeHieu({ code: '23505', message: 'x' })).toContain('Đã có')
  expect(loiDeHieu({ message: 'lạ' })).toBe('Lỗi: lạ')
})
