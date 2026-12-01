// Bản nháp lưu trên máy học sinh (localStorage): lỡ tải lại trang không mất bài đang làm.
// Trình duyệt chặn lưu (chế độ ẩn danh, đầy bộ nhớ) thì bỏ qua — app vẫn dùng bình thường.

/** đọc bản nháp theo khoá (không có / lỗi → '') */
export function docNhap(khoa) {
  try { return (khoa && localStorage.getItem(khoa)) || '' } catch { return '' }
}

/** ghi bản nháp theo khoá (lỗi thì bỏ qua) */
export function ghiNhap(khoa, giaTri) {
  try { if (khoa) localStorage.setItem(khoa, giaTri) } catch { /* trình duyệt chặn lưu */ }
}
