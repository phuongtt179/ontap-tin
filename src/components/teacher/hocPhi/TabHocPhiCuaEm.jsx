// Tìm 1 em → mọi khoản học phí của em qua các tháng, cả lớp cũ.
import { useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { Receipt } from 'lucide-react'
import { O, Nut, DangTaiKhung, KhungTrong } from '../../ui/KhungModal'
import { layHocPhiCuaEm } from '../../../data/hocPhi'
import { lichSuHocPhi, thangGon, tienVN } from '../../../domain/hocPhi'
import { ngayGon, ngayVN, loiDeHieu } from '../../../domain/diemDanhLop'
import { coChua } from '../../../domain/ten'

export default function TabHocPhiCuaEm({ cacEm, cacLop, onGhi, onBienLai }) {
  const [tim, setTim] = useState('')
  const [em, setEm] = useState(null)
  const [dong, setDong] = useState(null)

  const tai = useCallback(async (e) => {
    const { data, error } = await layHocPhiCuaEm(e.id)
    if (error) { toast.error(loiDeHieu(error)); return }
    setDong(lichSuHocPhi(e, cacLop, data, ngayVN().slice(0, 7)))
  }, [cacLop])
  function chon(e) { setEm(e); setDong(null); tai(e) }

  if (!em) {
    const thay = tim.trim().length >= 2 ? cacEm.filter(e => coChua(e.ten, tim)).slice(0, 40) : []
    return (
      <div className="space-y-3 max-w-xl">
        <O nhan="Tìm học sinh" value={tim} onChange={e => setTim(e.target.value)} placeholder="Gõ ít nhất 2 chữ, vd: Duy" />
        <ul className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
          {thay.map(e => (
            <li key={e.id}><button type="button" onClick={() => chon(e)} className="w-full text-left px-4 py-3 text-sm hover:bg-indigo-50">
              <span className="font-medium text-gray-800">{e.ten}</span>
              <span className="text-gray-500"> · {e.lop.map(l => cacLop.find(x => x.id === l.lop_id)?.ten).filter(Boolean).join(', ') || 'chưa có lớp'}{e.trang_thai === 'on_leave' ? ' (tạm nghỉ)' : ''}</span>
            </button></li>
          ))}
        </ul>
      </div>
    )
  }
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3"><h2 className="font-bold text-gray-800">{em.ten}</h2><Nut kieu="phu" className="!py-1" onClick={() => setEm(null)}>Tìm em khác</Nut></div>
      {!dong ? <DangTaiKhung /> : !dong.length ? <KhungTrong>Chưa có khoản học phí nào</KhungTrong> : (
        <ul className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
          {dong.map(k => (
            <li key={`${k.lop_id}|${k.thang}`} className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
              <span className="w-20 font-semibold text-gray-700">{thangGon(k.thang)}</span>
              <span className="flex-1 min-w-[120px] text-gray-600">{k.lop}{k.ghiChu && <span className="block text-xs text-gray-400">{k.ghiChu}</span>}</span>
              <span className="whitespace-nowrap">{tienVN(k.soTien)}</span>
              <span className={`w-28 ${k.daDong ? 'text-green-700' : 'text-red-500'}`}>{k.daDong ? ngayGon(k.ngayDong, true) : 'Chưa đóng'}</span>
              {k.daDong && <button type="button" onClick={() => onBienLai(k)} aria-label={`Biên lai tháng ${thangGon(k.thang)}`} className="p-1 text-gray-400 hover:text-indigo-600"><Receipt size={16} /></button>}
              <Nut kieu={k.daDong ? 'phu' : 'chinh'} className="!px-3 !py-1" onClick={() => onGhi(k, () => tai(em))}>{k.daDong ? 'Sửa' : 'Thu'}</Nut>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
