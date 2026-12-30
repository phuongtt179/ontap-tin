// Nội dung biên lai học phí: số tiền bằng chữ, tên tệp, các dòng in. Phần vẽ ảnh ở lib/veBienLai.js. Hàm thuần.
import { boDau } from './ten'
import { thangGon } from './hocPhi'

/** thông tin đơn vị in trên biên lai — sửa ở đây là đổi mọi nơi */
export const DON_VI = { ten: 'Lập trình sáng tạo BNP', tenGon: 'TT Lập trình sáng tạo BNP', nguoiLap: 'Thầy Phương' }

const SO = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín']

function docBaSo(n, du) {
  const tram = Math.floor(n / 100), chuc = Math.floor((n % 100) / 10), dv = n % 10
  const kq = []
  if (tram > 0 || du) kq.push(`${SO[tram]} trăm`)
  if (chuc === 0) { if (dv > 0 && kq.length) kq.push('lẻ') }
  else kq.push(chuc === 1 ? 'mười' : `${SO[chuc]} mươi`)
  if (dv > 0) kq.push(dv === 1 && chuc >= 2 ? 'mốt' : dv === 5 && chuc >= 1 ? 'lăm' : SO[dv])
  return kq.join(' ')
}

/** số tiền bằng chữ: 450000 → 'Bốn trăm năm mươi nghìn đồng' (dưới 1.000 tỷ) */
export function tienBangChu(soTien) {
  let con = Math.round(Math.abs(Number(soTien) || 0))
  if (!con) return 'Không đồng'
  const nhom = []
  for (; con > 0; con = Math.floor(con / 1000)) nhom.push(con % 1000)
  const don = ['', ' nghìn', ' triệu', ' tỷ']
  const chu = nhom.map((n, i) => n ? docBaSo(n, i < nhom.length - 1) + don[i] : '').reverse().filter(Boolean).join(' ')
  return `${chu[0].toUpperCase()}${chu.slice(1)} đồng`
}

/** tên tệp ảnh biên lai, không dấu: 'Bien-lai-Nguyen-Van-An-2026-12.png' */
export function tenTepBienLai({ ten, thang }) {
  const khongDau = boDau(ten).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').map(t => t[0]?.toUpperCase() + t.slice(1)).join('-')
  return `Bien-lai-${khongDau}-${thang}.png`
}

/** các dòng thông tin trên biên lai: [[nhãn, giá trị]] — mẫu cũ luôn in "8 buổi/tháng" */
export const dongBienLai = b => [
  ['Học sinh', b.ten], ['Lớp', b.lop], ['Số buổi học', '8 buổi/tháng'], ...(b.ghiChu ? [['Ghi chú', b.ghiChu]] : []),
]

/** lời cảm ơn cuối biên lai (2 câu) */
export const loiCamOn = b => [`${DON_VI.tenGon} đã nhận học phí tháng ${thangGon(b.thang)}`, `của em ${b.ten}. Cảm ơn phụ huynh.`]
