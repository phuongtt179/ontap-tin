// Bảng lương tháng: buổi × đơn giá từng lớp, đánh dấu đã trả.
import { useState } from 'react'
import { Nut, KhungTrong } from '../../ui/KhungModal'
import { tienVN } from '../../../domain/hocPhi'

export default function BangTraLuong({ bang, onTra, onBoTra }) {
  const [hoi, setHoi] = useState('')   // id người đang hỏi lại trước khi trả / bỏ
  if (!bang.length) return <KhungTrong>Tháng này chưa ghi buổi dạy nào</KhungTrong>
  const bam = (id, viec) => { if (hoi === id) { setHoi(''); viec() } else setHoi(id) }
  return (
    <ul className="space-y-2">
      {bang.map(t => {
        const lech = t.daTra && Number(t.daTra.so_tien) !== t.thanhTien
        return (
          <li key={t.id} className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex flex-wrap items-center gap-3 text-sm">
            <div className="flex-1 min-w-[200px]">
              <p className="font-semibold text-gray-800">{t.ten} <span className="font-normal text-gray-500">· {t.tongBuoi} buổi</span></p>
              <p className="text-xs text-gray-500">{t.lop.filter(l => l.soBuoi).map(l => `${l.ten}: ${l.soBuoi} × ${tienVN(l.donGia)}`).join(' · ')}</p>
              {lech && <p className="text-xs text-amber-700">Đã trả {tienVN(t.daTra.so_tien)}, khác số tính hiện tại. Buổi dạy hoặc đơn giá đã đổi sau khi trả.</p>}
            </div>
            <span className="font-bold text-gray-800">{tienVN(t.thanhTien)}</span>
            {t.daTra
              ? <><span className="text-green-700 text-xs font-semibold">✓ Đã trả</span><Nut kieu="phu" className="!px-3 !py-1" onClick={() => bam(t.id, () => onBoTra(t))}>{hoi === t.id ? 'Bỏ dấu thật?' : 'Bỏ dấu'}</Nut></>
              : <Nut className="!px-3 !py-1.5" onClick={() => bam(t.id, () => onTra(t))}>{hoi === t.id ? `Xác nhận đã trả ${tienVN(t.thanhTien)}` : 'Đã trả'}</Nut>}
          </li>
        )
      })}
      <li className="text-right text-sm text-gray-600 px-2">Tổng: <b>{tienVN(bang.reduce((s, t) => s + t.thanhTien, 0))}</b></li>
    </ul>
  )
}
