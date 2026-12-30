// Chuyển dữ liệu app điểm danh cũ (Supabase QLHT) sang app nộp bài (Neon). Cách dùng từng bước: docs/GOP_APP_DIEM_DANH.md
//   node scripts/chuyen-diem-danh.mjs lay            đọc app cũ (CHỈ ĐỌC) → SaoLuu/diem-danh/cu.json, cũng là bản sao lưu
//   node scripts/chuyen-diem-danh.mjs sql            cu.json + noi.json → chuyen.local.sql (chưa ghi gì, chạy tệp này trên Neon khi thầy duyệt)
//   node scripts/chuyen-diem-danh.mjs sql --lam-lai  như trên, nhưng XOÁ bản đã chép trước đó rồi chép lại
//   node scripts/chuyen-diem-danh.mjs lay-moi        đọc các bảng dd_* trên Neon (CHỈ ĐỌC) → moi.json
//   node scripts/chuyen-diem-danh.mjs so [YYYY-MM]   so cu.json với moi.json, in mục lệch; còn lệch thì thoát với mã 1
// Cần trong .env: SUPABASE_PAT (cho lay), NEON_DATABASE_URL (cho lay-moi). ⚠ SaoLuu/ có dữ liệu học sinh, KHÔNG đưa lên Git.
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } from 'fs'
import { dirname, join } from 'path'
import process from 'node:process'
import { fileURLToPath } from 'url'
import { BANG_CU, BANG_MOI, bienDoi, loiTepNoi, sqlChep } from './chuyenDiemDanh/bienDoi.mjs'
import { doiChieu } from './chuyenDiemDanh/doiChieu.mjs'

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..')
const THU_MUC = process.env.THU_MUC_CHUYEN || join(GOC, 'SaoLuu', 'diem-danh')
const QLHT = 'uqesofxxggbxlebdgill'
const tep = ten => join(THU_MUC, ten)
const doc = ten => JSON.parse(readFileSync(tep(ten), 'utf8'))
const [viec, thamSo] = process.argv.slice(2)

function bien(ten) {
  const v = process.env[ten] || (existsSync(join(GOC, '.env')) && readFileSync(join(GOC, '.env'), 'utf8').match(new RegExp(`^\\s*${ten}\\s*=\\s*['\"]?([^'\"\\s]+)`, 'm'))?.[1])
  if (!v) { console.error(`Thiếu ${ten} trong .env`); process.exit(1) }
  return v
}
/** ghi tệp; tệp cũ cùng tên được giữ lại kèm giờ, không ghi đè bản sao lưu */
function ghi(ten, noiDung) {
  mkdirSync(THU_MUC, { recursive: true })
  if (existsSync(tep(ten))) renameSync(tep(ten), tep(`${new Date().toISOString().replace(/[:.]/g, '-')}-${ten}`))
  writeFileSync(tep(ten), noiDung)
  console.log(`Đã ghi ${tep(ten)}`)
}
const cauDoc = (cacBang, dau = '') => `select json_build_object(${Object.entries(cacBang).map(([b, cot]) => `'${b}', (select coalesce(json_agg(t), '[]') from (select ${cot} from ${dau}${b} order by id) t)`).join(', ')}) d`
const demDong = d => console.log(Object.entries(d).map(([b, ds]) => `${b}: ${ds.length}`).join(' · '))

const VIEC = {
  async lay() {
    const r = await fetch(`https://api.supabase.com/v1/projects/${QLHT}/database/query`, {
      method: 'POST', headers: { Authorization: `Bearer ${bien('SUPABASE_PAT')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: cauDoc(BANG_CU, 'public.'), read_only: true }),
    })
    const kq = await r.json()
    if (!r.ok || !kq[0]?.d) throw new Error(kq.message || `HTTP ${r.status}`)
    demDong(kq[0].d)
    ghi('cu.json', JSON.stringify(kq[0].d))
  },
  sql() {
    const cu = doc('cu.json')
    if (!existsSync(tep('noi.json'))) console.log('⚠ Chưa có noi.json: các em chưa được nối với tài khoản nộp bài')
    const noi = existsSync(tep('noi.json')) ? doc('noi.json') : {}
    const loi = loiTepNoi(cu, noi)
    if (loi.length) throw new Error(`Tệp noi.json sai:\n  ${loi.join('\n  ')}`)
    const moi = bienDoi(cu, noi)
    demDong(moi)
    console.log(`Nối tài khoản: ${moi.dd_hoc_sinh.filter(e => e.user_id).length}/${moi.dd_hoc_sinh.filter(e => !e.xoa_luc).length} em, ${moi.dd_tro_giang.filter(t => t.user_id).length}/${moi.dd_tro_giang.length} trợ giảng`)
    ghi('chuyen.local.sql', sqlChep(moi, { lamLai: thamSo === '--lam-lai' }))
  },
  async 'lay-moi'() {
    const { default: pg } = await import('pg')
    const c = new pg.Client({ connectionString: bien('NEON_DATABASE_URL').replace('sslmode=require', 'sslmode=verify-full') })
    await c.connect()
    try {
      await c.query('begin read only')
      const cot = Object.fromEntries(Object.keys(BANG_MOI).map(b => [b, '*']))
      const { d } = (await c.query(cauDoc(cot, 'public.'))).rows[0]
      demDong(d)
      ghi('moi.json', JSON.stringify(d))
    } finally { await c.end() }
  },
  so() {
    const thang = thamSo || new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 7)
    let lech = 0
    for (const m of doiChieu(doc('cu.json'), doc('moi.json'), thang)) {
      lech += m.lech.length
      console.log(`${m.lech.length ? '✗' : '✓'} ${m.muc}: cũ ${m.tong[0].toLocaleString('vi-VN')}, mới ${m.tong[1].toLocaleString('vi-VN')}${m.lech.length ? `, lệch ${m.lech.length} chỗ` : ''}`)
      for (const l of m.lech.slice(0, 20)) console.log(`    ${l.khoa}: cũ ${l.cu}, mới ${l.moi}`)
    }
    console.log(lech ? `CÒN LỆCH ${lech} chỗ` : 'KHỚP HẾT')
    if (lech) process.exitCode = 1
  },
}

if (!VIEC[viec]) { console.error('Chọn: lay | sql [--lam-lai] | lay-moi | so [YYYY-MM]'); process.exit(1) }
try { await VIEC[viec]() } catch (e) { console.error(e.message); process.exit(1) }
