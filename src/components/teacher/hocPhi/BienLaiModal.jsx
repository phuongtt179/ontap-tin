// Xem biên lai dạng ảnh: chia sẻ (điện thoại), sao chép dán vào Zalo, tải ảnh, in.
import { useMemo, useState } from 'react'
import { Copy, Download, Printer, Share2 } from 'lucide-react'
import KhungModal, { Nut } from '../../ui/KhungModal'
import { veBienLai } from '../../../lib/veBienLai'
import { luuTepVeMay, moTrangIn } from '../../../lib/taiVe'
import { tenTepBienLai } from '../../../domain/bienLai'

const thanhBlob = canvas => new Promise((xong, loi) => canvas.toBlob(b => b ? xong(b) : loi(new Error('khong_tao_duoc_anh')), 'image/png'))
const coSaoChep = () => typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write
const coChiaSe = () => !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] })

export default function BienLaiModal({ bienLai, onDong }) {
  const canvas = useMemo(() => veBienLai(bienLai), [bienLai])
  const anh = useMemo(() => canvas.toDataURL('image/png'), [canvas])
  const [tin, setTin] = useState('')
  const tep = tenTepBienLai(bienLai)

  async function chiaSe() {
    try {
      await navigator.share({ files: [new File([await thanhBlob(canvas)], tep, { type: 'image/png' })] })
    } catch (e) {
      if (e.name !== 'AbortError') setTin('Không chia sẻ được, hãy tải ảnh về rồi gửi.')
    }
  }
  async function saoChep() {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': thanhBlob(canvas) })])
      setTin('Đã sao chép ảnh, dán vào Zalo để gửi.')
    } catch { setTin('Không sao chép được, hãy tải ảnh về rồi gửi.') }
  }
  function inRa() {
    const duoc = moTrangIn(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${tep}</title><style>@page{margin:10mm}body{margin:0}img{width:148mm;max-width:100%}</style></head><body><img src="${anh}"></body></html>`)
    if (!duoc) setTin('Trình duyệt chặn cửa sổ in, hãy cho phép cửa sổ bật lên.')
  }

  return (
    <KhungModal tieuDe="Biên lai học phí" onDong={onDong}>
      <img src={anh} alt={`Biên lai học phí của ${bienLai.ten}`} className="w-full border border-gray-200 rounded-lg" />
      {tin && <p role="status" className="text-sm text-indigo-700">{tin}</p>}
      <div className="grid grid-cols-2 gap-2">
        {coChiaSe() && <Nut kieu="phu" onClick={chiaSe}><Share2 size={15} /> Chia sẻ</Nut>}
        {coSaoChep() && <Nut kieu="phu" onClick={saoChep}><Copy size={15} /> Sao chép ảnh</Nut>}
        <Nut kieu="phu" onClick={() => luuTepVeMay(anh, tep)}><Download size={15} /> Tải ảnh</Nut>
        <Nut kieu="phu" onClick={inRa}><Printer size={15} /> In</Nut>
      </div>
    </KhungModal>
  )
}
