// Chuyển nhiều em từ lớp này sang lớp khác (đầu khoá mới). Lịch sử giữ ở lớp cũ, dấu thu phí giữ nguyên.
import { useState } from 'react'
import toast from 'react-hot-toast'
import KhungModal, { Nut, O, O_NHAP } from '../../ui/KhungModal'
import { chuyenLopThuPhi } from '../../../data/lopThuPhi'
import { loiDeHieu } from '../../../domain/diemDanhLop'

export default function ChuyenLopModal({ lop, cacEm, cacLop, onDong, onXong }) {
  const [den, setDen] = useState('')
  const [chon, setChon] = useState(() => new Set(cacEm.map(e => e.id)))
  const [dangLuu, setDangLuu] = useState(false)
  const bam = id => setChon(c => { const m = new Set(c); if (!m.delete(id)) m.add(id); return m })

  async function luu() {
    setDangLuu(true)
    const { data, error } = await chuyenLopThuPhi(lop.id, den, [...chon])
    setDangLuu(false)
    if (error) { toast.error(loiDeHieu(error)); return }
    toast.success(`Đã chuyển ${data} em`)
    onXong()
  }
  return (
    <KhungModal tieuDe={`Chuyển em từ lớp ${lop.ten}`} phu="Điểm danh và học phí cũ vẫn ở lớp cũ" onDong={onDong}
      chan={<><Nut kieu="phu" onClick={onDong}>Huỷ</Nut><Nut dangChay={dangLuu} disabled={!den || !chon.size} onClick={luu}>Chuyển {chon.size} em</Nut></>}>
      <O nhan="Sang lớp"><select value={den} onChange={e => setDen(e.target.value)} className={O_NHAP}><option value="">-- Chọn lớp --</option>{cacLop.filter(l => l.id !== lop.id && l.trang_thai === 'active').map(l => <option key={l.id} value={l.id}>{l.ten}</option>)}</select></O>
      <p className="text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2">Thu xong các tháng còn nợ của lớp cũ rồi hãy chuyển: em rời lớp thì tháng nợ của lớp đó không còn hiện ở tab Còn nợ.</p>
      <ul className="divide-y divide-gray-100">{cacEm.map(e => <li key={e.id}><label className="flex items-center gap-2 py-2 text-sm"><input type="checkbox" checked={chon.has(e.id)} onChange={() => bam(e.id)} /> {e.ten}</label></li>)}</ul>
    </KhungModal>
  )
}
