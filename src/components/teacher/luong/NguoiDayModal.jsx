// Thêm / sửa trợ giảng: tài khoản, lớp được giao (điểm danh được + tính lương) và đơn giá 1 buổi từng lớp.
import { useState } from 'react'
import toast from 'react-hot-toast'
import KhungModal, { Nut, O, O_NHAP } from '../../ui/KhungModal'
import { luuNguoiDay } from '../../../data/luongTroGiang'
import { DON_GIA_MAC_DINH } from '../../../domain/hocPhi'
import { loiDeHieu } from '../../../domain/diemDanhLop'

export default function NguoiDayModal({ nguoi, cacLop, taiKhoan, daNoi, onDong, onXong }) {
  const [f, setF] = useState({ ten: nguoi?.ten || '', user_id: nguoi?.user_id || '', dien_thoai: nguoi?.dien_thoai || '', ghi_chu: nguoi?.ghi_chu || '' })
  const [gia, setGia] = useState(() => Object.fromEntries((nguoi?.giao || []).map(g => [g.lop_id, String(g.don_gia)])))
  const [dangLuu, setDangLuu] = useState(false)
  const doi = k => e => setF(x => ({ ...x, [k]: e.target.value }))
  const bam = id => setGia(({ [id]: cu, ...con }) => cu === undefined ? { ...con, [id]: String(DON_GIA_MAC_DINH) } : con)
  const giaSai = Object.values(gia).some(v => v.trim() === '' || !(Number(v) >= 0))

  async function luu() {
    setDangLuu(true)
    const { error } = await luuNguoiDay({ id: nguoi?.id || null, ...f, user_id: f.user_id || null, lop: Object.entries(gia).map(([lop_id, g]) => ({ lop_id, don_gia: Number(g) })) })
    setDangLuu(false)
    if (error) { toast.error(loiDeHieu(error)); return }
    toast.success('Đã lưu')
    onXong()
  }
  return (
    <KhungModal tieuDe={nguoi ? `Sửa ${nguoi.ten}` : 'Thêm trợ giảng'} onDong={onDong}
      chan={<><Nut kieu="phu" onClick={onDong}>Huỷ</Nut><Nut dangChay={dangLuu} disabled={!f.ten.trim() || giaSai} onClick={luu}>Lưu</Nut></>}>
      <O nhan="Họ tên" value={f.ten} onChange={doi('ten')} />
      <O nhan="Tài khoản trên app này" goiY="Có nối tài khoản thì người đó mới điểm danh được. Chưa có thì tạo ở trang Trợ giảng.">
        <select value={f.user_id} onChange={doi('user_id')} className={O_NHAP}>
          <option value="">Chưa nối tài khoản</option>
          {taiKhoan.filter(t => t.id === f.user_id || !daNoi.has(t.id)).map(t => <option key={t.id} value={t.id}>{t.full_name} ({t.username})</option>)}
        </select>
      </O>
      <O nhan="Số điện thoại" type="tel" value={f.dien_thoai} onChange={doi('dien_thoai')} />
      <O nhan="Ghi chú" value={f.ghi_chu} onChange={doi('ghi_chu')} />
      <div className="space-y-1">
        <p className="text-xs font-semibold text-gray-600">Lớp được giao và đơn giá 1 buổi</p>
        <p className="text-xs text-gray-400">Chỉ các lớp chọn ở đây mới hiện trong trang Điểm danh của người đó.</p>
        {cacLop.map(l => (
          <div key={l.id} className="flex items-center gap-2 text-sm">
            <label className="flex-1 flex items-center gap-2 py-1.5"><input type="checkbox" checked={l.id in gia} onChange={() => bam(l.id)} /> {l.ten}</label>
            {l.id in gia && <><input type="number" min="0" step="1000" aria-label={`Đơn giá lớp ${l.ten}`} value={gia[l.id]} onChange={e => setGia(g => ({ ...g, [l.id]: e.target.value }))} className="w-28 border border-gray-300 rounded-lg px-2 py-1 text-right" /><span className="text-xs text-gray-400">đ</span></>}
          </div>
        ))}
      </div>
    </KhungModal>
  )
}
