// Ghép họ tên từ bảng nối vào kết quả Neon: bật / tắt công tắc, bảng nối lỗi, đổi người đăng nhập.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const goi = vi.fn()
vi.mock('../lib/apiFetch', () => ({ apiFetch: (...a) => goi(...a) }))
const tra = (ds, ok = true) => ({ ok, json: async () => (ok ? { ds } : { error: 'no_config' }) })
const nap = async bat => { vi.resetModules(); vi.stubEnv('VITE_BANG_NOI', bat); return import('./tenHocSinh') }
const gan = (p, tenCua) => ({ ...p, full_name: tenCua(p.id, p.full_name) })
const neon = data => Promise.resolve({ data, error: null })
beforeEach(() => goi.mockReset())
afterEach(() => vi.unstubAllEnvs())

describe('kemHoTen', () => {
  it('tắt công tắc → trả đúng truy vấn gốc, không gọi bảng nối', async () => {
    const m = await nap('')
    const q = neon([{ id: 'a', full_name: 'cũ' }])
    expect(await m.kemHoTen(q, gan)).toBe(await q)
    expect(goi).not.toHaveBeenCalled()
  })
  it('bật → điền họ tên, em chưa có trong bảng giữ nguyên, xếp lại theo tên, chỉ tải bảng 1 lần', async () => {
    const m = await nap('1')
    goi.mockResolvedValue(tra([{ id: 'a', ma: 'hs1', ten: 'Chi' }, { id: 'b', ma: 'hs2', ten: 'An' }]))
    const xep = (x, y) => x.full_name.localeCompare(y.full_name)
    const kq = await m.kemHoTen(neon([{ id: 'a', full_name: 'hs1' }, { id: 'b', full_name: 'hs2' }, { id: 'c', full_name: 'hs3' }]), gan, xep)
    expect(kq.data.map(d => d.full_name)).toEqual(['An', 'Chi', 'hs3'])
    await m.kemHoTen(neon([]), gan)
    expect(goi).toHaveBeenCalledTimes(1)
  })
  it('bảng nối lỗi → vẫn trả dữ liệu Neon, lần sau thử lại', async () => {
    const m = await nap('1')
    goi.mockResolvedValue(tra([], false))
    expect((await m.kemHoTen(neon([{ id: 'a', full_name: 'hs1' }]), gan)).data[0].full_name).toBe('hs1')
    await m.kemHoTen(neon([{ id: 'a' }]), gan)
    expect(goi).toHaveBeenCalledTimes(2)
  })
  it('Neon lỗi → giữ nguyên lỗi', async () => {
    const m = await nap('1')
    goi.mockResolvedValue(tra([]))
    const loi = { data: null, error: { message: 'x' } }
    expect(await m.kemHoTen(Promise.resolve(loi), gan)).toBe(loi)
  })
})

describe('kemTenCuaToi + cheTenTep', () => {
  const hoSo = (id, role = 'student') => neon({ id, role, full_name: 'hs1' })
  it('học sinh thấy tên mình, tên tệp nộp được thay bằng mã', async () => {
    const m = await nap('1')
    goi.mockResolvedValue(tra([{ id: 'a', ma: 'hs1234', ten: 'Nguyễn Văn An' }]))
    expect((await m.kemTenCuaToi('a', hoSo('a'))).data.full_name).toBe('Nguyễn Văn An')
    const tep = m.cheTenTep(new File(['noi dung'], 'NguyenVanAn_1.sb3'))
    expect(tep.name).toBe('hs1234_1.sb3')
    expect(await tep.text()).toBe('noi dung')
  })
  it('đổi người đăng nhập trên cùng tab → bỏ bộ nhớ của người trước', async () => {
    const m = await nap('1')
    goi.mockResolvedValueOnce(tra([{ id: 'a', ma: 'hs1234', ten: 'An' }]))
    await m.kemTenCuaToi('a', hoSo('a'))
    goi.mockResolvedValueOnce(tra([]))
    expect((await m.kemTenCuaToi('b', hoSo('b'))).data.full_name).toBe('hs1')
    expect(m.cheTenTep(new File([''], 'An.sb3')).name).toBe('An.sb3')
  })
  it('giáo viên giữ nguyên hồ sơ và tên tệp', async () => {
    const m = await nap('1')
    expect((await m.kemTenCuaToi('g', hoSo('g', 'teacher'))).data.full_name).toBe('hs1')
    expect(m.cheTenTep(new File([''], 'An.sb3')).name).toBe('An.sb3')
  })
})
