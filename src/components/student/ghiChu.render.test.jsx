// Dựng thử cửa sổ ghi chú (học sinh) — không gọi DB khi dựng.
import { describe, it, expect, vi } from 'vitest'
import { renderToString } from 'react-dom/server'

vi.mock('../../lib/supabase', () => ({ supabase: { from: () => { throw new Error('không gọi DB khi dựng thử') } } }))
import NoteModal from './GhiChuModal'
import { colorOf } from './mauGhiChu'

const khong = () => {}
describe('ghi chú', () => {
  it('cửa sổ ghi chú mới / sửa', () => {
    expect(renderToString(<NoteModal note={null} enrollments={[{ grade: 'K3' }]} topicsByGrade={{ K3: ['Chủ đề 1'] }} onClose={khong} onSave={khong} />).length).toBeGreaterThan(100)
    expect(renderToString(<NoteModal note={{ id: 1, title: 'Vòng lặp', content: 'for', color: 'blue', grade: 'K3' }} enrollments={[{ grade: 'K3' }]} topicsByGrade={{}} onClose={khong} onSave={khong} />)).toContain('Vòng lặp')
  })
  it('màu ghi chú lạ → màu đầu', () => expect(colorOf('khong_co')).toBeTruthy())
})
