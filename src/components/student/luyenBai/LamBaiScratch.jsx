// Làm 1 bài luyện kĩ năng Scratch: đọc đề, chọn tệp .sb3, tự tick các mục "Tự kiểm tra", nộp → máy chủ kiểm tra cấu trúc
// (api/thi-python.js, luyen_bai_id + du_an). Trình duyệt chỉ gửi project.json tách từ tệp (không tải tệp lên Cloudinary).
// Quy tắc: domain/scratchLuyen.js · dữ liệu: data/nganHang.js.
import { useState } from 'react'
import JSZip from 'jszip'
import toast from 'react-hot-toast'
import { Loader2, Send, Upload } from 'lucide-react'
import { useBaiLuyen } from '../../../hooks/useBaiLuyen'
import { apiFetch } from '../../../lib/apiFetch'
import { tachTuKiem } from '../../../domain/scratchLuyen'
import KhungBaiLuyen from './KhungBaiLuyen'

const LOI = {
  cho_chut: 'Em nộp nhanh quá — chờ khoảng 10 giây rồi nộp lại nhé.',
  forbidden: 'Bài này chưa mở cho khoá của em.',
  tep_khong_hop_le: 'Tệp không phải bài Scratch (.sb3). Em lưu lại bằng Tập tin → Lưu về máy tính nhé.',
  tep_qua_lon: 'Bài quá lớn, em bỏ bớt nhân vật / âm thanh không dùng rồi nộp lại nhé.',
}

export default function LamBaiScratch({ baiId, userId, onQuayLai, onCham }) {
  const { bai, cacLan, setCacLan } = useBaiLuyen(baiId, userId)
  const [duAn, setDuAn] = useState('')
  const [tenFile, setTenFile] = useState('')
  const [tick, setTick] = useState([])
  const [dang, setDang] = useState(false)

  async function chonFile(e) {
    const f = e.target.files?.[0]
    if (!f) return
    if (!/\.sb3$/i.test(f.name)) { toast.error('Em chọn tệp .sb3 nhé'); return }
    try {
      const zip = await JSZip.loadAsync(f)
      setDuAn(await zip.file('project.json').async('string'))
      setTenFile(f.name)
    } catch { toast.error(LOI.tep_khong_hop_le) }
  }

  async function nop() {
    if (!duAn) { toast.error('Em chọn tệp bài làm trước'); return }
    setDang(true)
    try {
      const r = await apiFetch('/api/thi-python', { luyen_bai_id: baiId, du_an: duAn, ten_tep: tenFile, tu_kiem: tick })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { toast.error(LOI[d.error] || 'Chưa kiểm tra được, em thử lại nhé'); return }
      setCacLan(c => [{ id: Date.now(), ket_qua: { may: d.may, tu_kiem: d.tu_kiem }, diem: d.diem, created_at: new Date().toISOString() }, ...c])
      toast.success(d.diem >= 10 ? 'Đạt hết rồi! 🎉' : 'Còn vài mục chưa đạt — xem bên dưới nhé')
      onCham?.(baiId, d.diem_cao_nhat)
    } catch {
      toast.error('Chưa kiểm tra được, em thử lại nhé')
    } finally {
      setDang(false)
    }
  }

  const { de, tuKiem } = bai ? tachTuKiem(bai.de_bai) : { de: '', tuKiem: [] }
  const moiNhat = cacLan[0]
  return (
    <KhungBaiLuyen bai={bai} de={de} onQuayLai={onQuayLai}>
        <p className="text-sm text-gray-600">Làm bài trên Scratch, bấm <b>Tập tin → Lưu về máy tính</b>, rồi chọn tệp ở đây.</p>
        <label className="flex items-center gap-3 border-2 border-dashed border-gray-300 rounded-xl px-4 py-3 cursor-pointer hover:bg-gray-50">
          <Upload size={18} className="text-gray-500" />
          <span className="text-sm text-gray-700">{tenFile ? <>Đã chọn <b>{tenFile}</b> — bấm để chọn tệp khác</> : 'Chọn tệp bài làm (.sb3)'}</span>
          <input type="file" accept=".sb3" className="hidden" onChange={chonFile} />
        </label>
        {tuKiem.length > 0 && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
            <p className="text-sm font-semibold text-amber-800 mb-1.5">Em chạy thử rồi tự kiểm tra — đúng thì tick:</p>
            {tuKiem.map((m, i) => (
              <label key={i} className="flex items-start gap-2 text-sm text-gray-700 py-0.5">
                <input type="checkbox" className="mt-0.5" checked={!!tick[i]} onChange={e => setTick(t => { const n = [...t]; n[i] = e.target.checked; return n })} /> {m}
              </label>
            ))}
          </div>
        )}
        <button onClick={nop} disabled={dang || !duAn}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm disabled:opacity-50">
          {dang ? <><Loader2 size={15} className="animate-spin" /> Đang kiểm tra…</> : <><Send size={15} /> Nộp kiểm tra</>}
        </button>
        {moiNhat?.ket_qua?.may && (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm space-y-1">
            <p className="font-semibold">Lần gần nhất: {moiNhat.diem >= 10 ? '✅ Đạt' : `${moiNhat.diem}/10`} · Đã nộp {cacLan.length} lần</p>
            {moiNhat.ket_qua.may.map((k, i) => <p key={i}>{k.dat ? '✅' : '❌'} {k.ten} <span className="text-[11px] text-gray-400">(máy kiểm)</span></p>)}
            {tuKiem.map((m, i) => <p key={`t${i}`}>{moiNhat.ket_qua.tu_kiem?.[i] ? '✅' : '⬜'} {m} <span className="text-[11px] text-gray-400">(em tự kiểm)</span></p>)}
          </div>
        )}
    </KhungBaiLuyen>
  )
}
