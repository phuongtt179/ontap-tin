// Quy tắc trang Học sinh của giáo viên: đọc danh sách dán vào, ghép hồ sơ + ghi danh, lọc, chờ duyệt. Hàm thuần.
import { xepTheoLopRoiTen } from './ten.js'

/** tên đăng nhập hợp lệ: chữ không dấu, số, _ và . */
export const TEN_DANG_NHAP_HOP_LE = /^[a-zA-Z0-9_.]+$/
export const MAT_KHAU_TOI_THIEU = 6

/**
 * Đọc danh sách học sinh dán vào (mỗi dòng: họ tên, tên đăng nhập, mật khẩu, khoá (tuỳ chọn), ca (tuỳ chọn) —
 * cách nhau bằng dấu phẩy hoặc tab). Mỗi dòng trả kèm _line (số dòng) và _errors (rỗng = hợp lệ).
 */
export function docDanhSachNhap(text) {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map((line, index) => {
      const parts = line.split(/[,\t]/).map(p => p.trim())
      if (parts.length < 3) {
        return { _raw: line, _line: index + 1, _errors: [`Dòng ${index + 1}: cần ít nhất 3 cột (tên, đăng nhập, mật khẩu)`] }
      }
      const [full_name, username, password, grade = '', class_name = ''] = parts
      const errors = []
      if (!full_name) errors.push('Thiếu họ tên')
      if (!username) errors.push('Thiếu tên đăng nhập')
      else if (!TEN_DANG_NHAP_HOP_LE.test(username)) errors.push('Tên đăng nhập chỉ gồm a-z, 0-9, _ .')
      if (!password) errors.push('Thiếu mật khẩu')
      else if (password.length < MAT_KHAU_TOI_THIEU) errors.push(`Mật khẩu ít nhất ${MAT_KHAU_TOI_THIEU} ký tự`)
      return { full_name, username, password, grade, class_name, _raw: line, _line: index + 1, _errors: errors }
    })
}

/**
 * Đọc danh sách khi app tự cấp mã làm tên đăng nhập (đã bật bảng nối) — mỗi dòng: họ tên, mật khẩu, khoá (tuỳ chọn), ca (tuỳ chọn).
 * `cacKhoa`: tên các khoá đang có — khoá lạ thì báo lỗi, nhờ vậy dán nhầm danh sách kiểu cũ (có cột tên đăng nhập) sẽ bị chặn.
 */
export function docDanhSachNhapCapMa(text, cacKhoa = []) {
  return text.split('\n').map(l => l.trim()).filter(Boolean).map((line, index) => {
    const [full_name, password, grade = '', class_name = ''] = line.split(/[,\t]/).map(p => p.trim())
    const errors = []
    if (!full_name) errors.push('Thiếu họ tên')
    if (!password) errors.push('Thiếu mật khẩu')
    else if (password.length < MAT_KHAU_TOI_THIEU) errors.push(`Mật khẩu ít nhất ${MAT_KHAU_TOI_THIEU} ký tự`)
    if (grade && !cacKhoa.includes(grade)) errors.push(`Không có khoá "${grade}"`)
    return { full_name, username: '', password, grade, class_name, _raw: line, _line: index + 1, _errors: errors }
  })
}

/** các tên đăng nhập trong danh sách (để hỏi máy chủ tên nào đã có) */
export const tenDangNhapCanKiemTra = dong => dong.filter(r => r.username).map(r => r.username)

/** đánh dấu dòng hợp lệ mà tên đăng nhập đã có tài khoản */
export function danhDauTrung(dong, daCo) {
  return dong.map(r => r._errors.length || !daCo.has(r.username) ? r
    : { ...r, _duplicate: true, _errors: [`Tên đăng nhập "${r.username}" đã tồn tại`] })
}

/** lỗi tạo tài khoản → câu dễ hiểu */
export const loiTaoTaiKhoan = msg =>
  /already (been )?registered/.test(msg || '') ? 'Tên đăng nhập đã tồn tại' : msg

/**
 * Ghép hồ sơ học sinh + các ghi danh (khoá / lớp). Khoá / lớp hiển thị = ghi danh đầu tiên (theo tên khoá);
 * chưa có ghi danh → rỗng.
 */
export function ghepGhiDanh(hoSo, ghiDanh) {
  const theoHs = {}
  ;(ghiDanh || []).forEach(e => { (theoHs[e.user_id] ||= []).push(e) })
  return (hoSo || []).map(s => {
    const ds = (theoHs[s.id] || []).sort((a, b) => a.grade.localeCompare(b.grade))
    return { ...s, enrollments: ds, grade: ds[0]?.grade || '', class_name: ds[0]?.class_name || '' }
  })
}

/** lọc theo khoá / lớp (học sinh có ghi danh khớp), xếp theo lớp rồi tên */
export function locTheoKhoaLop(hocSinh, { khoa = '', lop = '' } = {}) {
  return hocSinh
    .filter(s => (!khoa || s.enrollments.some(e => e.grade === khoa)) && (!lop || s.enrollments.some(e => e.class_name === lop)))
    .sort(xepTheoLopRoiTen)
}

/** chờ duyệt: tài khoản chưa duyệt hoặc còn ghi danh chưa duyệt; còn lại là đã duyệt */
export function chiaTheoDuyet(hocSinh) {
  const cho = s => s.is_approved === false || s.enrollments?.some(e => !e.is_approved)
  return { choDuyet: hocSinh.filter(cho), daDuyet: hocSinh.filter(s => !cho(s)) }
}

/** tìm theo tên (không phân biệt hoa thường) */
export const timTheoTen = (hocSinh, tim) =>
  tim ? hocSinh.filter(s => s.full_name?.toLowerCase().includes(tim.toLowerCase())) : hocSinh

const BANG_MAU = ['bg-blue-100 text-blue-700', 'bg-green-100 text-green-700', 'bg-purple-100 text-purple-700', 'bg-orange-100 text-orange-700', 'bg-pink-100 text-pink-700']
/** màu nhãn cho từng khoá (theo thứ tự khoá, lặp lại sau 5 màu) */
export const mauTheoKhoa = cacKhoa => Object.fromEntries(cacKhoa.map((g, i) => [g, BANG_MAU[i % BANG_MAU.length]]))

const thoat = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

/**
 * Trang HTML để in danh sách học sinh (đang lọc theo khoá / lớp) — STT, họ tên, tên đăng nhập, khoá · lớp, cột ghi chú trống.
 * Lọc khoá thì chỉ ghi khoá đó ở mỗi em; ngay: chuỗi ngày in (vd '13/12/2026').
 */
export function htmlDanhSachIn(ds, { khoa = '', lop = '', ngay = '' } = {}) {
  const tieuDe = ['DANH SÁCH HỌC SINH', lop && `LỚP ${lop}`].filter(Boolean).join(' — ')
  const phu = [khoa && `Khoá: ${khoa}`, `Sĩ số: ${ds.length}`, ngay && `Ngày in: ${ngay}`].filter(Boolean).join(' · ')
  const khoaLop = s => (s.enrollments || []).filter(e => !khoa || e.grade === khoa)
    .map(e => e.grade + (e.class_name ? ` · ${e.class_name}` : '')).join(', ')
  const dong = ds.map((s, i) => `<tr><td class="c">${i + 1}</td><td>${thoat(s.full_name)}</td><td>${thoat(s.username || '')}</td>`
    + `<td>${thoat(khoaLop(s))}</td><td></td></tr>`).join('')
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${thoat(tieuDe)}</title><style>
body{font-family:"Times New Roman",serif;margin:16mm;color:#000}h1{font-size:18pt;text-align:center;margin:0 0 4pt}
p{text-align:center;margin:0 0 12pt;font-size:12pt}table{width:100%;border-collapse:collapse;font-size:12pt}
th,td{border:1px solid #000;padding:4pt 6pt;text-align:left}th{background:#eee}td.c,th.c{text-align:center;width:36pt}
tr{page-break-inside:avoid}@page{size:A4;margin:12mm}@media print{body{margin:0}}
</style></head><body><h1>${thoat(tieuDe)}</h1><p>${thoat(phu)}</p><table><thead><tr><th class="c">STT</th><th>Họ và tên</th>`
    + `<th>Tên đăng nhập</th><th>Khoá · lớp</th><th style="width:25%">Ghi chú</th></tr></thead><tbody>${dong}</tbody></table></body></html>`
}
