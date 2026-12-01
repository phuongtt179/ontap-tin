// Quy tắc luyện kĩ năng Scratch (ngân hàng bài ung_dung = 'scratch', cach_cham = 'cau_truc'):
// • chủ đề / dạng bài (DANG_SCRATCH) để xếp danh sách bài kiểu codemath;
// • đề có phần "Tự kiểm tra" (học sinh tự tick) — tachTuKiem;
// • máy kiểm tra cấu trúc tệp .sb3 (project.json): có khối nào, bao nhiêu nhân vật / trang phục / phông nền / biến / danh sách — kiemTraDuAn.
// Hàm thuần: không gọi mạng, không giao diện → dùng chung trình duyệt và máy chủ (api/thi-python.js), kiểm tra tự động.

/** 10 chủ đề luyện kĩ năng Scratch cơ bản (đã duyệt 01/12/2026) */
export const CHU_DE_SCRATCH = [
  '1. Giao diện và nhân vật', '2. Toạ độ và di chuyển', '3. Ngoại hình, âm thanh, hội thoại', '4. Sự kiện và tin nhắn',
  '5. Vòng lặp và điều kiện', '6. Biến, điểm, thời gian', '7. Hỏi đáp và tính toán', '8. Bản sao', '9. Danh sách', '10. Bút vẽ và khối tự tạo',
]

/** dạng bài Scratch: mã S{chủ đề}.{số} + tên — cột bai_luyen.dang lưu "S2.3 Chạy ngang, hiện lại phía kia" */
export const DANG_SCRATCH = [
  'S1.1 Thêm nhân vật, phông nền', 'S1.2 Tự vẽ nhân vật', 'S1.3 Sửa nhân vật có sẵn', 'S1.4 Vẽ phông nền', 'S1.5 Vị trí, hướng, kích thước', 'S1.6 Lưu, mở, tải tệp lên',
  'S2.1 Toạ độ x, y', 'S2.2 Di chuyển bằng phím mũi tên', 'S2.3 Chạy ngang, hiện lại phía kia', 'S2.4 Rơi xuống, quay lại phía trên', 'S2.5 Bay lên, hiện lại phía dưới',
  'S2.6 Nảy khi chạm mép', 'S2.7 Lướt đến vị trí', 'S2.8 Đi theo đường', 'S2.9 Giới hạn trong khung',
  'S3.1 Đổi trang phục tạo chuyển động', 'S3.2 Nói, hội thoại', 'S3.3 Ẩn hiện, kích thước, hiệu ứng', 'S3.4 Đổi phông nền, chuyển cảnh', 'S3.5 Âm thanh', 'S3.6 Lớp trước, lớp sau',
  'S4.1 Các sự kiện bắt đầu', 'S4.2 Phát tin, nhận tin', 'S4.3 Màn bắt đầu, chơi, kết thúc', 'S4.4 Nút bấm',
  'S5.1 Vòng lặp', 'S5.2 Nếu thì, nếu không thì', 'S5.3 Va chạm', 'S5.4 Và, hoặc, không', 'S5.5 Đợi, dừng',
  'S6.1 Biến điểm', 'S6.2 Đồng hồ đếm ngược', 'S6.3 Mạng sống', 'S6.4 Số ngẫu nhiên', 'S6.5 Biến riêng của nhân vật', 'S6.6 Hiển thị biến',
  'S7.1 Hỏi và đợi', 'S7.2 Phép tính, đúng sai', 'S7.3 Xử lý chữ', 'S7.4 Bộ câu hỏi',
  'S8.1 Tạo và xoá bản sao', 'S8.2 Sinh bản sao liên tục', 'S8.3 Giới hạn số bản sao', 'S8.4 Nhặt, mang, thả',
  'S9.1 Danh sách cơ bản', 'S9.2 Nhập danh sách từ tệp', 'S9.3 Chọn ngẫu nhiên không trùng', 'S9.4 Bảng xếp hạng',
  'S10.1 Bút vẽ', 'S10.2 Vẽ hình theo số đo', 'S10.3 Khối tự tạo', 'S10.4 Đường tròn, lưới ô',
]

/** chủ đề của một dạng bài ("S2.3 …" → '2. Toạ độ và di chuyển'), không nhận ra → '' */
export function chuDeCuaDang(dang) {
  const m = String(dang || '').match(/^S(\d+)\./)
  return m ? CHU_DE_SCRATCH[Number(m[1]) - 1] || '' : ''
}

/** sắp bài Scratch theo dạng (S1.1 < S1.2 < … < S2.1 < … < S10.4, so số chứ không so chữ) rồi theo tên */
export function sapXepBaiScratch(ds) {
  const khoa = d => { const m = String(d || '').match(/^S(\d+)\.(\d+)/); return m ? Number(m[1]) * 100 + Number(m[2]) : 1e6 }
  return [...ds].sort((a, b) => khoa(a.dang) - khoa(b.dang) || String(a.ten).localeCompare(String(b.ten), 'vi'))
}

/** tách đề Scratch thành phần đề và danh sách tự kiểm tra (các dòng "- [ ] …" sau tiêu đề "Tự kiểm tra") */
export function tachTuKiem(deBai) {
  const dong = String(deBai || '').split('\n')
  const i = dong.findIndex(l => /^\s*\**\s*Tự kiểm tra/i.test(l.replace(/^#+\s*/, '')))
  if (i < 0) return { de: String(deBai || '').trim(), tuKiem: [] }
  const tuKiem = dong.slice(i + 1).map(l => l.match(/^\s*-\s*\[\s?\]\s*(.+)$/)).filter(Boolean).map(m => m[1].trim())
  return { de: dong.slice(0, i).join('\n').trim(), tuKiem }
}

// ── kiểm tra cấu trúc dự án .sb3 ─────────────────────────────────────────────
// Mỗi yêu cầu: { loai: 'khoi', khoi: [opcode…] } (có ít nhất 1 khối thuộc danh sách) · { loai: 'khoi_du', khoi: [...] } (có đủ mọi khối)
// · { loai: 'nhan_vat' | 'trang_phuc' | 'phong_nen' | 'bien' | 'danh_sach' | 'am_thanh', toi_thieu: n }
// trang_phuc = số trang phục của nhân vật nhiều trang phục nhất; am_thanh = tổng số âm thanh của các nhân vật và sân khấu.

/** tóm tắt project.json của tệp .sb3 → { khoi: Set(opcode), nhanVat, trangPhuc, phongNen, bien, danhSach, amThanh } */
export function tomTatDuAn(project) {
  const targets = project?.targets || []
  const khoi = new Set()
  let nhanVat = 0, trangPhuc = 0, phongNen = 0, bien = 0, danhSach = 0, amThanh = 0
  for (const t of targets) {
    for (const b of Object.values(t.blocks || {})) if (b && typeof b === 'object' && b.opcode) khoi.add(b.opcode)
    bien += Object.keys(t.variables || {}).length
    danhSach += Object.keys(t.lists || {}).length
    amThanh += (t.sounds || []).length
    if (t.isStage) phongNen = (t.costumes || []).length
    else { nhanVat++; trangPhuc = Math.max(trangPhuc, (t.costumes || []).length) }
  }
  return { khoi, nhanVat, trangPhuc, phongNen, bien, danhSach, amThanh }
}

const DEM = { nhan_vat: 'nhanVat', trang_phuc: 'trangPhuc', phong_nen: 'phongNen', bien: 'bien', danh_sach: 'danhSach', am_thanh: 'amThanh' }

/** một yêu cầu có đạt không (tt = tomTatDuAn) */
export function datYeuCau(tt, yc) {
  if (!yc || !tt) return false
  if (yc.loai === 'khoi') return (yc.khoi || []).some(k => tt.khoi.has(k))
  if (yc.loai === 'khoi_du') return (yc.khoi || []).every(k => tt.khoi.has(k))
  if (DEM[yc.loai]) return tt[DEM[yc.loai]] >= (Number(yc.toi_thieu) || 1)
  return false
}

/** kiểm tra dự án theo danh sách yêu cầu [{ ten, yc }] → [{ ten, dat }] */
export function kiemTraDuAn(project, cacYeuCau = []) {
  const tt = tomTatDuAn(project)
  return cacYeuCau.map(({ ten, yc }) => ({ ten, dat: datYeuCau(tt, yc) }))
}

/** điểm 1 lần luyện Scratch (thang 10): máy kiểm + học sinh tự tick, mỗi mục ngang nhau; đạt hết = 10 */
export function diemLuyenScratch(ketQuaMay = [], tuKiem = []) {
  const tong = ketQuaMay.length + tuKiem.length
  if (!tong) return 0
  const dat = ketQuaMay.filter(k => k.dat).length + tuKiem.filter(Boolean).length
  return Math.round((dat / tong) * 100) / 10
}
