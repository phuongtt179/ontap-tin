// Trang Đề thi của giáo viên (/teacher/exams): danh sách đề chia nhóm Python / Scratch / Word / PowerPoint / lý thuyết
// (domain/deThi.loaiDeThi), lọc theo khoá, bật / tắt, xoá, mở kết quả. Soạn đề: components/teacher/deThi/.
import { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, BarChart2, Clock, ToggleLeft, ToggleRight, Eye, ListOrdered } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { layTatCaDeThi, xoaDeThi, datMoDeThi } from '../../data/deThi'
import { useGrades } from '../../hooks/useGrades'
import { loaiDeThi, NHOM_DE_THI, khoaCuaDeThi } from '../../domain/deThi'
import DeThiFormModal from '../../components/teacher/deThi/DeThiFormModal'
import BaiKyThiModal from '../../components/teacher/deThi/BaiKyThiModal'

/* ── ExamsPage ────────────────────────────────────────────── */
export default function ExamsPage() {
  const { canDelete } = useAuth()
  const navigate = useNavigate()
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [editExam, setEditExam] = useState(null)
  const [baiExam, setBaiExam] = useState(null)   // kỳ thi đang mở cửa sổ "Các bài"
  const [nhom, setNhom] = useState('')            // '' = tất cả
  const [chonKhoa, setChonKhoa] = useState('')    // '' = tất cả khoá
  const { grades } = useGrades()

  // Chỉ hiện vòng xoay khi đổi bộ lọc; lưu / xoá xong thì tải ngầm để giữ nguyên danh sách và vị trí đang xem
  const daTai = useRef(false)
  async function fetchExams() {
    if (!daTai.current) { daTai.current = true; setLoading(true) }
    const { data } = await layTatCaDeThi()
    setExams(data || [])
    setLoading(false)
  }

  useEffect(() => {
    let huy = false
    layTatCaDeThi().then(({ data }) => { if (!huy) { daTai.current = true; setExams(data || []); setLoading(false) } })
    return () => { huy = true }
  }, [])

  async function handleDelete(id, title) {
    if (!confirm(`Xóa đề thi "${title}"?`)) return
    const { error } = await xoaDeThi(id)
    if (error) toast.error('Xóa thất bại')
    else { toast.success('Đã xóa'); fetchExams() }
  }

  async function handleToggle(exam) {
    const { error } = await datMoDeThi(exam.id, !exam.is_active)
    if (error) toast.error('Cập nhật thất bại')
    else fetchExams()
  }

  const cacKhoa = useMemo(() => khoaCuaDeThi(exams, grades), [exams, grades])
  const khoa = cacKhoa.some(k => k.khoa === chonKhoa) ? chonKhoa : ''   // khoá vừa hết đề (xoá / đổi khoá) → về tất cả
  const deCuaKhoa = useMemo(() => (khoa ? exams.filter(e => e.grade === khoa) : exams), [exams, khoa])
  const demNhom = useMemo(() => deCuaKhoa.reduce((d, e) => { const l = loaiDeThi(e); d[l] = (d[l] || 0) + 1; return d }, {}), [deCuaKhoa])
  const hien = nhom ? deCuaKhoa.filter(e => loaiDeThi(e) === nhom) : deCuaKhoa

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Đề thi</h1>
        <button onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus size={16} /> Tạo đề thi
        </button>
      </div>

      {exams.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <select value={khoa} onChange={e => setChonKhoa(e.target.value)} aria-label="Lọc theo khoá"
            className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-gray-700 max-w-full">
            <option value="">Tất cả khoá ({exams.length})</option>
            {cacKhoa.map(k => <option key={k.khoa} value={k.khoa}>{k.khoa} ({k.so})</option>)}
          </select>
          {[['', 'Tất cả', deCuaKhoa.length], ...Object.entries(NHOM_DE_THI).map(([k, v]) => [k, v, demNhom[k] || 0])].map(([k, v, n]) => (
            <button key={k || 'all'} onClick={() => setNhom(k)}
              className={`text-sm px-3 py-1.5 rounded-full border ${nhom === k ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'}`}>
              {v} <span className={nhom === k ? 'text-indigo-100' : 'text-gray-400'}>{n}</span>
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        </div>
      ) : hien.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">{exams.length ? 'Nhóm này chưa có đề nào' : 'Chưa có đề thi nào'}</p>
          <p className="text-sm mt-1">Bấm "Tạo đề thi" để bắt đầu</p>
        </div>
      ) : (
        <div className="space-y-3">
          {hien.map(exam => (
            <div key={exam.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-gray-800">{exam.title}</span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">{NHOM_DE_THI[loaiDeThi(exam)]}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${exam.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {exam.is_active ? 'Đang mở' : 'Tắt'}
                  </span>
                </div>
                <div className="flex gap-3 mt-1 text-xs text-gray-400 flex-wrap">
                  <span>{exam.grade}</span>
                  {exam.class_names?.length > 0 && <span>· Lớp {exam.class_names.join(', ')}</span>}
                  <span>· {exam.question_ids?.length || 0} câu</span>
                  <span>· {exam.time_limit ? `${exam.time_limit} phút` : 'Không giới hạn giờ'}</span>
                  <span>· {exam.max_attempts === 0 ? 'Không giới hạn lần' : `${exam.max_attempts} lần làm`}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => handleToggle(exam)} title={exam.is_active ? 'Tắt đề' : 'Mở đề'}
                  className={`p-2 rounded-lg transition ${exam.is_active ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-100'}`}>
                  {exam.is_active ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                </button>
                <button onClick={() => navigate(`/teacher/exams/${exam.id}/results`)} className="p-2 text-gray-400 hover:text-indigo-600 transition" title="Thống kê kết quả">
                  <BarChart2 size={16} />
                </button>
                {exam.has_practical && exam.practical_type === 'python' && (
                  <button onClick={() => setBaiExam(exam)} className="p-2 text-gray-400 hover:text-indigo-600 transition flex items-center gap-1 text-xs" title="Các bài của kỳ thi (đề + test từng bài)">
                    <ListOrdered size={15} /> Các bài
                  </button>
                )}
                <button onClick={() => setEditExam(exam)} className="p-2 text-gray-400 hover:text-indigo-600 transition">
                  <Pencil size={14} />
                </button>
                {canDelete && (
                  <button onClick={() => handleDelete(exam.id, exam.title)} className="p-2 text-red-400 hover:text-red-600 transition">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {baiExam && <BaiKyThiModal exam={baiExam} onClose={() => setBaiExam(null)} />}
      {(showCreate || editExam) && (
        <DeThiFormModal
          exam={editExam}
          onClose={() => { setShowCreate(false); setEditExam(null) }}
          onDone={() => { setShowCreate(false); setEditExam(null); fetchExams() }}
        />
      )}
    </div>
  )
}
