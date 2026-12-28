// Bảng nối mã ↔ họ tên: học sinh chỉ nhận tên của chính mình; sửa giữ mã cũ; không cấp trùng mã. Google được giả lập.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import crypto from 'crypto'

const A = '11111111-1111-4111-8111-111111111111', B = '22222222-2222-4222-8222-222222222222', C = '33333333-3333-4333-8333-333333333333'
const { privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } })
let vai, me, ghi, loiSheet

beforeEach(() => {
  vi.resetModules()
  vai = 'student'; me = A; ghi = []; loiSheet = false
  for (const [k, v] of Object.entries({
    SUPABASE_URL: 'https://auth.test', SUPABASE_ANON_KEY: 'x', VITE_NEON_DATA_URL: 'https://data.test',
    BANG_NOI_SHEET_ID: 'SHEET', GOOGLE_SA_EMAIL: 'may@du-an.test', GOOGLE_SA_KEY: privateKey.replace(/\n/g, '\\n'),
  })) vi.stubEnv(k, v)
  vi.stubGlobal('fetch', vi.fn(async (url, init = {}) => {
    const tra = o => ({ ok: true, status: 200, json: async () => o })
    if (url.includes('/auth/v1/user')) return tra({ id: me })
    if (url.includes('/profiles')) return tra([{ role: vai, is_active: true }])
    if (url.includes('oauth2.googleapis.com')) return tra({ access_token: 't', expires_in: 3600 })
    if (loiSheet) return { ok: false, status: 403, json: async () => ({}) }
    if ((init.method || 'GET') === 'GET') return tra({ values: [[A, 'hs1111', 'Nguyễn Văn An'], [], [B, 'hs2222', 'Trần Bình']] })
    ghi.push([init.method, url.split('/values')[1], JSON.parse(init.body)])
    return tra({})
  }))
})
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })

async function goi(body) {
  const { default: h } = await import('./ten-hoc-sinh.js')
  const res = { code: 200, setHeader() {}, status(c) { this.code = c; return this }, json(b) { this.body = b; return this }, end() { return this } }
  await h({ method: 'POST', headers: { authorization: 'Bearer x' }, body }, res)
  return res
}

describe('đọc họ tên', () => {
  it('học sinh chỉ nhận tên của chính mình', async () => {
    expect((await goi({ viec: 'doc' })).body.ds).toEqual([{ id: A, ma: 'hs1111', ten: 'Nguyễn Văn An' }])
  })
  it('giáo viên / trợ giảng nhận mọi em, bỏ dòng trống', async () => {
    vai = 'assistant'
    expect((await goi({})).body.ds.map(d => d.ma)).toEqual(['hs1111', 'hs2222'])
  })
  it('Sheet lỗi → báo mã lỗi, không lộ gì khác', async () => {
    loiSheet = true
    expect(await goi({})).toMatchObject({ code: 502, body: { error: 'google_sheet_403' } })
  })
  it('chưa khai báo biến môi trường → no_config', async () => {
    vi.stubEnv('GOOGLE_SA_KEY', '')
    expect(await goi({})).toMatchObject({ code: 500, body: { error: 'no_config' } })
  })
})

describe('ghi họ tên', () => {
  it('học sinh không ghi, không xoá được; trợ giảng không xoá được', async () => {
    expect((await goi({ viec: 'ghi', id: A, ten: 'X' })).code).toBe(403)
    expect((await goi({ viec: 'xoa', id: A })).code).toBe(403)
    vai = 'assistant'
    expect((await goi({ viec: 'xoa', id: A })).code).toBe(403)
    expect(ghi).toEqual([])
  })
  it('em đã có → chỉ sửa ô họ tên đúng dòng, giữ mã cũ', async () => {
    vai = 'teacher'
    expect((await goi({ viec: 'ghi', id: B, ten: ' Trần Bình An ', ma: 'hs9999' })).body).toEqual({ ma: 'hs2222' })
    expect(ghi).toEqual([['PUT', '/C4?valueInputOption=RAW', { values: [['Trần Bình An']] }]])
  })
  it('em mới → thêm dòng; mã trùng / thiếu mã / mã sai dạng → từ chối', async () => {
    vai = 'teacher'
    expect((await goi({ viec: 'ghi', id: C, ten: 'Lê Chi', ma: 'hs2222' })).body.error).toBe('trung_ma')
    expect((await goi({ viec: 'ghi', id: C, ten: 'Lê Chi' })).body.error).toBe('thieu_ma')
    expect((await goi({ viec: 'ghi', id: C, ten: 'Lê Chi', ma: 'lechi' })).code).toBe(400)
    expect(ghi).toEqual([])
    expect((await goi({ viec: 'ghi', id: C, ten: 'Lê Chi', ma: 'hs3333' })).body).toEqual({ ma: 'hs3333' })
    expect(ghi[0][2]).toEqual({ values: [[C, 'hs3333', 'Lê Chi', '']] })
  })
  it('xoá → để trống đúng dòng của em', async () => {
    vai = 'teacher'
    await goi({ viec: 'xoa', id: B })
    expect(ghi).toEqual([['POST', '/A4:D4:clear', {}]])
  })
})
