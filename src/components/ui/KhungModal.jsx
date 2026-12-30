// Khung cửa sổ nổi dùng chung: tiêu đề, nút đóng, nội dung cuộn, chân (nút bấm).
import { X, Loader2 } from 'lucide-react'

export default function KhungModal({ tieuDe, phu, onDong, chan, rong = 'max-w-md', children }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3">
      <div role="dialog" aria-label={tieuDe} className={`bg-white rounded-2xl shadow-2xl w-full ${rong} max-h-[92vh] flex flex-col`}>
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-base font-bold text-gray-800">{tieuDe}</h2>
            {phu && <p className="text-xs text-gray-500 mt-0.5">{phu}</p>}
          </div>
          <button type="button" onClick={onDong} aria-label="Đóng" className="text-gray-400 hover:text-gray-600 p-1"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-auto p-5 space-y-4">{children}</div>
        {chan && <div className="flex flex-wrap gap-2 justify-end px-5 py-3 border-t border-gray-200">{chan}</div>}
      </div>
    </div>
  )
}

const KIEU = {
  chinh: 'bg-indigo-600 text-white hover:bg-indigo-700',
  phu: 'border border-gray-300 text-gray-700 hover:bg-gray-50',
  nguyHiem: 'border border-red-300 text-red-600 hover:bg-red-50',
}
/** nút bấm: kieu 'chinh' | 'phu' | 'nguyHiem', dangChay → vòng xoay */
export function Nut({ kieu = 'chinh', dangChay, children, className = '', ...p }) {
  return (
    <button type="button" {...p} disabled={p.disabled || dangChay}
      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50 ${KIEU[kieu]} ${className}`}>
      {dangChay && <Loader2 size={14} className="animate-spin" />}{children}
    </button>
  )
}

export const O_NHAP = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500'

/** 1 ô của form: nhãn + ô nhập (children) hoặc input theo props */
export function O({ nhan, goiY, children, ...p }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-gray-600 mb-1">{nhan}</span>
      {children || <input className={O_NHAP} {...p} />}
      {goiY && <span className="block text-xs text-gray-400 mt-1">{goiY}</span>}
    </label>
  )
}

/** vòng xoay đang tải */
export const DangTaiKhung = () => <div className="flex justify-center py-16"><Loader2 size={28} className="animate-spin text-indigo-600" /></div>

/** hộp trống có chữ */
export const KhungTrong = ({ children }) => <div className="text-center py-12 text-gray-400 text-sm bg-white border border-gray-200 rounded-xl">{children}</div>

/** khung bao bảng số liệu (cuộn ngang khi hẹp) */
export const KHUNG_BANG = 'bg-white border border-indigo-200 rounded-xl shadow-sm overflow-x-auto'
/** hàng tiêu đề bảng: nền đậm, chữ trắng */
export const DAU_BANG = 'bg-indigo-600 text-white font-semibold'
/** hàng của bảng: xen màu, rê chuột nổi lên */
export const HANG_BANG = 'border-t border-gray-200 bg-white even:bg-indigo-50 hover:bg-indigo-100'

/** dãy tab: ds = [[khoá, tên]] */
export function DayTab({ ds, chon, onChon }) {
  return (
    <div role="tablist" className="flex gap-1 mb-5 border-b border-gray-200 overflow-x-auto overflow-y-hidden">
      {ds.map(([k, ten]) => (
        <button key={k} type="button" role="tab" aria-selected={chon === k} onClick={() => onChon(k)}
          className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition
            ${chon === k ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>{ten}</button>
      ))}
    </div>
  )
}
