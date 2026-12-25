import { describe, it, expect } from 'vitest'
import { bam32, dauKhoiScratch, thongTinTepTai, nenSoNguyenTep, cauBaoTrung } from './dauTep'

const URL_SB3 = 'https://res.cloudinary.com/x/raw/upload/v1798118226/dpy05dwupde4tzyao4sh.sb3'

describe('dấu tệp', () => {
  it('băm ổn định, nằm trong int 32 bit, khác chuỗi khác số', () => {
    expect(bam32('a')).toBe(0xe40c292c | 0)   // giá trị chuẩn FNV-1a
    expect(bam32('nLTA~7Iglo2{CmpmReeE')).not.toBe(bam32('nLTA~7Iglo2{CmpmReeF'))
  })
  it('chỉ lấy khối lệnh thật: bỏ khối bóng và biến thả rời', () => {
    const p = { targets: [
      { blocks: { k1: { opcode: 'motion_movesteps' }, k2: { opcode: 'math_number', shadow: true }, k3: [12, 'điểm', 'id', 0, 0] } },
      { blocks: { k4: { opcode: 'looks_say', shadow: false } } }, {},
    ] }
    expect(dauKhoiScratch(p)).toEqual([bam32('k1'), bam32('k4')])
    expect(dauKhoiScratch(null)).toEqual([])
  })
  it('đọc mã tệp + lúc tải lên từ đường dẫn', () => {
    expect(thongTinTepTai(URL_SB3)).toEqual({ ma: 'dpy05dwupde4tzyao4sh', luc: '2026-12-24T13:17:06.000Z' })
    expect(thongTinTepTai('https://x.test/bai.py')).toEqual({ ma: null, luc: null })
    expect(thongTinTepTai(null)).toEqual({ ma: null, luc: null })
  })
  it('không so nguyên tệp với code', () => {
    expect(nenSoNguyenTep('a.py')).toBe(false)
    expect(nenSoNguyenTep('a.docx')).toBe(true)
  })
})

describe('câu cảnh báo', () => {
  it.each([
    [{ kieu: 'khoi', ti_le: 100, ten_ban: 'An' }, 'Mọi khối lệnh trùng với bài của An'],
    [{ kieu: 'khoi', ti_le: 62, ten_ban: 'An' }, '62% khối lệnh trùng với bài của An'],
    [{ kieu: 'tep', ti_le: 100, ten_ban: 'An' }, 'Tệp giống hệt bài của An'],
    [{ kieu: 'ten', ten_ban: null }, 'Tên tệp cho thấy tệp này được tải về từ bài của học sinh khác'],
  ])('%o', (t, cau) => expect(cauBaoTrung(t)).toBe(cau))
  it('không trùng → null', () => expect(cauBaoTrung(undefined)).toBeNull())
})
