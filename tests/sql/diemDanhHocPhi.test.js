// THỬ TỆP SQL trên Postgres cục bộ (không đụng Neon): quyền đọc học phí, điểm danh theo lớp được giao, học bù, chuyển lớp.
// Chạy: THU_PG_URL=postgres://postgres@localhost:5544/postgres npx vitest run tests/sql   (không có THU_PG_URL → bỏ qua)
// ⚠ Mỗi lần chạy XOÁ và dựng lại cơ sở dữ liệu "thu_diem_danh" trên máy chủ đó. Chỉ trỏ vào Postgres thử trên máy.
import process from 'node:process'
import { describe, it, expect, beforeAll, beforeEach, afterEach, afterAll } from 'vitest'
import { readFileSync } from 'fs'
import pg from 'pg'

const URL_THU = process.env.THU_PG_URL
const trenMay = URL_THU && /@(localhost|127\.0\.0\.1)[:/]/.test(URL_THU)
const id = n => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`
const GV = id(1), TG = id(2), HS = id(3), TG2 = id(4)
const A = id(11), D35 = id(12), D7 = id(13), KHOA = id(14)
const AN = id(21), BINH = id(22), DANG = id(23), NGHI = id(24)
let c
const q = async (s, p) => (await c.query(s, p)).rows
/** chạy 1 câu với tư cách người dùng `uid` (vai trò authenticated của Neon) */
async function nguoi(uid, s, p) {
  await c.query('savepoint s')
  try {
    await c.query('set local role authenticated')
    await c.query(`select set_config('thu.uid', $1, true)`, [uid])
    const r = await c.query(s, p)
    await c.query('reset role')
    return r.rows
  } catch (e) { await c.query('rollback to savepoint s'); throw e }
}
const luu = (uid, lop, ngay, dong) => nguoi(uid, 'select dd_luu_diem_danh($1, $2, $3) n', [lop, ngay, JSON.stringify(dong)])
const BANG = ['dd_lop', 'dd_hoc_sinh', 'dd_hs_lop', 'dd_diem_danh', 'dd_hoc_bu', 'dd_hoc_phi', 'dd_tro_giang', 'dd_tg_lop', 'dd_tg_buoi', 'dd_tg_luong']

describe.skipIf(!trenMay)('sql/2026-12-30_neon_diem_danh_hoc_phi.sql', () => {
  beforeAll(async () => {
    const goc = new pg.Client({ connectionString: URL_THU })
    await goc.connect()
    await goc.query('drop database if exists thu_diem_danh')
    await goc.query('create database thu_diem_danh')
    await goc.end()
    c = new pg.Client({ connectionString: URL_THU.replace(/\/[^/]*$/, '/thu_diem_danh') })
    await c.connect()
    pg.types.setTypeParser(1082, v => v)
    await c.query(readFileSync('tests/sql/gia_lap_neon.sql', 'utf8'))
    const sql = readFileSync('sql/2026-12-30_neon_diem_danh_hoc_phi.sql', 'utf8')
    await c.query(sql)
    await c.query(sql)   // chạy lại được
    await c.query(`insert into profiles (id, full_name, role) values ('${GV}', 'Thầy', 'teacher'), ('${TG}', 'Sơn', 'assistant'), ('${HS}', 'An', 'student'), ('${TG2}', 'Vy', 'assistant');
      insert into dd_lop (id, ten, lich_thu, hoc_phi, trang_thai) values ('${A}', 'A', '{6,7}', 500000, 'active'), ('${D35}', 'D35', '{2,4}', 450000, 'active'), ('${D7}', 'D7CN', '{6,7}', 450000, 'active'), ('${KHOA}', 'Cũ', '{}', 1, 'locked');
      insert into dd_hoc_sinh (id, user_id, ten, dien_thoai, trang_thai) values ('${AN}', '${HS}', 'An', '0900', 'active'), ('${BINH}', null, 'Bình', null, 'active'), ('${DANG}', null, 'Dần', null, 'active'), ('${NGHI}', null, 'Nghỉ', null, 'on_leave');
      insert into dd_hs_lop (hoc_sinh_id, lop_id, la_chinh, thu_phi, vao_lop, ngay_hoc) values ('${AN}', '${D35}', true, true, '2026-06-01', null), ('${BINH}', '${A}', true, true, '2026-06-01', null),
        ('${DANG}', '${A}', true, true, '2026-06-01', '{6}'), ('${NGHI}', '${A}', true, true, '2026-06-01', null);
      insert into dd_hoc_phi (hoc_sinh_id, lop_id, thang, so_tien, trang_thai, ngay_dong) values ('${AN}', '${D35}', '2026-11', 450000, 'paid', '2026-11-05');
      insert into dd_tro_giang (id, user_id, ten) values ('${id(31)}', '${TG}', 'Sơn'), ('${id(32)}', '${TG2}', 'Vy');
      insert into dd_tg_lop (tro_giang_id, lop_id) values ('${id(31)}', '${A}'), ('${id(31)}', '${D7}'), ('${id(32)}', '${D35}')`)
  })
  afterAll(async () => { await c?.end() })
  beforeEach(() => c.query('begin'))
  afterEach(() => c.query('rollback'))

  describe('học phí chỉ giáo viên thấy', () => {
    it.each(BANG)('%s: trợ giảng, học sinh, người lạ không đọc được dòng nào', async b => {
      await q(`insert into dd_diem_danh (hoc_sinh_id, lop_id, ngay, trang_thai) values ('${AN}', '${D35}', '2026-12-01', 'absent')`)
      expect(await nguoi(TG, `select * from ${b}`)).toEqual([])
      expect(await nguoi(HS, `select * from ${b}`)).toEqual([])
      expect((await q(`select has_table_privilege('anonymous', '${b}', 'select') x`))[0].x).toBe(false)
    })
    it('giáo viên đọc được', async () => expect(await nguoi(GV, 'select * from dd_hoc_phi')).toHaveLength(1))
    it('trợ giảng không ghi được học phí', async () => {
      await expect(nguoi(TG, `insert into dd_hoc_phi (hoc_sinh_id, lop_id, thang, so_tien, trang_thai) values ('${BINH}', '${A}', '2026-12', 1, 'unpaid')`)).rejects.toThrow(/row-level security/)
      await nguoi(TG, 'update dd_hoc_phi set so_tien = 1')
      expect(Number((await q('select so_tien from dd_hoc_phi'))[0].so_tien)).toBe(450000)
    })
    it('trợ giảng không tự lên giáo viên được; giáo viên vẫn đổi được vai trò; trợ giảng vẫn sửa được hồ sơ học sinh', async () => {
      await expect(nguoi(TG, `update profiles set role = 'teacher' where id = '${TG}'`)).rejects.toThrow('forbidden_profile_update')
      await expect(nguoi(HS, `update profiles set role = 'teacher' where id = '${HS}'`)).rejects.toThrow('forbidden_profile_update')
      await expect(nguoi(HS, `update profiles set sticker_count = 99 where id = '${HS}'`)).rejects.toThrow('forbidden_profile_update')
      await nguoi(TG, `update profiles set notes_warning = 'x', is_approved = false where id = '${HS}'`)
      await nguoi(GV, `update profiles set role = 'student' where id = '${TG2}'`)
      expect((await q('select role from profiles where id = $1', [TG2]))[0].role).toBe('student')
    })
    it('hàm chỉ giáo viên: trợ giảng gọi bị chặn', async () => {
      for (const s of [`dd_luu_hoc_sinh('{"ten":"x","lop":[]}')`, `dd_xoa_hoc_sinh('${AN}')`, `dd_xoa_lop('${A}')`, `dd_chuyen_lop('${A}', '${D7}', '{}')`, `dd_luu_tro_giang('{"ten":"x","lop":[]}')`]) {
        await expect(nguoi(TG, `select ${s}`), s).rejects.toThrow('chi_giao_vien')
      }
    })
    it('người chưa đăng nhập không gọi được hàm nào', async () => {
      const r = await q(`select p.proname from pg_proc p where p.proname like 'dd\\_%' and has_function_privilege('anonymous', p.oid, 'execute')`)
      expect(r).toEqual([])
    })
  })

  describe('điểm danh', () => {
    it('trợ giảng chỉ thấy lớp được giao; giáo viên thấy mọi lớp đang mở; học sinh không thấy', async () => {
      const ten = r => r.map(l => l.ten)
      expect(ten(await nguoi(TG, `select * from dd_lop_cua_toi('2026-12-26')`))).toEqual(['A', 'D7CN'])
      expect(ten(await nguoi(GV, `select * from dd_lop_cua_toi('2026-12-26')`))).toEqual(['A', 'D35', 'D7CN'])
      expect(await nguoi(HS, `select * from dd_lop_cua_toi('2026-12-26')`)).toEqual([])
    })
    it('em tạm nghỉ không hiện; em chỉ học thứ Bảy được đánh dấu vào Chủ nhật là không có lịch', async () => {
      const cn = await nguoi(TG, `select ten, hoc_hom_nay from dd_bang_diem_danh('${A}', '2026-12-27') order by ten`)
      expect(cn).toEqual([{ ten: 'Bình', hoc_hom_nay: true }, { ten: 'Dần', hoc_hom_nay: false }])
      expect((await nguoi(TG, `select hoc_hom_nay from dd_bang_diem_danh('${A}', '2026-12-26') where ten = 'Dần'`))[0].hoc_hom_nay).toBe(true)
    })
    it('em chưa vào lớp ngày đó không hiện', async () => {
      expect(await nguoi(TG, `select * from dd_bang_diem_danh('${A}', '2026-05-31')`)).toEqual([])
    })
    it('lưu, sửa, bỏ dòng; ghi ai điểm danh', async () => {
      await luu(TG, A, '2026-12-27', [{ id: BINH, tt: 'present' }, { id: DANG, tt: null }])
      expect(await q('select hoc_sinh_id, trang_thai, nguoi_ghi from dd_diem_danh')).toEqual([{ hoc_sinh_id: BINH, trang_thai: 'present', nguoi_ghi: TG }])
      await luu(TG, A, '2026-12-27', [{ id: BINH, tt: 'absent', ghi_chu: 'ốm' }])
      expect(await q('select trang_thai, ghi_chu from dd_diem_danh')).toEqual([{ trang_thai: 'absent', ghi_chu: 'ốm' }])
      await luu(TG, A, '2026-12-27', [{ id: BINH, tt: null }])
      expect(await q('select * from dd_diem_danh')).toEqual([])
    })
    it('chặn: lớp không được giao, lớp khoá, ngày chưa tới, em lớp khác', async () => {
      await expect(luu(TG, D35, '2026-12-22', [{ id: AN, tt: 'present' }])).rejects.toThrow('khong_co_quyen_lop')
      await expect(luu(HS, D35, '2026-12-22', [{ id: AN, tt: 'present' }])).rejects.toThrow('khong_co_quyen_lop')
      await expect(luu(GV, KHOA, '2026-12-22', [])).rejects.toThrow('lop_da_khoa')
      await expect(luu(TG, A, '2099-01-01', [{ id: BINH, tt: 'present' }])).rejects.toThrow('ngay_chua_toi')
      await expect(luu(TG, A, '2026-12-26', [{ id: AN, tt: 'present' }])).rejects.toThrow('em_khong_thuoc_lop')
    })
    it('trợ giảng bị khoá tài khoản thì mất quyền', async () => {
      await q('update profiles set is_active = false where id = $1', [TG])
      expect(await nguoi(TG, `select * from dd_lop_cua_toi('2026-12-26')`)).toEqual([])
    })
  })

  describe('học bù', () => {
    const NGAY_VANG = `((now() at time zone 'Asia/Ho_Chi_Minh')::date - 4)`, NGAY_BU = `((now() at time zone 'Asia/Ho_Chi_Minh')::date - 1)`
    beforeEach(() => q(`insert into dd_diem_danh (hoc_sinh_id, lop_id, ngay, trang_thai) values ('${AN}', '${D35}', ${NGAY_VANG}, 'absent')`))
    const them = (uid, cho = NGAY_VANG, lop = D7) => nguoi(uid, `select dd_them_hoc_bu('${lop}', ${NGAY_BU}, '${AN}', '${D35}', ${cho}) ma`)

    it('trợ giảng lớp D7CN ghi An (lớp D35) học bù; buổi vắng gốc vẫn là vắng, lớp gốc thấy đã bù', async () => {
      expect(await nguoi(TG, `select ten, lop_goc from dd_hs_co_the_bu('${D7}') where ten = 'An'`)).toEqual([{ ten: 'An', lop_goc: 'D35' }])
      expect(await nguoi(TG, `select * from dd_buoi_vang('${D7}', '${AN}', '${D35}')`)).toHaveLength(1)
      await them(TG)
      expect(await q('select trang_thai from dd_diem_danh')).toEqual([{ trang_thai: 'absent' }])
      expect(await nguoi(TG, `select ten, lop_goc from dd_hoc_bu_cua_buoi('${D7}', ${NGAY_BU})`)).toEqual([{ ten: 'An', lop_goc: 'D35' }])
      expect((await nguoi(TG2, `select da_bu_ngay from dd_bang_diem_danh('${D35}', ${NGAY_VANG})`))[0].da_bu_ngay).not.toBeNull()
      expect(await nguoi(TG, `select * from dd_buoi_vang('${D7}', '${AN}', '${D35}')`)).toEqual([])
      expect(await nguoi(TG, `select ten from dd_bang_diem_danh('${D7}', ${NGAY_BU})`)).toEqual([])   // không vào danh sách lớp
    })
    it('1 buổi vắng chỉ bù 1 lần; chưa rõ buổi nào thì để trống được', async () => {
      await them(TG)
      await expect(nguoi(TG, `select dd_them_hoc_bu('${A}', ${NGAY_BU}, '${AN}', '${D35}', ${NGAY_VANG})`)).rejects.toThrow(/duplicate key/)
      await nguoi(TG, `select dd_them_hoc_bu('${A}', ${NGAY_BU}, '${AN}', '${D35}')`)
      expect(await q('select * from dd_hoc_bu')).toHaveLength(2)
    })
    it('chặn: lớp không được giao, buổi không vắng, em đã có trong lớp', async () => {
      await expect(them(TG2)).rejects.toThrow('khong_co_quyen_lop')
      await expect(them(TG, `date '2026-01-01'`)).rejects.toThrow('khong_co_buoi_vang')
      await expect(nguoi(TG, `select dd_them_hoc_bu('${A}', ${NGAY_BU}, '${BINH}', '${A}')`)).rejects.toThrow('em_da_co_trong_lop')
    })
    it('bỏ lượt học bù ghi nhầm: chỉ người dạy lớp đó', async () => {
      const [{ ma }] = await them(TG)
      await expect(nguoi(TG2, `select dd_bo_hoc_bu('${ma}')`)).rejects.toThrow('khong_co_quyen_lop')
      await nguoi(TG, `select dd_bo_hoc_bu('${ma}')`)
      expect(await q('select * from dd_hoc_bu')).toEqual([])
    })
    it('bảng tháng của lớp gốc có dòng học bù', async () => {
      await them(TG)
      const thang = (await q(`select to_char(${NGAY_BU}, 'YYYY-MM') t`))[0].t
      const r = await nguoi(TG2, `select ten, loai, lop_khac from dd_diem_danh_thang('${D35}', $1) where loai = 'bu'`, [thang])
      expect(r).toEqual([{ ten: 'An', loai: 'bu', lop_khac: 'D7CN' }])
    })
  })

  describe('danh sách lớp (giáo viên)', () => {
    const lopCua = async e => q('select lop_id, la_chinh, thu_phi, vao_lop, ngay_hoc from dd_hs_lop where hoc_sinh_id = $1 order by la_chinh desc', [e])
    const luuEm = (p, chuyen = false) => nguoi(GV, 'select dd_luu_hoc_sinh($1, $2) ma', [JSON.stringify(p), chuyen])
    it('thêm em mới; lớp chính luôn thu phí; ngày học riêng', async () => {
      const [{ ma }] = await luuEm({ ten: ' Khánh ', lop: [{ lop_id: A, la_chinh: true, thu_phi: false, ngay_hoc: [7, 6] }, { lop_id: D7, thu_phi: false }] })
      expect((await q('select ten from dd_hoc_sinh where id = $1', [ma]))[0].ten).toBe('Khánh')
      expect((await lopCua(ma)).map(l => [l.lop_id, l.thu_phi, l.ngay_hoc])).toEqual([[A, true, [6, 7]], [D7, false, null]])
    })
    it('sửa em: giữ ngày vào lớp cũ (khoản nợ tính từ ngày này)', async () => {
      await luuEm({ id: AN, ten: 'An', user_id: HS, lop: [{ lop_id: D35, la_chinh: true }, { lop_id: A, thu_phi: true }] })
      const l = await lopCua(AN)
      expect(l[0]).toMatchObject({ lop_id: D35, vao_lop: '2026-06-01' })
      expect(l[1].vao_lop > '2026-12-01').toBe(true)
    })
    it('đổi lớp chính: chuyển lịch sử khi được chọn, giữ nguyên khi không', async () => {
      await luuEm({ id: AN, ten: 'An', lop: [{ lop_id: D7, la_chinh: true }] })
      expect((await q('select lop_id from dd_hoc_phi'))[0].lop_id).toBe(D35)
      await luuEm({ id: AN, ten: 'An', lop: [{ lop_id: D35, la_chinh: true }] })
      await luuEm({ id: AN, ten: 'An', lop: [{ lop_id: D7, la_chinh: true }] }, true)
      expect((await q('select lop_id from dd_hoc_phi'))[0].lop_id).toBe(D7)
    })
    it('chuyển lớp giữ dấu thu phí (app cũ làm mất)', async () => {
      await nguoi(GV, 'select dd_chuyen_lop($1, $2, $3)', [D35, D7, [AN]])
      expect(await lopCua(AN)).toMatchObject([{ lop_id: D7, la_chinh: true, thu_phi: true }])
    })
    it('xoá em: giữ học phí đã đóng', async () => {
      await nguoi(GV, 'select dd_xoa_hoc_sinh($1)', [AN])
      expect(await lopCua(AN)).toEqual([])
      expect(await q('select * from dd_hoc_phi')).toHaveLength(1)
    })
    it('lưu trợ giảng + lớp được giao', async () => {
      await nguoi(GV, 'select dd_luu_tro_giang($1)', [JSON.stringify({ id: id(32), ten: 'Vy', user_id: TG2, lop: [{ lop_id: A, don_gia: 120000 }] })])
      expect((await nguoi(TG2, `select ten from dd_lop_cua_toi('2026-12-26')`)).map(l => l.ten)).toEqual(['A'])
    })
  })
})
