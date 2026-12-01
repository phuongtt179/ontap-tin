// Khung soạn code Python cho học sinh (luyện bài + bài thi Python): ô soạn có tô màu (CodeMirror), mở tệp .py vào ô soạn,
// chạy thử với dữ liệu vào tự nhập (Python chạy trong trình duyệt — utils/gradePrep.runPython, quá 8 giây tự dừng).
// Bản nháp lưu trên máy em (localStorage theo luuKey) để lỡ tải lại trang không mất code; không lưu được thì vẫn dùng bình thường.
import { useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { python } from '@codemirror/lang-python'
import toast from 'react-hot-toast'
import { FolderOpen, Loader2, Play } from 'lucide-react'
import { runPython } from '../../utils/gradePrep'
import { ghiNhap } from '../../lib/banNhap'

const PHAN_MO_RONG = [python()]

export default function KhungCodePython({ code, setCode, luuKey }) {
  const [input, setInput] = useState('')
  const [ketQua, setKetQua] = useState(null)   // { stdout, stderr } | { loi }
  const [dangChay, setDangChay] = useState(false)

  function doi(v) {
    setCode(v)
    ghiNhap(luuKey, v)
  }

  async function moTep(e) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!/\.py$/i.test(f.name)) { toast.error('Em chọn tệp .py nhé'); return }
    doi(await f.text())
    toast.success(`Đã mở ${f.name}`)
  }

  async function chayThu() {
    if (!code.trim()) { toast.error('Em viết code trước đã'); return }
    setDangChay(true)
    setKetQua(null)
    const r = await runPython(code, input.endsWith('\n') || !input ? input : input + '\n')
    setKetQua(r.error ? { loi: true } : r)
    setDangChay(false)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-gray-700">Bài làm (Python)</span>
        <label className="text-xs text-indigo-600 hover:underline cursor-pointer flex items-center gap-1">
          <FolderOpen size={13} /> Mở tệp .py
          <input type="file" accept=".py" className="hidden" onChange={moTep} />
        </label>
      </div>
      <div className="border border-gray-300 rounded-lg overflow-hidden text-sm">
        <CodeMirror value={code} onChange={doi} extensions={PHAN_MO_RONG} height="340px"
          basicSetup={{ tabSize: 4, foldGutter: false, highlightActiveLine: true }} placeholder="# Viết chương trình Python ở đây" />
      </div>
      <details className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2" open>
        <summary className="text-sm font-medium text-gray-700 cursor-pointer">Chạy thử trước khi nộp</summary>
        <div className="mt-2 space-y-2">
          <textarea value={input} onChange={e => setInput(e.target.value)} rows={3} spellCheck={false}
            placeholder="Dữ liệu vào (Input) — ví dụ chép từ đề" className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-xs font-mono bg-white" />
          <button type="button" onClick={chayThu} disabled={dangChay}
            className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-900 text-white disabled:opacity-50">
            {dangChay ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />} Chạy thử
          </button>
          {dangChay && <p className="text-[11px] text-gray-500">Lần đầu máy cần tải Python (khoảng 10 MB), em chờ chút nhé.</p>}
          {ketQua && (ketQua.loi
            ? <p className="text-xs text-red-600">Chưa chạy thử được, em thử lại sau nhé.</p>
            : <div className="space-y-1">
                <pre className="bg-gray-900 text-gray-100 text-xs rounded-lg p-2 max-h-48 overflow-auto whitespace-pre-wrap">{ketQua.stdout || '(không in ra gì)'}</pre>
                {ketQua.stderr && <pre className="bg-red-50 text-red-700 text-xs rounded-lg p-2 max-h-40 overflow-auto whitespace-pre-wrap">{ketQua.stderr}</pre>}
              </div>)}
        </div>
      </details>
    </div>
  )
}
