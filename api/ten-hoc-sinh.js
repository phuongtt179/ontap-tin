// Họ tên học sinh lấy từ bảng nối (Google Sheet của giáo viên), xem api/_bangNoi.js.
//   { viec: 'doc' }               giáo viên / trợ giảng: mọi em · học sinh: CHỈ tên của chính mình → { ds: [{ id, ma, ten }] }
//   { viec: 'ghi', id, ma, ten }  giáo viên / trợ giảng: thêm hoặc sửa họ tên 1 em → { ma }
//   { viec: 'xoa', id }           giáo viên: xoá họ tên khỏi bảng nối (khi xoá tài khoản)
import { requireUser, STAFF } from './_auth.js'
import { coBangNoi, docBangNoi, ghiBangNoi, xoaKhoiBangNoi } from './_bangNoi.js'

export const config = { maxDuration: 15 }

const LA_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const LA_MA = /^hs\d{4,6}$/
const QUYEN_GHI = { ghi: STAFF, xoa: ['teacher'] }

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const { viec = 'doc', id, ma, ten } = req.body || {}
  const nguoi = await requireUser(req, res, QUYEN_GHI[viec] || null)
  if (!nguoi) return
  res.setHeader('Cache-Control', 'no-store')
  if (!coBangNoi()) return res.status(500).json({ error: 'no_config' })

  try {
    if (viec === 'doc') {
      const ds = (await docBangNoi()).map(d => ({ id: d.id, ma: d.ma, ten: d.ten }))
      return res.status(200).json({ ds: STAFF.includes(nguoi.role) ? ds : ds.filter(d => d.id === nguoi.id) })
    }
    if (!LA_ID.test(id || '')) return res.status(400).json({ error: 'bad_id' })
    if (viec === 'ghi') {
      const tenSach = String(ten || '').trim().slice(0, 100)
      if (!tenSach || (ma && !LA_MA.test(ma))) return res.status(400).json({ error: 'bad_input' })
      return res.status(200).json(await ghiBangNoi({ id, ma, ten: tenSach }))
    }
    if (viec === 'xoa') {
      await xoaKhoiBangNoi(id)
      return res.status(200).json({ ok: true })
    }
    return res.status(400).json({ error: 'bad_input' })
  } catch (e) {
    // chỉ trả mã lỗi, không kèm nội dung bảng
    return res.status(502).json({ error: /^(google_|trung_ma|thieu_ma)/.test(e.message) ? e.message : 'bang_noi_loi' })
  }
}
