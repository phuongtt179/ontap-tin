// Danh sách bài luyện kĩ năng Scratch xếp theo 10 chủ đề (kiểu codemath): mỗi chủ đề ghi số bài đã đạt, bấm bài để làm.
// Quy tắc chủ đề / thứ tự: domain/scratchLuyen.js.
import { CHU_DE_SCRATCH, chuDeCuaDang, sapXepBaiScratch } from '../../../domain/scratchLuyen'

export default function DanhSachScratch({ ds, diem, chuDe, onMo }) {
  const nhom = CHU_DE_SCRATCH.filter(cd => !chuDe || cd === chuDe)
    .map(cd => ({ cd, bai: sapXepBaiScratch(ds.filter(b => chuDeCuaDang(b.dang) === cd)) }))
    .filter(n => n.bai.length)
  if (!nhom.length) return <p className="text-sm text-gray-500">Không có bài nào khớp.</p>
  return (
    <div className="space-y-5">
      {nhom.map(({ cd, bai }) => (
        <section key={cd}>
          <h2 className="text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-2">
            {cd} <span className="text-xs font-normal text-gray-400">đạt {bai.filter(b => diem[b.id] >= 10).length}/{bai.length}</span>
          </h2>
          <div className="space-y-1.5">
            {bai.map(b => (
              <button key={b.id} onClick={() => onMo(b)} className="w-full text-left bg-white border border-gray-200 rounded-xl px-4 py-2.5 hover:border-indigo-300 flex items-center gap-3">
                <span className="text-lg w-6">{diem[b.id] >= 10 ? '✅' : diem[b.id] != null ? '🟡' : '⚪'}</span>
                <span className="flex-1 min-w-0">
                  <span className="font-medium text-gray-800">{b.ten}</span>
                  <span className="block text-xs text-gray-400">{b.dang}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
