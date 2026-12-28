// Quy tắc mã học sinh (hs + 4 số) thay cho họ tên trong cơ sở dữ liệu. Hàm thuần.
import { boDau } from './ten.js'

/** sinh `so` mã mới dạng hs1234, không trùng nhau và không trùng `daCo`; ngẫu nhiên nên không suy ra được tên, lớp */
export function sinhMa(so, daCo = new Set(), ngauNhien = Math.random) {
  const moi = new Set()
  for (let lan = 0; moi.size < so; lan++) {
    if (lan > 200000) throw new Error('Hết mã học sinh để cấp')
    const ma = 'hs' + (1000 + Math.floor(ngauNhien() * 9000))
    if (!daCo.has(ma)) moi.add(ma)
  }
  return [...moi]
}

const NOI = '[\\s._-]*'
const LA_CHU = /\p{L}/u

/**
 * Thay họ tên của em trong tên tệp bằng mã: "NguyenVanAn_Bai1.pptx" → "hs1234_Bai1.pptx".
 * Nhận cả họ tên, hai chữ cuối ("VanAn"), và tên gọi đứng riêng ("an - bai 1"); có dấu hay không dấu đều được.
 * Tên gọi có dấu khác hẳn ("đồ án" với em An) thì giữ nguyên. Không đụng phần còn lại (đuôi tệp, mã 20 kí tự của kho tệp).
 */
export function cheTenTrongTenTep(tenTep, hoTen, ma) {
  const chu = String(hoTen || '').normalize('NFC').trim().split(/\s+/).filter(Boolean)
  if (!tenTep || !ma || !chu.length) return tenTep
  let ten = String(tenTep).normalize('NFC')
  const cum = [chu, chu.slice(-2)].filter(c => c.length >= 2).map(c => new RegExp(c.map(boDau).join(NOI), 'g'))
  for (const mau of cum) ten = thay(ten, mau, ma)
  const goi = chu.at(-1)
  return thay(ten, new RegExp(boDau(goi), 'g'), ma, (doan, truoc, sau) =>
    !LA_CHU.test(truoc) && !LA_CHU.test(sau) && !/\d/.test(truoc + sau)
    && (doan.toLowerCase() === boDau(doan) || doan.toLowerCase() === goi.toLowerCase()))
}

/** thay theo bản không dấu (mỗi kí tự ↔ đúng 1 kí tự nên vị trí khớp với bản gốc) */
function thay(goc, mau, ma, dat = () => true) {
  const kt = [...goc]
  const phang = kt.map(c => { const k = boDau(c); return k.length === 1 ? k : ' ' }).join('')
  let ra = '', cuoi = 0
  for (const m of phang.matchAll(mau)) {
    const het = m.index + m[0].length
    if (!dat(kt.slice(m.index, het).join(''), kt[m.index - 1] || '', kt[het] || '')) continue
    ra += kt.slice(cuoi, m.index).join('') + ma
    cuoi = het
  }
  return ra + kt.slice(cuoi).join('')
}
