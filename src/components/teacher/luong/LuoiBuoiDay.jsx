// Lưới buổi dạy 1 trợ giảng trong tháng: bấm ô để đổi trống → ✓ đi dạy → ✗ vắng → trống, rồi Lưu.
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Nut, KhungTrong } from '../../ui/KhungModal'
import { luuBuoiDay } from '../../../data/luongTroGiang'
import { doiOBuoiDay, khoangThang, thayDoiBuoiDay } from '../../../domain/hocPhi'
import { TEN_THU, thuCuaNgay, loiDeHieu } from '../../../domain/diemDanhLop'

/** buoi: dòng dd_tg_buoi của người này trong tháng; đổi người / tháng thì đặt key mới để bỏ ô đang sửa */
export default function LuoiBuoiDay({ nguoi, cacLop, buoi, thang, onXong }) {
  const [sua, setSua] = useState({})
  const [dangLuu, setDangLuu] = useState(false)
  const lop = cacLop.filter(l => nguoi.giao.some(g => g.lop_id === l.id) || buoi.some(b => b.lop_id === l.id))
  const cacNgay = Array.from({ length: Number(khoangThang(thang).den.slice(8)) }, (_, i) => `${thang}-${String(i + 1).padStart(2, '0')}`)
  const cua = (l, n) => { const k = `${l}|${n}`; return k in sua ? sua[k] : buoi.find(b => b.lop_id === l && b.ngay === n)?.trang_thai || null }
  const doi = thayDoiBuoiDay(nguoi.id, buoi, sua)
  const soDoi = doi.ghi.length + doi.xoa.length

  async function luu() {
    setDangLuu(true)
    const { error } = await luuBuoiDay(doi)
    setDangLuu(false)
    if (error) { toast.error(loiDeHieu(error)); return }
    toast.success('Đã lưu buổi dạy')
    setSua({})
    onXong()
  }

  if (!lop.length) return <KhungTrong>{nguoi.ten} chưa được giao lớp nào</KhungTrong>
  return (
    <div className="space-y-3">
      <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <table className="text-xs">
          <thead className="bg-gray-50 text-gray-500"><tr><th className="sticky left-0 bg-gray-50 px-3 py-2 text-left min-w-[110px]">Lớp</th>
            {cacNgay.map(n => <th key={n} className="px-1 py-1 font-medium text-center">{TEN_THU[thuCuaNgay(n)]}<br />{Number(n.slice(8))}</th>)}<th className="px-3">Buổi</th></tr></thead>
          <tbody>
            {lop.map(l => (
              <tr key={l.id} className="border-t border-gray-100">
                <td className="sticky left-0 bg-white px-3 py-1 font-medium text-gray-800">{l.ten}</td>
                {cacNgay.map(n => {
                  const tt = cua(l.id, n), khoa = `${l.id}|${n}`
                  return <td key={n} className="p-0.5"><button type="button" onClick={() => setSua(s => ({ ...s, [khoa]: doiOBuoiDay(tt) }))} aria-label={`${l.ten} ngày ${Number(n.slice(8))}: ${tt === 'present' ? 'đi dạy' : tt === 'absent' ? 'vắng' : 'trống'}`}
                    className={`w-7 h-7 rounded border ${khoa in sua ? 'border-amber-400' : 'border-transparent'} ${l.lich_thu?.includes(thuCuaNgay(n)) ? 'bg-indigo-50' : ''} hover:bg-indigo-100 font-bold`}>
                    {tt === 'present' ? <span className="text-green-600">✓</span> : tt === 'absent' ? <span className="text-red-500">✗</span> : ''}</button></td>
                })}
                <td className="text-center font-bold">{cacNgay.filter(n => cua(l.id, n) === 'present').length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-3"><Nut disabled={!soDoi} dangChay={dangLuu} onClick={luu}>Lưu {soDoi || ''} thay đổi</Nut><span className="text-xs text-gray-400">Bấm ô: ✓ đi dạy, ✗ vắng, trống. Ô nền xanh là ngày lớp có lịch.</span></div>
    </div>
  )
}
