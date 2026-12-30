// Tổng quan học phí (theo trang Tổng quan của app điểm danh cũ): 4 thẻ số, thu hôm nay, nợ tháng trước, tình hình tháng này, doanh thu từng năm.
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { BookOpen, Users, ClipboardCheck, Wallet } from 'lucide-react'
import { KHUNG_BANG, DAU_BANG, HANG_BANG, Nut, KhungTrong } from '../../ui/KhungModal'
import { layKhoanDaThu } from '../../../data/hocPhi'
import { layDiemDanhNgay } from '../../../data/diemDanhLop'
import { thangGon, tienVN } from '../../../domain/hocPhi'
import { tinhHinhThu, doanhThuTheoNam } from '../../../domain/tongQuanHocPhi'
import { ngayGon, ngayVN, loiDeHieu } from '../../../domain/diemDanhLop'

const SO_NO_HIEN = 10
const trieu = v => v ? `${(v / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}tr` : '–'

function The({ hinh, mau, nhan, so, phu, ...p }) {
  const Hinh = hinh
  const lop = 'flex items-center gap-3 text-left bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:border-indigo-400 transition'
  const trong = <><span className={`${mau} w-10 h-10 rounded-lg shrink-0 flex items-center justify-center text-white`}><Hinh size={20} /></span>
    <span><span className="block text-xs text-gray-500">{nhan}</span><span className="block text-xl font-bold text-gray-800">{so}</span><span className="block text-xs text-gray-500">{phu}</span></span></>
  return p.to ? <Link to={p.to} className={lop}>{trong}</Link> : <button type="button" onClick={p.onClick} className={lop}>{trong}</button>
}

const Muc = ({ ten, phu, children }) => <section className="space-y-2"><h2 className="font-bold text-gray-800">{ten} {phu && <span className="font-normal text-sm text-gray-500">{phu}</span>}</h2>{children}</section>

/** bảng khoản tiền: hàng = { khoa, ten, lop, ghiChu, tien, nut? } */
function BangKhoan({ hang, tong, mau, cotGiua }) {
  return (
    <div className={KHUNG_BANG}>
      <table className="w-full text-sm">
        <thead className={`${DAU_BANG} text-left`}><tr><th className="px-3 py-2">Họ tên</th><th className="px-3 py-2">Lớp</th><th className="px-3 py-2">{cotGiua}</th><th className="px-3 py-2 text-right">Số tiền</th></tr></thead>
        <tbody>
          {hang.map(r => <tr key={r.khoa} className={HANG_BANG}><td className="px-3 py-2 font-medium text-gray-800">{r.ten}{r.ghiChu && <span className="block text-xs font-normal text-amber-700">{r.ghiChu}</span>}</td><td className="px-3 py-2">{r.lop}</td><td className="px-3 py-2">{r.thang}</td><td className={`px-3 py-2 text-right whitespace-nowrap font-semibold ${mau}`}>{tienVN(r.tien)}{r.nut}</td></tr>)}
          <tr className="border-t-2 border-indigo-600 bg-indigo-100 font-bold"><td colSpan={3} className="px-3 py-2">Tổng</td><td className={`px-3 py-2 text-right whitespace-nowrap ${mau}`}>{tienVN(tong)}</td></tr>
        </tbody>
      </table>
    </div>
  )
}

/** tong = data/hocPhi.layTongHopHocPhi; no = domain/hocPhi.khoanNo; onGhi(khoản) mở cửa sổ thu tiền; onTab(khoá) đổi tab */
export default function TabTongQuan({ tong, no, onGhi, onTab }) {
  const homNay = ngayVN(), thang = homNay.slice(0, 7)
  const [ngay, setNgay] = useState(null)   // { thu: khoản thu hôm nay, diemDanh: lượt điểm danh hôm nay }
  useEffect(() => {   // tong đổi (vừa thu thêm) → đọc lại
    let conDung = true
    Promise.all([layKhoanDaThu(thang), layDiemDanhNgay(homNay)]).then(([a, b]) => {
      if (!conDung) return
      if (a.error || b.error) { toast.error(loiDeHieu(a.error || b.error)); return }
      setNgay({ thu: a.data.filter(k => k.ngay_dong === homNay), diemDanh: b.data })
    })
    return () => { conDung = false }
  }, [tong, thang, homNay])

  const t = tinhHinhThu(tong.dsEmLop, tong.hocPhi, thang)
  const coMat = ngay?.diemDanh.filter(d => d.trang_thai === 'present').length
  const cong = (ds, so) => ds.reduce((s, k) => s + Number(so(k)), 0)
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <The hinh={BookOpen} mau="bg-blue-500" nhan="Lớp đang thu phí" so={t.soLop} to="/teacher/lop-thu-phi" />
        <The hinh={Users} mau="bg-green-600" nhan="Học sinh đang thu phí" so={t.soEm} to="/teacher/lop-thu-phi" />
        <The hinh={ClipboardCheck} mau="bg-amber-500" nhan="Có mặt hôm nay" so={ngay ? `${coMat}/${ngay.diemDanh.length}` : '…'} phu={ngay && !ngay.diemDanh.length ? 'Chưa điểm danh lớp nào' : ''} to="/teacher/attendance" />
        <The hinh={Wallet} mau="bg-purple-600" nhan={`Đã đóng tháng ${thangGon(thang)}`} so={`${t.daDong}/${t.daDong + t.chuaDong}`} phu="khoản" onClick={() => onTab('lop')} />
      </div>

      <Muc ten={`Học phí tháng ${thangGon(thang)}`}>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <p className="text-gray-500">Đã thu ({t.daDong} khoản)<b className="block text-lg text-green-700">{tienVN(t.tienDaDong)}</b></p>
            <p className="text-gray-500">Chưa thu ({t.chuaDong} khoản)<b className="block text-lg text-red-600">{tienVN(t.tienChuaDong)}</b></p>
            <p className="text-gray-500">Tổng dự kiến<b className="block text-lg text-gray-800">{tienVN(t.tienDaDong + t.tienChuaDong)}</b></p>
          </div>
          <div className="h-3 rounded-full bg-gray-200 overflow-hidden"><div className="h-full bg-indigo-600" style={{ width: `${t.phanTram}%` }} /></div>
          <p className="text-sm text-gray-600 text-center">Đã thu {t.phanTram}% số tiền</p>
        </div>
      </Muc>

      <Muc ten="Thu hôm nay" phu={ngayGon(homNay, true)}>
        {!ngay ? <KhungTrong>Đang tải…</KhungTrong> : !ngay.thu.length ? <KhungTrong>Hôm nay chưa thu khoản nào</KhungTrong>
          : <BangKhoan cotGiua="Tháng" mau="text-green-700" tong={cong(ngay.thu, k => k.so_tien)} hang={ngay.thu.map(k => ({ khoa: k.id, ten: k.em?.ten, lop: k.lop?.ten, thang: thangGon(k.thang), ghiChu: k.ghi_chu, tien: k.so_tien }))} />}
      </Muc>

      <Muc ten="Nợ các tháng trước" phu={no.length ? `${no.length} khoản` : ''}>
        {!no.length ? <KhungTrong>Không còn khoản nợ nào của các tháng trước</KhungTrong>
          : <BangKhoan cotGiua="Tháng nợ" mau="text-red-600" tong={cong(no, k => k.soTien)} hang={no.slice(0, SO_NO_HIEN).map(k => ({ khoa: `${k.hoc_sinh_id}|${k.lop_id}|${k.thang}`, ten: k.ten, lop: k.lop, thang: thangGon(k.thang), ghiChu: k.ghiChuEm, tien: k.soTien, nut: <Nut className="!px-3 !py-1 mt-1 ml-auto !flex sm:!inline-flex sm:mt-0 sm:ml-3" onClick={() => onGhi(k)}>Thu</Nut> }))} />}
        {no.length > SO_NO_HIEN && <button type="button" onClick={() => onTab('no')} className="text-sm text-indigo-600">Đang hiện {SO_NO_HIEN} khoản mới nhất, xem đủ {no.length} khoản</button>}
      </Muc>

      <Muc ten="Doanh thu theo năm" phu="tính theo tháng học phí, chỉ khoản đã đóng">
        {doanhThuTheoNam(tong.hocPhi, thang).map(n => (
          <div key={n.nam} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm space-y-3">
            <p className="flex justify-between font-bold text-gray-800"><span>Năm {n.nam}</span><span className="text-lg text-green-700">{tienVN(n.tong)}</span></p>
            <div className="grid grid-cols-4 gap-2 text-center">{n.quy.map((v, i) => <div key={i} className="bg-indigo-600 text-white rounded-lg py-2"><p className="text-xs">Quý {i + 1}</p><p className="font-bold">{trieu(v)}</p></div>)}</div>
            <div className="grid grid-cols-4 md:grid-cols-12 gap-2 text-center">{n.thang.map(m => <div key={m.thang} className="bg-indigo-50 rounded-lg py-2"><p className="text-xs text-gray-500">T{Number(m.thang.slice(5))}</p><p className="text-sm font-semibold text-indigo-900">{trieu(m.tien)}</p></div>)}</div>
          </div>
        ))}
      </Muc>
    </div>
  )
}
