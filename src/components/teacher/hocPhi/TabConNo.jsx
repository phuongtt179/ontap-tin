// Các khoản còn nợ của những tháng đã qua, gom theo em.
import { useState } from 'react'
import { O, O_NHAP, Nut, KhungTrong } from '../../ui/KhungModal'
import { gomNoTheoEm, thangGon, tienVN } from '../../../domain/hocPhi'
import { coChua } from '../../../domain/ten'

export default function TabConNo({ no, cacLop, onGhi }) {
  const [lopId, setLopId] = useState('')
  const [tim, setTim] = useState('')
  const thay = no.filter(k => (!lopId || k.lop_id === lopId) && coChua(k.ten, tim))
  const cacEm = gomNoTheoEm(thay)
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 max-w-xl">
        <O nhan="Lớp"><select value={lopId} onChange={e => setLopId(e.target.value)} className={O_NHAP}><option value="">Tất cả lớp</option>{cacLop.map(l => <option key={l.id} value={l.id}>{l.ten}</option>)}</select></O>
        <O nhan="Tìm tên" value={tim} onChange={e => setTim(e.target.value)} />
      </div>
      <p className="text-sm text-gray-600"><b>{cacEm.length}</b> em, <b>{thay.length}</b> khoản, tổng <b className="text-red-600">{tienVN(thay.reduce((s, k) => s + k.soTien, 0))}</b> <span className="text-gray-400">(chưa tính tháng này)</span></p>
      {!cacEm.length ? <KhungTrong>Không còn khoản nợ nào</KhungTrong> : (
        <ul className="space-y-2">
          {cacEm.map(e => (
            <li key={e.id} className="bg-white border border-gray-200 rounded-xl px-4 py-3">
              <div className="flex justify-between text-sm"><span className="font-semibold text-gray-800">{e.ten}</span><span className="font-semibold text-red-600">{tienVN(e.tong)}</span></div>
              {e.khoan[0].ghiChuEm && <p className="text-xs text-amber-700">{e.khoan[0].ghiChuEm}</p>}
              <div className="flex flex-wrap gap-2 mt-2">
                {e.khoan.map(k => <Nut key={`${k.lop_id}|${k.thang}`} kieu="phu" className="!px-3 !py-1" onClick={() => onGhi(k)}>{thangGon(k.thang)} · {k.lop} · {tienVN(k.soTien)}</Nut>)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
