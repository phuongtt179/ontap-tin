import { describe, it, expect } from 'vitest'
import { CHU_DE_SCRATCH, DANG_SCRATCH, chuDeCuaDang, sapXepBaiScratch, tachTuKiem, tomTatDuAn, datYeuCau, kiemTraDuAn, diemLuyenScratch } from './scratchLuyen'

// project.json thu nhỏ: sân khấu 2 phông nền + 1 biến; mèo 3 trang phục, 2 khối; táo 1 trang phục, 1 danh sách
const DU_AN = {
  targets: [
    { isStage: true, costumes: [{}, {}], variables: { a: ['Điểm', 0] }, lists: {}, sounds: [{}], blocks: {} },
    { isStage: false, name: 'Mèo', costumes: [{}, {}, {}], variables: {}, lists: {}, sounds: [{}],
      blocks: { b1: { opcode: 'event_whenkeypressed' }, b2: { opcode: 'motion_changexby' }, x: [12, 'mảng: khối rời, bỏ qua'] } },
    { isStage: false, name: 'Táo', costumes: [{}], variables: {}, lists: { l: ['DS', []] }, sounds: [], blocks: {} },
  ],
}

describe('chủ đề, dạng bài Scratch', () => {
  it('10 chủ đề, mỗi dạng thuộc đúng một chủ đề, không trùng', () => {
    expect(CHU_DE_SCRATCH).toHaveLength(10)
    expect(new Set(DANG_SCRATCH).size).toBe(DANG_SCRATCH.length)
    for (const d of DANG_SCRATCH) expect(chuDeCuaDang(d)).not.toBe('')
    expect(chuDeCuaDang('S10.2 Vẽ hình theo số đo')).toBe('10. Bút vẽ và khối tự tạo')
    expect(chuDeCuaDang('Xâu')).toBe('')
  })
})

describe('sapXepBaiScratch', () => {
  it('theo số dạng (S2.10 sau S2.9, S10 sau S9), cùng dạng theo tên', () => {
    const ds = [{ dang: 'S10.1 x', ten: 'a' }, { dang: 'S2.10 x', ten: 'a' }, { dang: 'S2.9 x', ten: 'b' }, { dang: 'S2.9 x', ten: 'a' }, { dang: '', ten: 'z' }]
    expect(sapXepBaiScratch(ds).map(b => `${b.dang.split(' ')[0]}${b.ten}`)).toEqual(['S2.9a', 'S2.9b', 'S2.10a', 'S10.1a', 'z'])
  })
})

describe('tachTuKiem', () => {
  it('tách đề và các dòng tự kiểm tra', () => {
    const r = tachTuKiem('Làm mèo chạy.\n\n**Tự kiểm tra:**\n- [ ] Mèo chạy sang phải\n- [ ] Ra mép thì hiện lại bên trái\n')
    expect(r.de).toBe('Làm mèo chạy.')
    expect(r.tuKiem).toEqual(['Mèo chạy sang phải', 'Ra mép thì hiện lại bên trái'])
  })
  it('đề không có phần tự kiểm tra', () => {
    expect(tachTuKiem('Chỉ có đề')).toEqual({ de: 'Chỉ có đề', tuKiem: [] })
  })
})

describe('kiểm tra cấu trúc .sb3', () => {
  it('tóm tắt đúng số nhân vật, trang phục, phông nền, biến, danh sách, âm thanh, khối', () => {
    const t = tomTatDuAn(DU_AN)
    expect({ ...t, khoi: [...t.khoi].sort() }).toEqual({ khoi: ['event_whenkeypressed', 'motion_changexby'], nhanVat: 2, trangPhuc: 3, phongNen: 2, bien: 1, danhSach: 1, amThanh: 2 })
  })
  it('yêu cầu khối: có một trong / có đủ', () => {
    const t = tomTatDuAn(DU_AN)
    expect(datYeuCau(t, { loai: 'khoi', khoi: ['motion_setx', 'motion_changexby'] })).toBe(true)
    expect(datYeuCau(t, { loai: 'khoi_du', khoi: ['event_whenkeypressed', 'motion_setx'] })).toBe(false)
    expect(datYeuCau(t, { loai: 'nhan_vat', toi_thieu: 3 })).toBe(false)
    expect(datYeuCau(t, { loai: 'trang_phuc', toi_thieu: 3 })).toBe(true)
    expect(datYeuCau(t, { loai: 'la' })).toBe(false)
  })
  it('kiemTraDuAn trả kết quả từng yêu cầu; dự án rỗng không lỗi', () => {
    expect(kiemTraDuAn(DU_AN, [{ ten: 'Có 2 nhân vật', yc: { loai: 'nhan_vat', toi_thieu: 2 } }, { ten: 'Có bản sao', yc: { loai: 'khoi', khoi: ['control_create_clone_of'] } }]))
      .toEqual([{ ten: 'Có 2 nhân vật', dat: true }, { ten: 'Có bản sao', dat: false }])
    expect(kiemTraDuAn({}, [{ ten: 'x', yc: { loai: 'nhan_vat' } }])).toEqual([{ ten: 'x', dat: false }])
  })
  it('điểm: máy kiểm + tự tick, đạt hết = 10', () => {
    expect(diemLuyenScratch([{ dat: true }, { dat: true }], [true, true])).toBe(10)
    expect(diemLuyenScratch([{ dat: true }, { dat: false }], [true, false])).toBe(5)
    expect(diemLuyenScratch([], [])).toBe(0)
  })
})
