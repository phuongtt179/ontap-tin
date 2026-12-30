// Doanh thu: bảng lớp × tháng học phí của 1 năm, tổng theo quý; và danh sách tiền đã nhận theo NGÀY đóng.
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { O, DangTaiKhung, KhungTrong } from '../../ui/KhungModal'
import { layKhoanDaThu } from '../../../data/hocPhi'
import { doanhThuTheoLop, tongTheoQuy, thangGon, tienVN } from '../../../domain/hocPhi'
import { ngayGon, ngayVN, loiDeHieu } from '../../../domain/diemDanhLop'

export function BangDoanhThu({ hocPhi, tenLop, nam }) {
  const dt = doanhThuTheoLop(hocPhi, tenLop, `${nam}-01`, `${nam}-12`)
  const so = v => v ? Math.round(v).toLocaleString('vi-VN') : ''
  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[['Cả năm', dt.tong], ...tongTheoQuy(dt.tongThang, nam).map((v, i) => [`Quý ${i + 1}`, v])].map(([ten, v]) => (
          <div key={ten} className="bg-white border border-gray-200 rounded-xl px-4 py-3"><p className="text-xs text-gray-400">{ten}</p><p className="font-bold text-gray-800">{tienVN(v)}</p></div>
        ))}
      </div>
      <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <table className="text-xs w-full">
          <thead className="bg-gray-50 text-gray-500"><tr><th className="sticky left-0 bg-gray-50 px-3 py-2 text-left">Lớp</th>{dt.thang.map(t => <th key={t} className="px-2 py-2 text-right">T{Number(t.slice(5))}</th>)}<th className="px-3 py-2 text-right">Tổng</th></tr></thead>
          <tbody>
            {dt.lop.map(l => <tr key={l.id} className="border-t border-gray-100"><td className="sticky left-0 bg-white px-3 py-2 font-medium">{l.ten}</td>{dt.thang.map(t => <td key={t} className="px-2 py-2 text-right whitespace-nowrap">{so(l.theoThang[t])}</td>)}<td className="px-3 py-2 text-right font-semibold whitespace-nowrap">{so(l.tong)}</td></tr>)}
            <tr className="border-t border-gray-300 font-bold"><td className="sticky left-0 bg-white px-3 py-2">Tổng</td>{dt.thang.map(t => <td key={t} className="px-2 py-2 text-right whitespace-nowrap">{so(dt.tongThang[t])}</td>)}<td className="px-3 py-2 text-right whitespace-nowrap">{so(dt.tong)}</td></tr>
          </tbody>
        </table>
      </div>
    </>
  )
}

function DaNhanTheoNgay() {
  const [thang, setThang] = useState(() => ngayVN().slice(0, 7))
  const [kq, setKq] = useState(null)
  useEffect(() => {
    let conDung = true
    layKhoanDaThu(thang).then(({ data, error }) => {
      if (!conDung) return
      if (error) toast.error(loiDeHieu(error))
      setKq({ thang, ds: (data || []).sort((a, b) => b.ngay_dong.localeCompare(a.ngay_dong)) })
    })
    return () => { conDung = false }
  }, [thang])
  const ds = kq?.thang === thang ? kq.ds : null
  const cong = d => d.reduce((s, k) => s + Number(k.so_tien), 0)
  const homNay = ds?.filter(k => k.ngay_dong === ngayVN()) || []
  return (
    <section className="space-y-3">
      <h2 className="font-bold text-gray-800">Tiền đã nhận theo ngày đóng</h2>
      <div className="max-w-[200px]"><O nhan="Tháng" type="month" value={thang} onChange={e => e.target.value && setThang(e.target.value)} /></div>
      {!ds ? <DangTaiKhung /> : !ds.length ? <KhungTrong>Chưa nhận khoản nào trong tháng này</KhungTrong> : (
        <>
          <p className="text-sm text-gray-600">{ds.length} khoản, tổng <b>{tienVN(cong(ds))}</b>{homNay.length > 0 && <> · hôm nay {homNay.length} khoản, <b className="text-green-700">{tienVN(cong(homNay))}</b></>}</p>
          <ul className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100 text-sm">
            {ds.map(k => (
              <li key={k.id} className="flex flex-wrap gap-x-3 px-4 py-2">
                <span className="w-14 text-gray-500">{ngayGon(k.ngay_dong)}</span>
                <span className="flex-1 min-w-[140px]"><b className="font-medium text-gray-800">{k.em?.ten}</b> <span className="text-gray-500">· {k.lop?.ten} · tháng {thangGon(k.thang)}{k.ghi_chu ? ` · ${k.ghi_chu}` : ''}</span></span>
                <span className="font-semibold">{tienVN(k.so_tien)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

export default function TabDoanhThu({ hocPhi, tenLop }) {
  const [nam, setNam] = useState(() => Number(ngayVN().slice(0, 4)))
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div className="flex items-end gap-3"><div className="w-28"><O nhan="Năm" type="number" min="2026" value={nam} onChange={e => Number(e.target.value) >= 2026 && setNam(Number(e.target.value))} /></div><p className="text-xs text-gray-400 pb-2">Tính theo tháng học phí, chỉ khoản đã đóng</p></div>
        <BangDoanhThu hocPhi={hocPhi} tenLop={tenLop} nam={nam} />
      </section>
      <DaNhanTheoNgay />
    </div>
  )
}
