// Khung chung của 1 bài luyện (Python / Scratch): đang tải, không mở được, nút quay lại, thẻ đề bài; phần làm bài truyền vào children.
import { ArrowLeft, Loader2 } from 'lucide-react'
import { DO_KHO } from '../../../domain/nganHang'
import MarkdownContent from '../../ui/MarkdownContent'

export default function KhungBaiLuyen({ bai, de, onQuayLai, children }) {
  if (bai === null) return <div className="flex justify-center py-10"><Loader2 className="animate-spin text-gray-400" /></div>
  if (bai === false) return <p className="text-sm text-gray-500">Không mở được bài này. <button onClick={onQuayLai} className="text-indigo-600">Quay lại</button></p>
  return (
    <div className="space-y-4">
      <button onClick={onQuayLai} className="text-sm text-indigo-600 flex items-center gap-1"><ArrowLeft size={14} /> Danh sách bài</button>
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h2 className="text-lg font-bold text-gray-800">{bai.ten}</h2>
        <p className="text-xs text-gray-500 mb-3">{[DO_KHO[bai.do_kho], bai.dang, bai.nguon].filter(Boolean).join(' · ')}</p>
        <div className="text-sm text-gray-800"><MarkdownContent text={de ?? bai.de_bai} /></div>
      </div>
      <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">{children}</div>
    </div>
  )
}
