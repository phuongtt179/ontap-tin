// Trang in danh sách lớp (mẫu của app điểm danh cũ). Hàm thuần.
import { thoat } from './hocSinh'
import { DON_VI } from './bienLai'

/** trang HTML A4 danh sách lớp — in ở lib/taiVe.moTrangIn. Cột Học lớp, Trường, Ngày vào học để trống cho thầy điền tay */
export function trangInDanhSachLop({ ten: lop, mon, lich }, hoTen) {
  const rows = hoTen
    .map((ten, i) => `<tr><td class="stt">${i + 1}</td><td class="name">${thoat(ten)}</td><td></td><td></td><td></td></tr>`)
    .join('')
  const meta = [
    mon && `Môn học: <b>${thoat(mon)}</b>`,
    lich && `Lịch học: <b>${thoat(lich)}</b>`,
    `Sĩ số: <b>${hoTen.length} học sinh</b>`,
  ].filter(Boolean).join('<span class="sep">·</span>')

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>${`Danh sách lớp ${thoat(lop)}`}</title>
<style>
  @page { size: A4; margin: 15mm 15mm 18mm 20mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Times New Roman", Times, serif; color: #111; font-size: 13pt; }
  .org { text-align: center; font-weight: bold; font-size: 13pt; text-transform: uppercase; letter-spacing: .3px; }
  .org-rule { width: 38%; margin: 4px auto 0; border-top: 1px solid #111; }
  h1 { text-align: center; font-size: 17pt; margin: 22px 0 4px; letter-spacing: .5px; }
  .class-name { text-align: center; font-size: 14pt; font-weight: bold; margin: 0 0 8px; }
  .meta { text-align: center; font-size: 12pt; margin-bottom: 16px; }
  .sep { margin: 0 10px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid #111; padding: 0 8px; height: 9mm; font-size: 13pt; }
  th { background: #eee; font-weight: bold; text-align: center; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  .stt { width: 14mm; text-align: center; }
  .name { width: auto; }
  .grade { width: 20mm; }
  .school { width: 45mm; }
  .date { width: 32mm; }
  .sign { margin-top: 20px; margin-left: auto; width: 95mm; text-align: center; page-break-inside: avoid; }
  .sign .place { font-style: italic; white-space: nowrap; }
  .sign .role { font-weight: bold; margin-top: 4px; }
  .sign .hint { font-style: italic; font-size: 11pt; }
  .sign .space { height: 24mm; }
</style>
</head>
<body>
  <div class="org">${thoat(`Trung tâm ${DON_VI.ten}`)}</div>
  <div class="org-rule"></div>
  <h1>DANH SÁCH HỌC SINH</h1>
  <p class="class-name">Lớp: ${thoat(lop)}</p>
  <p class="meta">${meta}</p>
  <table>
    <thead><tr><th class="stt">STT</th><th class="name">Họ và tên</th><th class="grade">Học lớp</th><th class="school">Trường</th><th class="date">Ngày vào học</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="sign">
    <div class="place">${thoat('Đà Nẵng')}, ngày ...... tháng ...... năm 20......</div>
    <div class="role">NGƯỜI LẬP DANH SÁCH</div>
    <div class="hint">(Ký, ghi rõ họ tên)</div>
    <div class="space"></div>
  </div>
</body>
</html>`
}
