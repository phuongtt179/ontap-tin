// Ghi học phí 1 em 1 tháng: đã đóng · đổi số tiền nhưng chưa đóng · bỏ dấu đã đóng.
import { useState } from 'react'
import toast from 'react-hot-toast'
import KhungModal, { Nut, O } from '../../ui/KhungModal'
import { luuHocPhi } from '../../../data/hocPhi'
import { thangGon, tienVN } from '../../../domain/hocPhi'
import { ngayVN, loiDeHieu } from '../../../domain/diemDanhLop'

/** khoan = { hoc_sinh_id, lop_id, ten, lop, thang, soTien, soBuoi?, daDong, ngayDong, ghiChu }; onXong(khoản đã đóng | null) */
export default function DongTienModal({ khoan, onDong, onXong }) {
  const [soTien, setSoTien] = useState(String(khoan.soTien))
  const [ngayDong, setNgayDong] = useState(khoan.ngayDong || ngayVN())
  const [ghiChu, setGhiChu] = useState(khoan.ghiChu || '')
  const [hoiBo, setHoiBo] = useState(false)
  const [dangLuu, setDangLuu] = useState(false)
  const tien = Number(soTien)
  const hopLe = soTien.trim() !== '' && Number.isInteger(tien) && tien >= 0

  async function luu(daDong) {
    setDangLuu(true)
    const { data, error } = await luuHocPhi({ emId: khoan.hoc_sinh_id, lopId: khoan.lop_id, thang: khoan.thang, soTien: tien, soBuoi: khoan.soBuoi, ngayDong: daDong ? ngayDong : null, ghiChu })
    setDangLuu(false)
    if (error || !data?.length) { toast.error(error ? loiDeHieu(error) : 'Chưa lưu được, hãy tải lại trang'); return }
    toast.success(daDong ? 'Đã ghi học phí' : 'Đã lưu, tính là chưa đóng')
    onXong(daDong ? { ...khoan, soTien: tien, ngayDong, ghiChu: ghiChu.trim() } : null)
  }

  return (
    <KhungModal tieuDe={khoan.ten} phu={`Lớp ${khoan.lop} · học phí tháng ${thangGon(khoan.thang)}`} onDong={onDong}
      chan={<>
        {khoan.daDong
          ? (hoiBo ? <Nut kieu="nguyHiem" dangChay={dangLuu} onClick={() => luu(false)}>Đổi thật về chưa đóng?</Nut>
            : <Nut kieu="nguyHiem" onClick={() => setHoiBo(true)}>Đổi về chưa đóng</Nut>)
          : <Nut kieu="phu" dangChay={dangLuu} disabled={!hopLe} onClick={() => luu(false)}>Chỉ lưu số tiền, chưa đóng</Nut>}
        <Nut dangChay={dangLuu} disabled={!hopLe || !ngayDong} onClick={() => luu(true)}>{khoan.daDong ? 'Lưu sửa' : 'Đã đóng'}</Nut>
      </>}>
      {khoan.ghiChuEm && <p className="text-sm bg-amber-50 text-amber-800 rounded-lg px-3 py-2">{khoan.ghiChuEm}</p>}
      <O nhan="Số tiền (đồng)" type="number" inputMode="numeric" min="0" step="1000" value={soTien} onChange={e => setSoTien(e.target.value)} goiY={hopLe ? tienVN(tien) : 'Nhập số tiền, không có dấu chấm'} />
      <O nhan="Ngày đóng" type="date" value={ngayDong} onChange={e => setNgayDong(e.target.value)} />
      <O nhan="Ghi chú (in trên biên lai)" value={ghiChu} onChange={e => setGhiChu(e.target.value)} placeholder="Vd: chuyển khoản, tiền mặt" />
    </KhungModal>
  )
}
