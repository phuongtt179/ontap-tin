// Trang Buổi dạy và lương trợ giảng (chỉ giáo viên): giao lớp, ghi buổi dạy, trả lương.
import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { Plus, Pencil } from 'lucide-react'
import { DayTab, Nut, O, O_NHAP, DangTaiKhung, KhungTrong } from '../../components/ui/KhungModal'
import NguoiDayModal from '../../components/teacher/luong/NguoiDayModal'
import LuoiBuoiDay from '../../components/teacher/luong/LuoiBuoiDay'
import BangTraLuong from '../../components/teacher/luong/BangTraLuong'
import { layNguoiDay, layBuoiDay, layLuongDaTra, traLuong, boTraLuong } from '../../data/luongTroGiang'
import { layLopThuPhi } from '../../data/lopThuPhi'
import { layTroGiang } from '../../data/hoSo'
import { bangLuong } from '../../domain/hocPhi'
import { ngayVN, loiDeHieu } from '../../domain/diemDanhLop'

export default function LuongPage() {
  const [tab, setTab] = useState('buoi')
  const [nen, setNen] = useState(null)     // { nguoi, lop, taiKhoan }
  const [thang, setThang] = useState(() => ngayVN().slice(0, 7))
  const [kq, setKq] = useState(null)       // { thang, buoi, luong }
  const [chonId, setChonId] = useState('')
  const [mo, setMo] = useState(null)       // { nguoi? }

  const taiNen = useCallback(() => Promise.all([layNguoiDay(), layLopThuPhi(), layTroGiang()]).then(([a, b, c]) => {
    const error = a.error || b.error || c.error
    if (error) { toast.error(loiDeHieu(error)); return }
    setNen({ nguoi: a.data, lop: b.data, taiKhoan: c.data })
  }), [])
  const taiThang = useCallback(() => Promise.all([layBuoiDay(thang), layLuongDaTra(thang)]).then(([a, b]) => {
    if (a.error || b.error) { toast.error(loiDeHieu(a.error || b.error)); return }
    setKq({ thang, buoi: a.data, luong: b.data })
  }), [thang])
  useEffect(() => { taiNen() }, [taiNen])
  useEffect(() => { taiThang() }, [taiThang])

  async function ghiLuong(viec, tin) {
    const { error } = await viec
    if (error) toast.error(loiDeHieu(error)); else { toast.success(tin); taiThang() }
  }

  if (!nen) return <DangTaiKhung />
  const dung = kq?.thang === thang ? kq : null
  const nguoi = nen.nguoi.find(n => n.id === chonId) || nen.nguoi[0]
  const giao = nen.nguoi.flatMap(n => n.giao.map(g => ({ ...g, tro_giang_id: n.id })))
  const daNoi = new Set(nen.nguoi.filter(n => n.user_id && n.id !== mo?.nguoi?.id).map(n => n.user_id))
  return (
    <div className="p-4 md:p-8 max-w-6xl">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Buổi dạy và lương trợ giảng</h1>
      <DayTab ds={[['buoi', 'Buổi dạy'], ['luong', 'Lương'], ['nguoi', 'Người dạy và lớp được giao']]} chon={tab} onChon={setTab} />
      {tab !== 'nguoi' && (
        <div className="grid grid-cols-2 gap-3 max-w-lg mb-4">
          <O nhan="Tháng" type="month" value={thang} onChange={e => e.target.value && setThang(e.target.value)} />
          {tab === 'buoi' && nguoi && <O nhan="Trợ giảng"><select value={nguoi.id} onChange={e => setChonId(e.target.value)} className={O_NHAP}>{nen.nguoi.map(n => <option key={n.id} value={n.id}>{n.ten}</option>)}</select></O>}
        </div>
      )}
      {tab !== 'nguoi' && !dung && <DangTaiKhung />}
      {tab === 'buoi' && dung && (nguoi
        ? <LuoiBuoiDay key={`${nguoi.id}|${thang}`} nguoi={nguoi} cacLop={nen.lop} buoi={dung.buoi.filter(b => b.tro_giang_id === nguoi.id)} thang={thang} onXong={taiThang} />
        : <KhungTrong>Chưa có trợ giảng nào</KhungTrong>)}
      {tab === 'luong' && dung && <BangTraLuong bang={bangLuong(nen.nguoi, nen.lop, dung.buoi, giao, dung.luong)}
        onTra={t => ghiLuong(traLuong(t.id, thang, t.thanhTien), 'Đã ghi trả lương')} onBoTra={t => ghiLuong(boTraLuong(t.daTra.id), 'Đã bỏ dấu trả lương')} />}
      {tab === 'nguoi' && (
        <div className="space-y-3">
          <Nut onClick={() => setMo({})}><Plus size={15} /> Thêm trợ giảng</Nut>
          <ul className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
            {nen.nguoi.map(n => (
              <li key={n.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                <div className="flex-1"><b className="text-gray-800">{n.ten}</b>{!n.user_id && <span className="ml-2 text-xs text-amber-700">chưa nối tài khoản, chưa điểm danh được</span>}
                  <p className="text-xs text-gray-500">{n.giao.map(g => nen.lop.find(l => l.id === g.lop_id)?.ten).filter(Boolean).join(', ') || 'Chưa giao lớp'}</p></div>
                <Nut kieu="phu" className="!px-3 !py-1" onClick={() => setMo({ nguoi: n })}><Pencil size={13} /> Sửa</Nut>
              </li>
            ))}
          </ul>
        </div>
      )}
      {mo && <NguoiDayModal nguoi={mo.nguoi} cacLop={nen.lop.filter(l => l.trang_thai === 'active' || mo.nguoi?.giao.some(g => g.lop_id === l.id))} taiKhoan={nen.taiKhoan} daNoi={daNoi} onDong={() => setMo(null)} onXong={() => { setMo(null); taiNen() }} />}
    </div>
  )
}
