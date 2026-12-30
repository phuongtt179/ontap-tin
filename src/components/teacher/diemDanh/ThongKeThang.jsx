// Bảng điểm danh cả tháng của 1 lớp: mỗi em 1 dòng, mỗi buổi 1 cột; học bù ghi riêng.
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { O, O_NHAP, DangTaiKhung, KhungTrong } from '../../ui/KhungModal'
import { layDiemDanhThang } from '../../../data/diemDanhLop'
import { bangThang, ngayGon, ngayKemThu, ngayVN, loiDeHieu } from '../../../domain/diemDanhLop'

export function BangThang({ bang }) {
  if (!bang.em.length) return <KhungTrong>Lớp này chưa có học sinh</KhungTrong>
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
      <table className="text-sm w-full">
        <thead className="bg-gray-50 text-xs text-gray-500">
          <tr>
            <th className="sticky left-0 bg-gray-50 px-3 py-2 text-left min-w-[150px]">Họ tên</th>
            {bang.ngay.map(n => <th key={n} className="px-2 py-2 text-center whitespace-nowrap">{ngayGon(n)}</th>)}
            <th className="px-2 py-2">Có mặt</th><th className="px-2 py-2">Vắng</th><th className="px-2 py-2">Học bù</th>
          </tr>
        </thead>
        <tbody>
          {bang.em.map(e => (
            <tr key={e.id} className="border-t border-gray-100">
              <td className="sticky left-0 bg-white px-3 py-2 font-medium text-gray-800">{e.ten}</td>
              {bang.ngay.map(n => (
                <td key={n} className="text-center px-2">
                  {e.o[n] === 'present' ? <span className="text-green-600">✓</span>
                    : e.o[n] === 'absent' ? <span className={e.daBu.has(n) ? 'text-indigo-600' : 'text-red-500 font-bold'} title={e.daBu.has(n) ? 'Vắng, đã học bù' : 'Vắng'}>{e.daBu.has(n) ? 'V bù' : 'V'}</span>
                    : <span className="text-gray-300">·</span>}
                </td>
              ))}
              <td className="text-center font-semibold text-green-700">{e.coMat}</td>
              <td className="text-center font-semibold text-red-600">{e.vang || ''}</td>
              <td className="text-center text-xs text-indigo-700 whitespace-nowrap px-2">{e.bu.map(b => `${ngayKemThu(b.ngay)} (${b.lop})`).join(', ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function ThongKeThang({ cacLop, lopBanDau }) {
  const [lopId, setLopId] = useState(lopBanDau || cacLop[0]?.id || '')
  const [thang, setThang] = useState(() => ngayVN().slice(0, 7))
  const [kq, setKq] = useState(null)   // { khoa, bang } — khoa để biết kết quả thuộc lớp + tháng nào
  const khoa = `${lopId}|${thang}`

  useEffect(() => {
    if (!lopId || !thang) return
    let conDung = true
    layDiemDanhThang(lopId, thang).then(({ data, error }) => {
      if (!conDung) return
      if (error) toast.error(loiDeHieu(error))
      setKq({ khoa: `${lopId}|${thang}`, bang: bangThang(data || []) })
    })
    return () => { conDung = false }
  }, [lopId, thang])

  if (!cacLop.length) return <KhungTrong>Chưa có lớp nào</KhungTrong>
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 max-w-lg">
        <O nhan="Lớp"><select value={lopId} onChange={e => setLopId(e.target.value)} className={O_NHAP}>{cacLop.map(l => <option key={l.id} value={l.id}>{l.ten}</option>)}</select></O>
        <O nhan="Tháng" type="month" value={thang} onChange={e => e.target.value && setThang(e.target.value)} />
      </div>
      {kq?.khoa === khoa ? <BangThang bang={kq.bang} /> : <DangTaiKhung />}
    </div>
  )
}
