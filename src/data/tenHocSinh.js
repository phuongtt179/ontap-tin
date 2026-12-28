// Tầng dữ liệu — họ tên học sinh từ bảng nối (Google Sheet riêng của giáo viên, qua /api/ten-hoc-sinh).
// Công tắc VITE_BANG_NOI=1. Không bật → mọi hàm giữ nguyên kết quả của Neon, app chạy y như trước.
// Bảng nối lỗi / chậm → vẫn hiện những gì Neon có (họ tên cũ, hoặc mã sau khi đã xoá tên), không chặn trang.
import { apiFetch } from '../lib/apiFetch'
import { cheTenTrongTenTep } from '../domain/maHocSinh'

/** đã bật bảng nối họ tên chưa (VITE_BANG_NOI=1) */
export const BAT_BANG_NOI = import.meta.env.VITE_BANG_NOI === '1'
const GIU_MS = 5 * 60 * 1000
const CHO_MS = 6000

let cua = null       // người đang đăng nhập — đổi người là bỏ bộ nhớ
let nho = null       // { luc, hua: Promise<Map id → { ma, ten }> }
let cuaToi = null    // { ma, ten } của chính học sinh đang đăng nhập

const LOI = {
  no_config: 'máy chủ chưa khai báo bảng nối',
  trung_ma: 'mã học sinh bị trùng, thử lại',
  forbidden: 'tài khoản này không có quyền',
}

async function goiBangNoi(body) {
  const r = await apiFetch('/api/ten-hoc-sinh', body)
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(LOI[d.error] || 'không đọc ghi được bảng nối họ tên')
  return d
}

/** bảng nối đầy đủ → Map id → { ma, ten }; NÉM lỗi khi không đọc được (nhớ 5 phút) */
export function docBangTen() {
  if (nho && Date.now() - nho.luc < GIU_MS) return nho.hua
  const hua = goiBangNoi({ viec: 'doc' }).then(d => new Map((d.ds || []).map(x => [x.id, { ma: x.ma, ten: x.ten }])))
  const moi = { luc: Date.now(), hua }
  nho = moi
  hua.catch(() => { if (nho === moi) nho = null })
  return hua
}

/** như docBangTen nhưng lỗi / quá 6 giây thì trả bảng rỗng */
async function bangTenNeuCo() {
  let hen
  const hetGio = new Promise(xong => { hen = setTimeout(() => xong(new Map()), CHO_MS) })
  try { return await Promise.race([docBangTen(), hetGio]) } catch { return new Map() } finally { clearTimeout(hen) }
}

/**
 * Chạy truy vấn Neon và điền họ tên từ bảng nối. `gan(dong, tenCua)` trả dòng đã điền; tenCua(id, tenCu) → họ tên.
 * `xep`: hàm so sánh để xếp lại theo họ tên (Neon chỉ xếp được theo thứ nó có).
 */
export async function kemHoTen(truyVan, gan, xep) {
  if (!BAT_BANG_NOI) return truyVan
  const [kq, bang] = await Promise.all([truyVan, bangTenNeuCo()])
  if (!Array.isArray(kq.data)) return kq
  const tenCua = (id, tenCu) => bang.get(id)?.ten || tenCu
  const data = kq.data.map(d => gan(d, tenCua))
  return { ...kq, data: xep ? data.sort(xep) : data }
}

/** hồ sơ của người vừa đăng nhập, học sinh thì điền họ tên của em (kết quả { data, error } của Neon) */
export async function kemTenCuaToi(userId, truyVan) {
  if (!BAT_BANG_NOI) return truyVan
  if (cua !== userId) { cua = userId; nho = null; cuaToi = null }
  const kq = await truyVan
  if (kq.data?.role !== 'student') return kq
  const toi = (await bangTenNeuCo()).get(userId)
  if (cua === userId) cuaToi = toi || null
  return toi?.ten ? { ...kq, data: { ...kq.data, full_name: toi.ten } } : kq
}

/** tệp em sắp nộp: họ tên của em trong tên tệp được thay bằng mã (nội dung tệp giữ nguyên) */
export function cheTenTep(tep) {
  if (!tep || !cuaToi?.ma) return tep
  const ten = cheTenTrongTenTep(tep.name, cuaToi.ten, cuaToi.ma)
  return ten === tep.name ? tep : new File([tep], ten, { type: tep.type, lastModified: tep.lastModified })
}

/** thêm / sửa họ tên 1 học sinh trong bảng nối (em mới thì kèm mã). NÉM lỗi khi không ghi được */
export async function ghiHoTen(id, ten, ma) {
  const kq = await goiBangNoi({ viec: 'ghi', id, ten, ma })
  nho = null
  return kq
}

/** xoá họ tên khỏi bảng nối khi xoá tài khoản. NÉM lỗi khi không xoá được */
export async function xoaHoTen(id) {
  await goiBangNoi({ viec: 'xoa', id })
  nho = null
}
