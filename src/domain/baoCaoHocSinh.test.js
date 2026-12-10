import { describe, it, expect } from 'vitest'
import { demTheoMuc, xepLoaiBaoCao, NHAN_XEP_LOAI, thangVN, tongHopLuyenBai } from './baoCaoHocSinh'

describe('demTheoMuc — đếm bài thực hành theo mức', () => {
  it('dùng mức giáo viên chọn, KHÔNG dùng điểm AI nội bộ', () => {
    // điểm AI 8.5 nhưng giáo viên chốt mức H → tính H
    expect(demTheoMuc([{ muc: 'H', score: 8.5 }, { muc: 'T', score: 5 }])).toEqual({ T: 1, H: 1, C: 0, tong: 2 })
  })
  it('bài cũ chưa có mức thì quy từ điểm; bài chưa chấm bỏ qua', () => {
    expect(demTheoMuc([{ score: 9 }, { score: 6 }, { score: 2 }, { score: null }, {}])).toEqual({ T: 1, H: 1, C: 1, tong: 3 })
  })
})

describe('xepLoaiBaoCao', () => {
  it('đa số T, không nhiều C → Hoàn thành tốt', () => {
    expect(xepLoaiBaoCao({ T: 6, H: 4, C: 1, tong: 11 })).toBe('T')
  })
  it('ít T → Hoàn thành', () => {
    expect(xepLoaiBaoCao({ T: 2, H: 8, C: 1, tong: 11 })).toBe('H')
  })
  it('hơn 1/3 số bài mức C → Cần cố gắng, dù có nhiều T', () => {
    expect(xepLoaiBaoCao({ T: 5, H: 0, C: 4, tong: 9 })).toBe('C')
    expect(xepLoaiBaoCao({ T: 6, H: 0, C: 3, tong: 9 })).toBe('T')   // đúng 1/3 chưa tính là "hơn"
  })
  it('chưa có bài thực hành → theo tỉ lệ bài học hoàn thành', () => {
    expect(xepLoaiBaoCao({ T: 0, H: 0, C: 0, tong: 0 }, 41 / 42)).toBe('T')
    expect(xepLoaiBaoCao(null, 0.6)).toBe('H')
    expect(xepLoaiBaoCao(undefined, 0.2)).toBe('C')
  })
  it('có đủ nhãn cho 3 xếp loại', () => {
    expect(Object.keys(NHAN_XEP_LOAI)).toEqual(['T', 'H', 'C'])
  })
})

describe('thangVN — tháng theo giờ Việt Nam', () => {
  it('bài nộp 6h sáng 1/12 giờ VN (23h 30/11 UTC) thuộc tháng 12', () => {
    expect(thangVN('2026-11-30T23:00:00+00:00')).toBe('2026-12')
  })
  it('sang năm mới: 5h sáng 1/1 giờ VN thuộc tháng 01 năm sau', () => {
    expect(thangVN('2026-12-31T22:00:00Z')).toBe('2027-01')
  })
  it('chuỗi có múi giờ +07 và chuỗi rỗng / sai', () => {
    expect(thangVN('2026-12-01T00:30:00+07:00')).toBe('2026-12')
    expect(thangVN(null)).toBe('')
    expect(thangVN('abc')).toBe('')
  })
})

describe('tongHopLuyenBai — luyện bài ngân hàng', () => {
  it('đếm bài khác nhau, số lần nộp, số bài đạt 10', () => {
    const nops = [{ bai_id: 'a', diem: 5 }, { bai_id: 'a', diem: 10 }, { bai_id: 'b', diem: '7.5' }]
    expect(tongHopLuyenBai(nops)).toMatchObject({ soBai: 2, soLan: 3, soBaiDat: 1 })
    expect(tongHopLuyenBai()).toEqual({ soBai: 0, soLan: 0, soBaiDat: 0, danhSach: [] })
  })
  it('danh sách từng bài: tên, ứng dụng, điểm cao nhất, số lần — giữ thứ tự nộp gần nhất', () => {
    const nops = [
      { bai_id: 'b', diem: 4, bai_luyen: { ten: 'Tổng hai số', ung_dung: 'python' } },
      { bai_id: 'a', diem: 10, bai_luyen: { ten: 'Mèo đi dạo', ung_dung: 'scratch' } },
      { bai_id: 'b', diem: 8, bai_luyen: { ten: 'Tổng hai số', ung_dung: 'python' } },
      { bai_id: 'c', diem: 6 },
    ]
    expect(tongHopLuyenBai(nops).danhSach).toEqual([
      { bai_id: 'b', ten: 'Tổng hai số', ung_dung: 'python', diem: 8, soLan: 2 },
      { bai_id: 'a', ten: 'Mèo đi dạo', ung_dung: 'scratch', diem: 10, soLan: 1 },
      { bai_id: 'c', ten: 'Bài luyện', ung_dung: '', diem: 6, soLan: 1 },
    ])
  })
})
