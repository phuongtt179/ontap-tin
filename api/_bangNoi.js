// Bảng nối mã ↔ họ tên học sinh, nằm trong Google Sheet riêng của giáo viên (không ở Neon / Supabase).
// Máy chủ đọc ghi bằng tài khoản máy (service account) được chia sẻ quyền sửa đúng 1 tệp này.
// Cột: A mã tài khoản trong app · B mã học sinh · C họ tên · D tên đăng nhập cũ. Dòng 1 là tiêu đề.
// Biến môi trường (Vercel, KHÔNG có tiền tố VITE_): BANG_NOI_SHEET_ID, GOOGLE_SA_EMAIL, GOOGLE_SA_KEY.
// ⚠ Không ghi họ tên ra nhật ký máy chủ.
import crypto from 'crypto'

const PHAM_VI = 'https://www.googleapis.com/auth/spreadsheets'
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url')
let the = null   // thẻ truy cập Google đang dùng { gia_tri, het_han }

const cauHinh = () => ({
  sheet: process.env.BANG_NOI_SHEET_ID,
  email: process.env.GOOGLE_SA_EMAIL,
  khoa: (process.env.GOOGLE_SA_KEY || '').replace(/\\n/g, '\n'),
})

/** đã khai báo đủ biến môi trường của bảng nối chưa */
export const coBangNoi = () => { const c = cauHinh(); return !!(c.sheet && c.email && c.khoa) }

async function layThe() {
  const bayGio = Math.floor(Date.now() / 1000)
  if (the && the.het_han > bayGio + 60) return the.gia_tri
  const { email, khoa } = cauHinh()
  const noiDung = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: email, scope: PHAM_VI, aud: 'https://oauth2.googleapis.com/token', iat: bayGio, exp: bayGio + 3600 })}`
  const ky = crypto.createSign('RSA-SHA256').update(noiDung).sign(khoa, 'base64url')
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${noiDung}.${ky}` }).toString(),
  })
  if (!r.ok) throw new Error(`google_the_${r.status}`)
  const d = await r.json()
  the = { gia_tri: d.access_token, het_han: bayGio + (d.expires_in || 3600) }
  return the.gia_tri
}

async function goiSheet(duong, method = 'GET', body) {
  const r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${cauHinh().sheet}/values${duong}`, {
    method,
    headers: { Authorization: `Bearer ${await layThe()}`, 'Content-Type': 'application/json' },
    ...(body && { body: JSON.stringify(body) }),
  })
  if (!r.ok) throw new Error(`google_sheet_${r.status}`)
  return r.json()
}

/** mọi dòng của bảng nối → [{ dong (số dòng trong Sheet), id, ma, ten }] (bỏ dòng trống) */
export async function docBangNoi() {
  const { values = [] } = await goiSheet('/A2:C')
  return values.map(([id, ma, ten], i) => ({ dong: i + 2, id: String(id || '').trim(), ma: String(ma || '').trim(), ten: String(ten || '').trim() }))
    .filter(d => d.id)
}

/** ghi 1 học sinh: đã có thì sửa họ tên (giữ mã cũ), chưa có thì thêm dòng mới → { ma } */
export async function ghiBangNoi({ id, ma, ten }) {
  const ds = await docBangNoi()
  const cu = ds.find(d => d.id === id)
  // RAW: Sheet giữ nguyên chữ, không hiểu "=..." là công thức
  if (cu) {
    await goiSheet(`/C${cu.dong}?valueInputOption=RAW`, 'PUT', { values: [[ten]] })
    return { ma: cu.ma }
  }
  if (!ma) throw new Error('thieu_ma')
  if (ds.some(d => d.ma === ma)) throw new Error('trung_ma')
  await goiSheet('/A1:D1:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS', 'POST', { values: [[id, ma, ten, '']] })
  return { ma }
}

/** xoá họ tên của 1 học sinh khỏi bảng nối (khi xoá tài khoản): để trống dòng đó */
export async function xoaKhoiBangNoi(id) {
  const cu = (await docBangNoi()).find(d => d.id === id)
  if (cu) await goiSheet(`/A${cu.dong}:D${cu.dong}:clear`, 'POST', {})
}
