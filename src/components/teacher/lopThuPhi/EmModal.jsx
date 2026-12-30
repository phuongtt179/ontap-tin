// Thêm / sửa 1 em: thông tin, tài khoản nộp bài, các lớp (lớp chính, có thu phí không, ngày học riêng).
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Trash2, Plus } from 'lucide-react'
import KhungModal, { Nut, O, O_NHAP } from '../../ui/KhungModal'
import ChonThu from './ChonThu'
import { luuEmThuPhi } from '../../../data/lopThuPhi'
import { loiDeHieu, ngayVN } from '../../../domain/diemDanhLop'
import { emDeLuu, loiEm, doiLopChinh, boLop } from '../../../domain/lopThuPhi'

export function DongLop({ l, cacLop, daChon, onDoi, onChinh, onBo }) {
  const lop = cacLop.find(x => x.id === l.lop_id)
  return (
    <div className="border border-gray-200 rounded-xl p-3 space-y-2">
      <div className="flex gap-2">
        <select aria-label="Lớp" value={l.lop_id} onChange={e => onDoi({ lop_id: e.target.value, ngay_hoc: null })} className={O_NHAP}>
          <option value="">-- Chọn lớp --</option>
          {cacLop.filter(x => x.id === l.lop_id || (x.trang_thai === 'active' && !daChon.includes(x.id))).map(x => <option key={x.id} value={x.id}>{x.ten}</option>)}
        </select>
        <button type="button" onClick={onBo} aria-label="Bỏ lớp này" className="p-2 text-gray-300 hover:text-red-500"><Trash2 size={16} /></button>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-700">
        <label className="flex items-center gap-1.5"><input type="radio" checked={l.la_chinh} onChange={onChinh} /> Lớp chính</label>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={l.la_chinh || l.thu_phi} disabled={l.la_chinh} onChange={e => onDoi({ thu_phi: e.target.checked })} /> Thu phí lớp này</label>
        <label className="flex items-center gap-1.5">Vào lớp <input type="date" value={l.vao_lop || ''} onChange={e => onDoi({ vao_lop: e.target.value })} className="border border-gray-300 rounded px-1 text-sm" /></label>
      </div>
      {!l.la_chinh && !l.thu_phi && <p className="text-xs text-gray-500">Không thu thêm tiền; buổi học ở đây cộng vào lớp chính.</p>}
      {lop?.lich_thu?.length > 1 && (
        <div className="text-xs text-gray-600 flex flex-wrap items-center gap-2">Chỉ học ngày
          <ChonThu trong={lop.lich_thu} chon={l.ngay_hoc || []} onDoi={n => onDoi({ ngay_hoc: n.length && n.length < lop.lich_thu.length ? n : null })} />
          {!l.ngay_hoc && <span className="text-gray-400">(không chọn = học mọi buổi)</span>}
        </div>
      )}
    </div>
  )
}

/** taiKhoan: [{ id, full_name, username }] học sinh; daNoi: Set id tài khoản đã nối với em khác */
export default function EmModal({ em, cacLop, taiKhoan, daNoi, lopSan, onDong, onXong }) {
  const [f, setF] = useState(() => ({
    ten: em?.ten || '', user_id: em?.user_id || '', dien_thoai: em?.dien_thoai || '', dt_phu_huynh: em?.dt_phu_huynh || '', ghi_chu: em?.ghi_chu || '',
    lop: em ? em.lop.map(l => ({ ...l })) : [{ lop_id: lopSan || '', la_chinh: true, thu_phi: true, vao_lop: ngayVN(), ngay_hoc: null }],
  }))
  const [chuyenLichSu, setChuyenLichSu] = useState(false)
  const [dangLuu, setDangLuu] = useState(false)
  const doi = k => e => setF(x => ({ ...x, [k]: e.target.value }))
  const doiLop = lop => setF(x => ({ ...x, lop }))
  const chinhCu = em?.lop.find(l => l.la_chinh)?.lop_id
  const chinhMoi = f.lop.find(l => l.la_chinh)?.lop_id
  const doiChinh = !!chinhCu && !!chinhMoi && chinhCu !== chinhMoi
  const loi = loiEm(f)

  async function luu() {
    setDangLuu(true)
    const { error } = await luuEmThuPhi(emDeLuu(em?.id, f), doiChinh && chuyenLichSu)
    setDangLuu(false)
    if (error) { toast.error(error.code === '23505' && chuyenLichSu ? 'Em đã có điểm danh hoặc học phí trùng tháng ở lớp mới, nên không chuyển lịch sử được. Bỏ dấu chuyển lịch sử rồi lưu lại.' : loiDeHieu(error)); return }
    toast.success('Đã lưu')
    onXong()
  }

  return (
    <KhungModal tieuDe={em ? `Sửa ${em.ten}` : 'Thêm học sinh'} rong="max-w-xl" onDong={onDong}
      chan={<>{loi && <span className="text-xs text-red-500 self-center mr-auto">{loi}</span>}<Nut kieu="phu" onClick={onDong}>Huỷ</Nut><Nut dangChay={dangLuu} disabled={!!loi} onClick={luu}>Lưu</Nut></>}>
      <O nhan="Họ và tên" value={f.ten} onChange={doi('ten')} />
      <O nhan="Tài khoản nộp bài" goiY="Hai em có thể trùng tên, hãy nhìn tên đăng nhập.">
        <select value={f.user_id} onChange={doi('user_id')} className={O_NHAP}>
          <option value="">Chưa nối tài khoản</option>
          {taiKhoan.filter(t => t.id === f.user_id || !daNoi.has(t.id)).map(t => <option key={t.id} value={t.id}>{t.full_name} ({t.username})</option>)}
        </select>
      </O>
      <div className="grid grid-cols-2 gap-3">
        <O nhan="Điện thoại em" type="tel" value={f.dien_thoai} onChange={doi('dien_thoai')} />
        <O nhan="Điện thoại phụ huynh" type="tel" value={f.dt_phu_huynh} onChange={doi('dt_phu_huynh')} />
      </div>
      <O nhan="Ghi chú (hiện ở trang học phí)" value={f.ghi_chu} onChange={doi('ghi_chu')} />
      <div className="space-y-2">
        <p className="text-xs font-semibold text-gray-600">Các lớp em học</p>
        {f.lop.map((l, i) => <DongLop key={i} l={l} cacLop={cacLop} daChon={f.lop.map(x => x.lop_id)}
          onDoi={t => doiLop(f.lop.map((x, j) => j === i ? { ...x, ...t } : x))} onChinh={() => doiLop(doiLopChinh(f.lop, i))} onBo={() => doiLop(boLop(f.lop, i))} />)}
        <Nut kieu="phu" className="!py-1.5" onClick={() => doiLop([...f.lop, { lop_id: '', la_chinh: !f.lop.length, thu_phi: false, vao_lop: ngayVN(), ngay_hoc: null }])}><Plus size={14} /> Thêm lớp</Nut>
      </div>
      {doiChinh && (
        <label className="flex items-start gap-2 text-sm bg-amber-50 rounded-lg p-3"><input type="checkbox" className="mt-0.5" checked={chuyenLichSu} onChange={e => setChuyenLichSu(e.target.checked)} />
          Chuyển cả điểm danh và học phí cũ sang lớp chính mới. Chỉ chọn khi trước đây xếp nhầm lớp; em chuyển lớp bình thường thì để trống.</label>
      )}
    </KhungModal>
  )
}
