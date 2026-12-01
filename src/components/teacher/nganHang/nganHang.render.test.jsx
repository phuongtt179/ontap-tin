// Dựng thử ngân hàng bài + luyện bài (không gọi DB: dữ liệu tải trong useEffect, không chạy khi dựng).
import { describe, it, expect, vi } from 'vitest'
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../../lib/supabase', () => ({ supabase: { from: () => { throw new Error('không gọi DB khi dựng thử') } } }))
vi.mock('../../../context/AuthContext', () => ({ useAuth: () => ({ canDelete: true, user: { id: 'gv' } }) }))
vi.mock('../../../context/SelectedGradeContext', () => ({ useSelectedGradeContext: () => ({ selectedGrade: 'PYTHON A NÂNG CAO' }) }))
vi.mock('../../../hooks/useGrades', () => ({ useGrades: () => ({ grades: ['PYTHON A NÂNG CAO', 'PYTHON A LUYỆN THI'] }) }))

import NganHangPage from '../../../pages/teacher/NganHangPage'
import LuyenBaiPage from '../../../pages/student/LuyenBaiPage'
import BaiNganHangModal from './BaiNganHangModal'
import ChonBaiNganHang from './ChonBaiNganHang'
import LocBaiNganHang from './LocBaiNganHang'
import LamBaiLuyen from '../../student/luyenBai/LamBaiLuyen'
import LamBaiScratch from '../../student/luyenBai/LamBaiScratch'
import DanhSachScratch from '../../student/luyenBai/DanhSachScratch'
import KhungCodePython from '../../student/KhungCodePython'
import { LOC_TRONG } from '../../../domain/nganHang'

const khong = () => {}

describe('ngân hàng bài + luyện bài', () => {
  it('trang Ngân hàng bài (giáo viên) đang tải', () => {
    const h = renderToString(<MemoryRouter><NganHangPage /></MemoryRouter>)
    expect(h).toContain('Ngân hàng bài')
    expect(h).toContain('Mở cho khoá')
  })
  it('thêm bài mới: đủ ô dạng, độ khó, test, lời giải, mở cho khoá', () => {
    const h = renderToString(<BaiNganHangModal id={null} onClose={khong} onDone={khong} />)
    for (const chu of ['Dạng bài', 'Độ khó', 'Test chấm tự động', 'Lời giải mẫu', 'PYTHON A LUYỆN THI']) expect(h).toContain(chu)
  })
  it('chọn bài cho kỳ thi: có tạo đề ngẫu nhiên', () => {
    expect(renderToString(<ChonBaiNganHang daCo={[]} onChon={khong} onClose={khong} />)).toContain('Tạo đề ngẫu nhiên')
    expect(renderToString(<LocBaiNganHang loc={LOC_TRONG} setLoc={khong} grades={['K']} />)).toContain('Mọi dạng')
  })
  it('học sinh: trang Luyện bài + làm 1 bài (đang tải)', () => {
    expect(renderToString(<MemoryRouter><LuyenBaiPage /></MemoryRouter>)).toContain('Luyện bài')
    expect(renderToString(<LamBaiLuyen baiId="b" userId="u" onQuayLai={khong} />)).toContain('animate-spin')
  })
  it('học sinh Scratch: cửa sổ làm bài (đang tải) + danh sách theo chủ đề', () => {
    expect(renderToString(<LamBaiScratch baiId="b" userId="u" onQuayLai={khong} />)).toContain('animate-spin')
    const ds = [{ id: 1, ten: 'Mây trôi', dang: 'S2.3 Chạy ngang, hiện lại phía kia' }, { id: 2, ten: 'Vẽ sao', dang: 'S1.2 Tự vẽ nhân vật' }]
    const h = renderToString(<DanhSachScratch ds={ds} diem={{ 1: 10 }} chuDe="" onMo={khong} />)
    expect(h).toContain('1. Giao diện và nhân vật')
    expect(h).toContain('2. Toạ độ và di chuyển')
    expect(h.indexOf('Vẽ sao')).toBeLessThan(h.indexOf('Mây trôi'))
    expect(h).toContain('✅')
  })
  it('khung soạn code Python: có chạy thử và mở tệp .py', () => {
    const h = renderToString(<KhungCodePython code="print(1)" setCode={khong} luuKey="k" />)
    for (const chu of ['Bài làm (Python)', 'Mở tệp .py', 'Chạy thử']) expect(h).toContain(chu)
  })
})
