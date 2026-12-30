// Trang Học phí (chỉ giáo viên): thu theo lớp, theo em, còn nợ, doanh thu.
import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { DayTab, DangTaiKhung } from '../../components/ui/KhungModal'
import TabThuTheoLop from '../../components/teacher/hocPhi/TabThuTheoLop'
import TabHocPhiCuaEm from '../../components/teacher/hocPhi/TabHocPhiCuaEm'
import TabConNo from '../../components/teacher/hocPhi/TabConNo'
import TabDoanhThu from '../../components/teacher/hocPhi/TabDoanhThu'
import DongTienModal from '../../components/teacher/hocPhi/DongTienModal'
import BienLaiModal from '../../components/teacher/hocPhi/BienLaiModal'
import { layLopThuPhi, layTenMoiLop, layEmThuPhi } from '../../data/lopThuPhi'
import { layTongHopHocPhi } from '../../data/hocPhi'
import { khoanNo } from '../../domain/hocPhi'
import { ngayVN, loiDeHieu } from '../../domain/diemDanhLop'

export default function HocPhiPage() {
  const [tab, setTab] = useState('lop')
  const [nen, setNen] = useState(null)       // { lop, tenLop, em }
  const [tong, setTong] = useState(null)     // { dsEmLop, hocPhi }
  const [dangGhi, setDangGhi] = useState(null) // { khoan, taiLai }
  const [bienLai, setBienLai] = useState(null)

  useEffect(() => {
    Promise.all([layLopThuPhi(), layTenMoiLop(), layEmThuPhi()]).then(([a, b, c]) => {
      const error = a.error || b.error || c.error
      if (error) { toast.error(loiDeHieu(error)); return }
      setNen({ lop: a.data, tenLop: b.data, em: c.data })
    })
  }, [])

  const taiTong = useCallback(() => layTongHopHocPhi().then(({ data, error }) => {
    if (error) toast.error(loiDeHieu(error)); else setTong(data)
  }), [])
  function doiTab(t) { setTab(t); if (t === 'no' || t === 'doanhthu') { setTong(null); taiTong() } }

  function ghiXong(daDong) {
    dangGhi.taiLai()
    setDangGhi(null)
    if (daDong) setBienLai(daDong)
  }
  const ghi = (khoan, taiLai) => setDangGhi({ khoan, taiLai })

  if (!nen) return <DangTaiKhung />
  const dangMo = nen.lop.filter(l => l.trang_thai === 'active')
  return (
    <div className={`p-4 md:p-8 ${tab === 'doanhthu' ? 'max-w-[1500px]' : 'max-w-6xl'}`}>
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Học phí</h1>
      <DayTab ds={[['lop', 'Theo lớp'], ['em', 'Theo học sinh'], ['no', 'Còn nợ'], ['doanhthu', 'Doanh thu']]} chon={tab} onChon={doiTab} />
      {tab === 'lop' && <TabThuTheoLop cacLop={dangMo} onGhi={ghi} onBienLai={setBienLai} />}
      {tab === 'em' && <TabHocPhiCuaEm cacEm={nen.em} cacLop={nen.lop} onGhi={ghi} onBienLai={setBienLai} />}
      {tab === 'no' && (tong ? <TabConNo no={khoanNo(tong.dsEmLop, tong.hocPhi, ngayVN().slice(0, 7))} cacLop={dangMo} onGhi={k => ghi(k, taiTong)} /> : <DangTaiKhung />)}
      {tab === 'doanhthu' && (tong ? <TabDoanhThu hocPhi={tong.hocPhi} tenLop={nen.tenLop} /> : <DangTaiKhung />)}
      {dangGhi && <DongTienModal khoan={dangGhi.khoan} onDong={() => setDangGhi(null)} onXong={ghiXong} />}
      {bienLai && <BienLaiModal bienLai={bienLai} onDong={() => setBienLai(null)} />}
    </div>
  )
}
