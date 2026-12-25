// Đọc tệp bài nộp trên Cloudinary để lấy "dấu tệp" (quy tắc ở domain/dauTep.js).
import JSZip from 'jszip'
import { loaiTep } from '../domain/tepNop.js'
import { dauKhoiScratch, thongTinTepTai, nenSoNguyenTep } from '../domain/dauTep.js'

/** 1 bài nộp → dòng ghi vào bai_nop_dau_tep. Lỗi mạng → ném lỗi (lần sau tính lại); tệp hỏng / đã xoá → dấu trống. */
export async function tinhDauTep(sub) {
  const url = sub.file_url
  const { ma, luc } = thongTinTepTai(url)
  const dong = { file_url: url, submission_id: sub.id, user_id: sub.user_id, lesson_id: sub.lesson_id, tai_len: luc || sub.submitted_at, ma_tep: ma, md5: null, khoi: null }
  if (!ma || !nenSoNguyenTep(url)) return dong
  const { sb3 } = loaiTep(url)
  const res = await fetch(url, { method: sb3 ? 'GET' : 'HEAD' })
  if (res.status === 404) return dong
  if (!res.ok) throw new Error('Không đọc được tệp: ' + res.status)
  // Cloudinary trả ETag = MD5 của tệp → so nguyên tệp mà không phải tải về
  const md5 = (res.headers.get('etag') || '').match(/^"([0-9a-f]{32})"$/)?.[1] || null
  if (!sb3) return { ...dong, md5 }
  const noiDung = await res.arrayBuffer()
  try {
    const zip = await JSZip.loadAsync(noiDung)
    const khoi = dauKhoiScratch(JSON.parse(await zip.file('project.json').async('string')))
    return { ...dong, khoi: khoi.length ? khoi : null }   // dự án chưa có khối lệnh nào: không có gì để so
  } catch { return { ...dong, md5 } }   // tệp .sb3 hỏng: chỉ so nguyên tệp
}
