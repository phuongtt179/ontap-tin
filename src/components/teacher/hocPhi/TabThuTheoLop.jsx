// Thu học phí theo lớp trong tháng: ai đã đóng, ai chưa, số buổi học, ghi tiền, biên lai.
import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { Receipt } from 'lucide-react'
import { O, O_NHAP, Nut, KHUNG_BANG, DAU_BANG, HANG_BANG, DangTaiKhung, KhungTrong } from '../../ui/KhungModal'
import { layThuPhiCuaLop } from '../../../data/hocPhi'
import { bangThuPhi, tongThuPhi, tienVN } from '../../../domain/hocPhi'
import { ngayGon, ngayVN, loiDeHieu } from '../../../domain/diemDanhLop'
import { coChua } from '../../../domain/ten'

export function BangThuPhi({ bang, onGhi, onBienLai }) {
  return (
    <div className={KHUNG_BANG}>
      <table className="w-full text-sm">
        <thead className={`${DAU_BANG} text-left`}>
          <tr><th className="px-3 py-2">Họ tên</th><th className="px-3 py-2 text-center">Số buổi</th><th className="px-3 py-2 text-right">Học phí</th><th className="px-3 py-2">Đã đóng</th><th className="px-3 py-2">Ghi chú</th><th /></tr>
        </thead>
        <tbody>
          {bang.map(r => (
            <tr key={r.hoc_sinh_id} className={HANG_BANG}>
              <td className="px-3 py-2"><span className="font-medium text-gray-800">{r.ten}</span>{r.ghiChuEm && <span className="block text-xs text-amber-700">{r.ghiChuEm}</span>}</td>
              <td className="px-3 py-2 text-center">{r.soBuoi}</td>
              <td className="px-3 py-2 text-right whitespace-nowrap">{tienVN(r.soTien)}{r.suaRieng && <span className="block text-xs text-indigo-600">sửa riêng</span>}</td>
              <td className="px-3 py-2 whitespace-nowrap">{r.daDong ? <span className="text-green-700 font-semibold">{ngayGon(r.ngayDong, true)}</span> : <span className="text-red-500">Chưa</span>}</td>
              <td className="px-3 py-2 text-gray-500">{r.ghiChu}</td>
              <td className="px-3 py-2">
                <div className="flex gap-1 justify-end">
                  {r.daDong && <button type="button" onClick={() => onBienLai(r)} aria-label={`Biên lai của ${r.ten}`} className="p-2 text-gray-400 hover:text-indigo-600"><Receipt size={16} /></button>}
                  <Nut kieu={r.daDong ? 'phu' : 'chinh'} className="!px-3 !py-1.5" onClick={() => onGhi(r)}>{r.daDong ? 'Sửa' : 'Thu'}</Nut>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** thẻ số liệu kiêm nút lọc: bấm để danh sách chỉ hiện nhóm này */
export function TheLoc({ nhan, so, phu, mau, vien, chon, onBam }) {
  return (
    <button type="button" aria-pressed={chon} onClick={onBam} className={`text-left bg-white border rounded-xl px-3 sm:px-4 py-3 hover:bg-gray-50 ${chon ? vien : 'border-gray-200'}`}>
      <span className="block text-xs text-gray-500">{nhan}</span><span className={`block text-lg font-bold ${mau}`}>{so}</span><span className="block text-xs text-gray-500">{phu}</span>
    </button>
  )
}

/** cacLop: lớp đang mở; onGhi(khoản, hàm tải lại), onBienLai(khoản) do trang mở cửa sổ */
export default function TabThuTheoLop({ cacLop, onGhi, onBienLai }) {
  const [lopId, setLopId] = useState(cacLop[0]?.id || '')
  const [thang, setThang] = useState(() => ngayVN().slice(0, 7))
  const [tim, setTim] = useState('')
  const [loc, setLoc] = useState('')   // '' tất cả · 'dong' · 'chua'
  const [kq, setKq] = useState(null)
  const lop = cacLop.find(l => l.id === lopId)
  const khoa = `${lopId}|${thang}`

  const tai = useCallback(() => {
    if (!lop) return () => {}
    let conDung = true
    layThuPhiCuaLop(lop.id, thang).then(({ data, error }) => {
      if (!conDung) return
      if (error) { toast.error(loiDeHieu(error)); setKq({ khoa: `${lop.id}|${thang}`, loi: true }); return }
      setKq({ khoa: `${lop.id}|${thang}`, bang: bangThuPhi(lop, thang, data.dsEm, data.duLieu) })
    })
    return () => { conDung = false }
  }, [lop, thang])
  useEffect(() => tai(), [tai])

  if (!cacLop.length) return <KhungTrong>Chưa có lớp nào đang mở</KhungTrong>
  const dung = kq?.khoa === khoa ? kq : null
  const tong = dung?.bang && tongThuPhi(dung.bang)
  const thay = dung?.bang?.filter(r => coChua(r.ten, tim) && (!loc || r.daDong === (loc === 'dong')))
  const kem = r => ({ ...r, lop: lop.ten, thang })
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <O nhan="Lớp"><select value={lopId} onChange={e => setLopId(e.target.value)} className={O_NHAP}>{cacLop.map(l => <option key={l.id} value={l.id}>{l.ten}</option>)}</select></O>
        <O nhan="Tháng" type="month" value={thang} onChange={e => e.target.value && setThang(e.target.value)} />
        <O nhan="Tìm tên" value={tim} onChange={e => setTim(e.target.value)} placeholder="Không cần dấu" />
      </div>
      {!dung ? <DangTaiKhung /> : dung.loi ? <KhungTrong>Không tải được. <button type="button" onClick={tai} className="text-indigo-600">Thử lại</button></KhungTrong> : (
        <>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <TheLoc nhan="Tất cả" so={`${tong.tong} em`} phu={tienVN(tong.tienDaDong + tong.tienChuaDong)} mau="text-gray-800" vien="border-indigo-600 ring-1 ring-indigo-600" chon={!loc} onBam={() => setLoc('')} />
            <TheLoc nhan="Đã đóng" so={`${tong.daDong} em`} phu={tienVN(tong.tienDaDong)} mau="text-green-700" vien="border-green-600 ring-1 ring-green-600" chon={loc === 'dong'} onBam={() => setLoc('dong')} />
            <TheLoc nhan="Chưa đóng" so={`${tong.chuaDong} em`} phu={tienVN(tong.tienChuaDong)} mau="text-red-600" vien="border-red-500 ring-1 ring-red-500" chon={loc === 'chua'} onBam={() => setLoc('chua')} />
          </div>
          {thay.length ? <BangThuPhi bang={thay} onGhi={r => onGhi(kem(r), tai)} onBienLai={r => onBienLai(kem(r))} /> : <KhungTrong>Không có em nào</KhungTrong>}
        </>
      )}
    </div>
  )
}
