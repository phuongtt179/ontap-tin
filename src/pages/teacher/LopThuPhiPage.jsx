// Trang Lớp và học sinh để điểm danh, thu phí (chỉ giáo viên). Khác trang Lớp / Học sinh của khoá học nộp bài.
import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { Plus, Pencil, Lock, LockOpen, Trash2, Printer, ArrowRightLeft, Link2 } from 'lucide-react'
import KhungModal, { Nut, O, O_NHAP, DangTaiKhung, KhungTrong } from '../../components/ui/KhungModal'
import LopModal from '../../components/teacher/lopThuPhi/LopModal'
import EmModal from '../../components/teacher/lopThuPhi/EmModal'
import ChuyenLopModal from '../../components/teacher/lopThuPhi/ChuyenLopModal'
import { layLopThuPhi, layEmThuPhi, datKhoaLop, anLopThuPhi, datTamNghi, anEmThuPhi } from '../../data/lopThuPhi'
import { layTatCaHocSinh } from '../../data/hoSo'
import { moTrangIn } from '../../lib/taiVe'
import { trangInDanhSachLop } from '../../domain/inDanhSachLop'
import { emCuaLop } from '../../domain/lopThuPhi'
import { TEN_THU, loiDeHieu } from '../../domain/diemDanhLop'
import { tienVN } from '../../domain/hocPhi'
import { coChua } from '../../domain/ten'

export function TheEm({ em, cacLop, onSua, onNghi, onXoa }) {
  const nghi = em.trang_thai === 'on_leave'
  return (
    <li className={`flex flex-wrap items-center gap-3 px-4 py-3 text-sm ${nghi ? 'opacity-60' : ''}`}>
      <div className="flex-1 min-w-[200px]">
        <span className="font-medium text-gray-800">{em.ten}</span>{nghi && <span className="text-xs text-gray-500"> (tạm nghỉ)</span>}
        {em.user_id && <Link2 size={13} className="inline ml-1.5 text-green-600" aria-label="Đã nối tài khoản nộp bài" />}
        <span className="flex flex-wrap gap-1 mt-1">
          {em.lop.map(l => (
            <span key={l.lop_id} className={`px-2 py-0.5 rounded-full text-xs ${l.la_chinh ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'}`}>
              {cacLop.find(x => x.id === l.lop_id)?.ten || '?'}{l.ngay_hoc ? ` chỉ ${l.ngay_hoc.map(t => TEN_THU[t]).join(', ')}` : ''}{!l.la_chinh && (l.thu_phi ? ' · có thu phí' : ' · không thu')}
            </span>
          ))}
        </span>
      </div>
      <span className="text-xs text-gray-500">{em.dt_phu_huynh || em.dien_thoai}</span>
      <div className="flex gap-1">
        <Nut kieu="phu" className="!px-3 !py-1" onClick={onSua}><Pencil size={13} /> Sửa</Nut>
        <Nut kieu="phu" className="!px-3 !py-1" onClick={onNghi}>{nghi ? 'Học lại' : 'Tạm nghỉ'}</Nut>
        <button type="button" onClick={onXoa} aria-label={`${em.ten} nghỉ hẳn`} className="p-2 text-gray-300 hover:text-red-500"><Trash2 size={15} /></button>
      </div>
    </li>
  )
}

export default function LopThuPhiPage() {
  const [d, setD] = useState(null)          // { lop, em, taiKhoan }
  const [lopId, setLopId] = useState('')
  const [tim, setTim] = useState('')
  const [mo, setMo] = useState(null)        // { kieu: 'lop' | 'em' | 'chuyen' | 'xoaLop' | 'xoaEm', … }
  const [dangXoa, setDangXoa] = useState(false)

  const tai = useCallback(() => Promise.all([layLopThuPhi(), layEmThuPhi(), layTatCaHocSinh()]).then(([a, b, c]) => {
    const error = a.error || b.error || c.error
    if (error) { toast.error(loiDeHieu(error)); return }
    setD({ lop: a.data, em: b.data, taiKhoan: c.data })
  }), [])
  useEffect(() => { tai() }, [tai])
  const xong = () => { setMo(null); tai() }

  async function lam(viec, tin) {
    const { data, error } = await viec
    if (error || (Array.isArray(data) && !data.length)) { toast.error(error ? loiDeHieu(error) : 'Chưa lưu được'); return }
    toast.success(tin)
    xong()
  }
  async function xoa() {
    setDangXoa(true)
    await lam(mo.kieu === 'xoaLop' ? anLopThuPhi(mo.lop.id) : anEmThuPhi(mo.em.id), mo.kieu === 'xoaLop' ? 'Đã xoá lớp' : 'Đã cho em nghỉ hẳn')
    setDangXoa(false)
  }

  if (!d) return <DangTaiKhung />
  const lop = d.lop.find(l => l.id === lopId)
  const trongLop = emCuaLop(d.em, lopId)
  const thay = trongLop.filter(e => coChua(e.ten, tim))
  const dangHoc = trongLop.filter(e => e.trang_thai === 'active')
  const daNoi = new Set(d.em.filter(e => e.user_id && e.id !== mo?.em?.id).map(e => e.user_id))
  const siSo = id => d.em.filter(e => e.trang_thai === 'active' && e.lop.some(l => l.lop_id === id)).length
  const inDs = () => { if (!moTrangIn(trangInDanhSachLop(lop, dangHoc.map(e => e.ten)))) toast.error('Trình duyệt chặn cửa sổ in') }

  return (
    <div className="p-4 md:p-8 max-w-5xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto"><h1 className="text-2xl font-bold text-gray-800">Danh sách lớp, thu phí</h1><p className="text-sm text-gray-400">Dùng cho điểm danh và học phí, không ảnh hưởng khoá học trên trang nộp bài</p></div>
        <Nut kieu="phu" onClick={() => setMo({ kieu: 'lop' })}><Plus size={15} /> Thêm lớp</Nut>
        <Nut onClick={() => setMo({ kieu: 'em' })}><Plus size={15} /> Thêm học sinh</Nut>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <O nhan="Lớp"><select value={lopId} onChange={e => setLopId(e.target.value)} className={O_NHAP}>
          <option value="">Tất cả ({d.em.length} em)</option>
          {d.lop.map(l => <option key={l.id} value={l.id}>{l.ten} ({siSo(l.id)}){l.trang_thai === 'locked' ? ' · đã khoá' : ''}</option>)}
          <option value="chua">Em chưa có lớp</option>
        </select></O>
        <O nhan="Tìm tên" value={tim} onChange={e => setTim(e.target.value)} placeholder="Không cần dấu" />
      </div>
      {lop && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap items-center gap-2 text-sm">
          <div className="mr-auto"><b className="text-gray-800">{lop.ten}</b> <span className="text-gray-500">{lop.mon} · {lop.lich_thu.map(t => TEN_THU[t]).join(', ') || 'chưa khai ngày học'} {lop.lich && `(${lop.lich})`} · {tienVN(lop.hoc_phi)}/tháng</span></div>
          <Nut kieu="phu" className="!px-3 !py-1.5" onClick={() => setMo({ kieu: 'lop', lop })}><Pencil size={14} /> Sửa</Nut>
          <Nut kieu="phu" className="!px-3 !py-1.5" onClick={() => setMo({ kieu: 'chuyen', lop })}><ArrowRightLeft size={14} /> Chuyển em</Nut>
          <Nut kieu="phu" className="!px-3 !py-1.5" onClick={inDs}><Printer size={14} /> In danh sách</Nut>
          <Nut kieu="phu" className="!px-3 !py-1.5" onClick={() => lam(datKhoaLop(lop.id, lop.trang_thai === 'active'), lop.trang_thai === 'active' ? 'Đã khoá lớp' : 'Đã mở lại lớp')}>{lop.trang_thai === 'active' ? <><Lock size={14} /> Khoá</> : <><LockOpen size={14} /> Mở lại</>}</Nut>
          <Nut kieu="nguyHiem" className="!px-3 !py-1.5" onClick={() => setMo({ kieu: 'xoaLop', lop })}><Trash2 size={14} /> Xoá</Nut>
        </div>
      )}
      {!thay.length ? <KhungTrong>Không có em nào</KhungTrong> : (
        <ul className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
          {thay.map(e => <TheEm key={e.id} em={e} cacLop={d.lop} onSua={() => setMo({ kieu: 'em', em: e })} onNghi={() => lam(datTamNghi(e.id, e.trang_thai === 'active'), 'Đã lưu')} onXoa={() => setMo({ kieu: 'xoaEm', em: e })} />)}
        </ul>
      )}

      {mo?.kieu === 'lop' && <LopModal lop={mo.lop} onDong={() => setMo(null)} onXong={xong} />}
      {mo?.kieu === 'em' && <EmModal em={mo.em} cacLop={d.lop} taiKhoan={d.taiKhoan} daNoi={daNoi} lopSan={lop?.trang_thai === 'active' ? lop.id : ''} onDong={() => setMo(null)} onXong={xong} />}
      {mo?.kieu === 'chuyen' && <ChuyenLopModal lop={mo.lop} cacEm={trongLop} cacLop={d.lop} onDong={() => setMo(null)} onXong={xong} />}
      {(mo?.kieu === 'xoaLop' || mo?.kieu === 'xoaEm') && (
        <KhungModal tieuDe={mo.kieu === 'xoaLop' ? `Xoá lớp ${mo.lop.ten}?` : `${mo.em.ten} nghỉ hẳn?`} onDong={() => setMo(null)}
          chan={<><Nut kieu="phu" onClick={() => setMo(null)}>Huỷ</Nut><Nut kieu="nguyHiem" dangChay={dangXoa} onClick={xoa}>{mo.kieu === 'xoaLop' ? 'Xoá lớp' : 'Cho nghỉ hẳn'}</Nut></>}>
          <p className="text-sm text-gray-700">{mo.kieu === 'xoaLop'
            ? `${siSo(mo.lop.id)} em sẽ bị gỡ khỏi lớp. Điểm danh và học phí cũ vẫn giữ trong báo cáo. Chỉ muốn ẩn lớp khi hết khoá thì dùng nút Khoá.`
            : 'Em sẽ không còn trong danh sách nào, kể cả các tháng còn nợ. Khoản đã đóng vẫn giữ trong doanh thu. Tài khoản nộp bài không bị đụng tới. Em chỉ nghỉ một thời gian thì dùng nút Tạm nghỉ.'}</p>
        </KhungModal>
      )}
    </div>
  )
}
