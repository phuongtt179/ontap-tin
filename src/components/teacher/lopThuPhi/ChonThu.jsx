// Dãy nút chọn các ngày học trong tuần (1 = thứ Hai … 7 = Chủ nhật).
import { TEN_THU } from '../../../domain/diemDanhLop'

export default function ChonThu({ chon, onDoi, trong = [1, 2, 3, 4, 5, 6, 7] }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {trong.map(t => {
        const co = chon.includes(t)
        return <button key={t} type="button" aria-pressed={co} onClick={() => onDoi(co ? chon.filter(x => x !== t) : [...chon, t].sort((a, b) => a - b))}
          className={`w-10 py-1 rounded-lg text-xs font-semibold border ${co ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-gray-300 text-gray-500'}`}>{TEN_THU[t]}</button>
      })}
    </span>
  )
}
