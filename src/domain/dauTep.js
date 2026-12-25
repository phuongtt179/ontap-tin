// "Dấu tệp" của bài nộp — để báo 2 học sinh nộp trùng tệp (trang Chấm bài). Hàm thuần: không gọi mạng, không giao diện.
// Scratch sinh ngẫu nhiên id cho từng khối lệnh: hai tệp chung id khối nghĩa là cùng một tệp gốc, dù đã đổi tên hay sửa thêm.
import { loaiTep } from './tepNop.js'

/** băm chuỗi thành số nguyên 32 bit có dấu (FNV-1a) — lưu gọn id khối lệnh vào cột int[] */
export function bam32(chuoi) {
  let h = 0x811c9dc5
  for (let i = 0; i < chuoi.length; i++) h = Math.imul(h ^ chuoi.charCodeAt(i), 0x01000193)
  return h | 0
}

/** project.json của tệp .sb3 → mã băm id các khối lệnh (bỏ ô menu / số đi kèm khối, bỏ biến thả rời) */
export function dauKhoiScratch(project) {
  const ds = new Set()
  for (const t of project?.targets || []) {
    for (const [id, b] of Object.entries(t.blocks || {})) if (b?.opcode && !b.shadow) ds.add(bam32(id))
  }
  return [...ds]
}

/** đường dẫn Cloudinary → { ma: mã tệp, luc: lúc tải lên (ISO) }; đường dẫn khác → null từng phần */
export function thongTinTepTai(url) {
  const m = String(url || '').match(/\/v(\d{10})\/(?:.*\/)?([^/.?]+)[^/]*$/)
  return { ma: m?.[2] || null, luc: m ? new Date(Number(m[1]) * 1000).toISOString() : null }
}

/** nội dung giống từng byte có đáng báo không — code Python / chữ ngắn thì hai em viết giống nhau là bình thường */
export const nenSoNguyenTep = url => !loaiTep(url).code

/** kết quả tim_bai_trung của 1 bài → câu cảnh báo cho giáo viên (null nếu không trùng) */
export function cauBaoTrung(t) {
  if (!t) return null
  const cuaBan = `bài của ${t.ten_ban || 'học sinh khác'}`
  if (t.kieu === 'ten') return `Tên tệp cho thấy tệp này được tải về từ ${cuaBan}`
  if (t.kieu === 'tep') return `Tệp giống hệt ${cuaBan}`
  return t.ti_le >= 100 ? `Mọi khối lệnh trùng với ${cuaBan}` : `${t.ti_le}% khối lệnh trùng với ${cuaBan}`
}
