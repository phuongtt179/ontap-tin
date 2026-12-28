import { describe, it, expect } from 'vitest'
import { sinhMa, cheTenTrongTenTep } from './maHocSinh'

describe('sinhMa', () => {
  it('đúng dạng, không trùng nhau, không trùng mã đã có', () => {
    const daCo = new Set(sinhMa(200))
    const moi = sinhMa(200, daCo)
    expect(new Set(moi).size).toBe(200)
    expect(moi.every(m => /^hs\d{4}$/.test(m) && !daCo.has(m))).toBe(true)
  })
  it('hết mã → báo lỗi thay vì lặp mãi', () => {
    expect(() => sinhMa(2, new Set(), () => 0.5)).toThrow('Hết mã')
  })
})

describe('cheTenTrongTenTep', () => {
  const che = (tep, ten = 'Nguyễn Văn An') => cheTenTrongTenTep(tep, ten, 'hs1234')
  it.each([
    ['NguyenVanAn_Bai1.pptx', 'hs1234_Bai1.pptx'],
    ['Nguyễn Văn An - bài 1.docx', 'hs1234 - bài 1.docx'],
    ['bai1_nguyen_van_an.sb3', 'bai1_hs1234.sb3'],
    ['VanAn_BTH.pptx', 'hs1234_BTH.pptx'],
    ['an - bai 1.sb3', 'hs1234 - bai 1.sb3'],
    ['Bai 2 An.sb3', 'Bai 2 hs1234.sb3'],
    ['Nguyễn Văn An.docx'.normalize('NFD'), 'hs1234.docx'],
  ])('%s → %s', (vao, ra) => expect(che(vao)).toBe(ra))
  it.each(['Scratch Project.sb3', 'ban do.pptx', 'đồ án 1.pptx', 'banh.sb3', 'bai_an1b2c3d4e5f6g7h8i9j0.sb3'])('giữ nguyên %s', t => expect(che(t)).toBe(t))
  it('thiếu tên / mã / tệp → giữ nguyên', () => {
    expect(cheTenTrongTenTep('a.sb3', '', 'hs1234')).toBe('a.sb3')
    expect(cheTenTrongTenTep('An.sb3', 'An', '')).toBe('An.sb3')
    expect(cheTenTrongTenTep('', 'An', 'hs1234')).toBe('')
  })
})
