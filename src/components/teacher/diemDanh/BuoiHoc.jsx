// Điểm danh 1 buổi: bấm vào tên để đổi có mặt ↔ vắng, thêm em học bù, lưu. Làm cho điện thoại trước.
import { useState } from 'react'
import { Save, Trash2, UserPlus, X, AlertTriangle, StickyNote } from 'lucide-react'
import { Nut, O, O_NHAP, DangTaiKhung, KhungTrong } from '../../ui/KhungModal'
import { demDau, coLichNgay, ngayKemThu, ngayVN } from '../../../domain/diemDanhLop'
import HocBuModal from './HocBuModal'

const NHAN = {
  present: ['Có mặt', 'bg-green-100 text-green-700'], absent: ['Vắng', 'bg-red-100 text-red-700'], '': ['Chưa ghi', 'bg-gray-100 text-gray-500'],
}

export function DongEm({ d, stt, onBam, onGhiChu }) {
  const [mo, setMo] = useState(false)
  const [chu, mau] = d.tt ? NHAN[d.tt] : d.hoc_hom_nay ? NHAN[''] : ['Không có lịch', 'bg-gray-50 text-gray-400']
  return (
    <li className={`border-b border-gray-100 last:border-0 ${d.tt === 'absent' ? 'bg-red-50/60' : ''}`}>
      <div className="flex items-center">
        <button type="button" onClick={onBam} className="flex-1 flex items-center gap-3 px-4 py-3 text-left min-w-0">
          <span className="w-6 text-xs text-gray-400 shrink-0">{stt}</span>
          <span className="flex-1 min-w-0">
            <span className={`block truncate font-medium ${d.hoc_hom_nay ? 'text-gray-800' : 'text-gray-400'}`}>{d.ten}</span>
            {d.da_bu_ngay && <span className="block text-xs text-indigo-600">Đã học bù {ngayKemThu(d.da_bu_ngay)}</span>}
          </span>
          <span className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${mau}`}>{chu}</span>
        </button>
        <button type="button" onClick={() => setMo(m => !m)} aria-label={`Ghi chú của ${d.ten}`}
          className={`p-3 ${d.ghi_chu ? 'text-amber-500' : 'text-gray-300 hover:text-gray-500'}`}><StickyNote size={16} /></button>
      </div>
      {mo && <div className="px-4 pb-3"><input value={d.ghi_chu || ''} onChange={e => onGhiChu(e.target.value)} placeholder="Ghi chú, vd: xin nghỉ ốm" className={O_NHAP} /></div>}
    </li>
  )
}

export default function BuoiHoc({ h }) {
  const [themBu, setThemBu] = useState(false)
  const [hoiXoa, setHoiXoa] = useState(false)
  const dem = demDau(h.dong)
  if (h.cacLop === null) return <DangTaiKhung />
  if (!h.cacLop.length) return <KhungTrong>Bạn chưa được giao lớp nào để điểm danh. Hãy nhắn thầy giao lớp.</KhungTrong>
  return (
    <div className="space-y-4 pb-20">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white border border-gray-200 rounded-xl p-4">
        <O nhan="Lớp">
          <select value={h.lopId} onChange={e => h.chonLop(e.target.value)} className={O_NHAP}>
            <option value="">-- Chọn lớp --</option>
            {h.cacLop.map(l => <option key={l.id} value={l.id}>{l.ten} · {l.mon}{l.lich ? ` (${l.lich})` : ''}{l.da_diem_danh ? ' ✓' : ''}</option>)}
          </select>
        </O>
        <O nhan="Ngày" type="date" value={h.ngay} max={ngayVN()} onChange={e => h.chonNgay(e.target.value)} />
        {h.lop && !coLichNgay(h.lop, h.ngay) && (
          <p className="sm:col-span-2 flex items-center gap-2 text-sm text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
            <AlertTriangle size={16} className="shrink-0" /> Lớp {h.lop.ten} không có lịch {ngayKemThu(h.ngay)}. Hãy xem lại đã chọn đúng lớp chưa.
          </p>
        )}
      </div>

      {!h.lopId ? <KhungTrong>Hôm nay không có lớp nào theo lịch. Chọn lớp để điểm danh.</KhungTrong>
        : h.dangTai ? <DangTaiKhung />
        : !h.dong.length ? <KhungTrong>Lớp này chưa có học sinh</KhungTrong> : (
        <>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="text-green-700 font-semibold">{dem.coMat} có mặt</span>
            <span className="text-red-600 font-semibold">{dem.vang} vắng</span>
            {dem.chuaGhi > 0 && <span className="text-gray-500">{dem.chuaGhi} chưa ghi</span>}
            {h.hocBu.length > 0 && <span className="text-indigo-600 font-semibold">{h.hocBu.length} học bù</span>}
            <span className="ml-auto text-xs text-gray-400">{h.doi ? 'Có thay đổi chưa lưu' : h.daLuu ? 'Đã lưu' : 'Buổi này chưa điểm danh'}</span>
          </div>
          <ul className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            {h.dong.map((d, i) => <DongEm key={d.hoc_sinh_id} d={d} stt={i + 1} onBam={() => h.bam(d.hoc_sinh_id)} onGhiChu={v => h.ghiChuEm(d.hoc_sinh_id, v)} />)}
          </ul>

          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-gray-700">Em lớp khác đến học bù</p>
              <Nut kieu="phu" onClick={() => setThemBu(true)}><UserPlus size={15} /> Thêm em học bù</Nut>
            </div>
            {h.hocBu.map(b => (
              <div key={b.id} className="flex items-center gap-3 mt-3 text-sm">
                <span className="flex-1 min-w-0">
                  <span className="font-medium text-gray-800">{b.ten}</span> <span className="text-gray-500">· lớp {b.lop_goc}</span>
                  <span className="block text-xs text-gray-500">{b.bu_cho_ngay ? `Bù buổi vắng ${ngayKemThu(b.bu_cho_ngay)}` : 'Chưa rõ bù buổi nào'}{b.ghi_chu ? ` · ${b.ghi_chu}` : ''}</span>
                </span>
                <button type="button" onClick={() => h.boBu(b.id)} aria-label={`Bỏ lượt học bù của ${b.ten}`} className="text-gray-300 hover:text-red-500 p-1"><X size={16} /></button>
              </div>
            ))}
          </div>

          <div className="fixed bottom-0 inset-x-0 md:static bg-white md:bg-transparent border-t md:border-0 border-gray-200 p-3 md:p-0 flex gap-2 z-20">
            <Nut onClick={h.luu} dangChay={h.dangLuu} className="flex-1 md:flex-none py-3 md:py-2"><Save size={16} /> Lưu điểm danh</Nut>
            {h.daLuu && (hoiXoa
              ? <Nut kieu="nguyHiem" onClick={() => { setHoiXoa(false); h.xoa() }}>Xoá thật buổi này?</Nut>
              : <Nut kieu="nguyHiem" onClick={() => setHoiXoa(true)}><Trash2 size={15} /> Xoá buổi</Nut>)}
          </div>
        </>
      )}
      {themBu && <HocBuModal lop={h.lop} ngay={h.ngay} onDong={() => setThemBu(false)} onXong={() => { setThemBu(false); h.taiHocBu() }} />}
    </div>
  )
}
