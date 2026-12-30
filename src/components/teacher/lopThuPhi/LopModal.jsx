// Thêm / sửa 1 lớp điểm danh, thu phí.
import { useState } from 'react'
import toast from 'react-hot-toast'
import KhungModal, { Nut, O } from '../../ui/KhungModal'
import ChonThu from './ChonThu'
import { luuLopThuPhi } from '../../../data/lopThuPhi'
import { loiDeHieu } from '../../../domain/diemDanhLop'
import { tienVN } from '../../../domain/hocPhi'

export default function LopModal({ lop, onDong, onXong }) {
  const [f, setF] = useState({ ten: lop?.ten || '', mon: lop?.mon || '', lich: lop?.lich || '', lich_thu: lop?.lich_thu || [], hoc_phi: String(lop?.hoc_phi ?? '') })
  const [dangLuu, setDangLuu] = useState(false)
  const doi = k => e => setF(x => ({ ...x, [k]: e.target.value }))
  const tien = Number(f.hoc_phi || 0)

  async function luu() {
    setDangLuu(true)
    const { data, error } = await luuLopThuPhi({ id: lop?.id, ten: f.ten.trim(), mon: f.mon.trim(), lich: f.lich.trim(), lich_thu: f.lich_thu, hoc_phi: tien })
    setDangLuu(false)
    if (error || !data?.length) { toast.error(error ? loiDeHieu(error) : 'Chưa lưu được'); return }
    toast.success('Đã lưu lớp')
    onXong()
  }
  return (
    <KhungModal tieuDe={lop ? `Sửa lớp ${lop.ten}` : 'Thêm lớp'} onDong={onDong}
      chan={<><Nut kieu="phu" onClick={onDong}>Huỷ</Nut><Nut dangChay={dangLuu} disabled={!f.ten.trim() || !(tien >= 0)} onClick={luu}>Lưu</Nut></>}>
      <O nhan="Tên lớp" value={f.ten} onChange={doi('ten')} placeholder="Vd: KN 35 TH" />
      <O nhan="Môn" value={f.mon} onChange={doi('mon')} placeholder="Vd: Scratch" />
      <div><p className="text-xs font-semibold text-gray-600 mb-1">Ngày học trong tuần</p><ChonThu chon={f.lich_thu} onDoi={lich_thu => setF(x => ({ ...x, lich_thu }))} /></div>
      <O nhan="Giờ học (chữ để xem)" value={f.lich} onChange={doi('lich')} placeholder="Vd: 3-5: 19h-20h30" />
      <O nhan="Học phí 1 tháng (đồng)" type="number" inputMode="numeric" min="0" step="1000" value={f.hoc_phi} onChange={doi('hoc_phi')}
        goiY={`${tienVN(tien)}. Đổi mức này thì các tháng chưa ghi tiền, kể cả tháng còn nợ, cũng tính theo mức mới.`} />
    </KhungModal>
  )
}
