// Trang Chấm bài — dòng cảnh báo bài nộp trùng tệp với bạn khác. Chỉ giáo viên thấy.
import { Copy } from 'lucide-react'
import { cauBaoTrung } from '../../../domain/dauTep'

export default function CanhBaoTrung({ trung }) {
  if (!trung) return null
  return (
    <div className="flex items-start gap-1.5 text-xs text-orange-800 bg-orange-50 border border-orange-200 rounded-lg px-2 py-1.5">
      <Copy size={13} className="shrink-0 mt-0.5" />
      <p><b>{cauBaoTrung(trung)}</b>
        {' '}({trung.ten_bai}, nộp {new Date(trung.luc).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}).
        {' '}Thầy cô nên hỏi lại hai em trước khi chốt mức.</p>
    </div>
  )
}
