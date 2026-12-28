# Mã học sinh thay cho họ tên

Mục tiêu: Neon và Supabase chỉ giữ mã (hs + 4 số). Họ tên nằm trong một Google Sheet riêng của giáo viên ("bảng nối").

## Bật bảng nối (chưa bật thì app chạy y như cũ)
1. Google Cloud Console → tạo hoặc chọn 1 dự án → bật **Google Sheets API**.
2. IAM & Admin → Service Accounts → tạo tài khoản máy (không cần cấp vai trò) → Keys → Add key → JSON. Tệp JSON là bí mật: không gửi qua chat, không đưa lên Git.
3. Mở bảng nối → Chia sẻ → dán email tài khoản máy → quyền **Người chỉnh sửa**. Không bật chia sẻ bằng link.
4. Vercel → Settings → Environment Variables (thử ở **Preview** trước, chưa tích Production):
   `BANG_NOI_SHEET_ID` = đoạn mã trong link Sheet · `GOOGLE_SA_EMAIL` = `client_email` · `GOOGLE_SA_KEY` = `private_key` (cả BEGIN/END) · `VITE_BANG_NOI` = `1`.
5. Redeploy nhánh, mở link thử.

⚠ Bản Preview dùng CHUNG dữ liệu thật (Neon, Supabase): chỉ xem, đừng tạo / xoá học sinh khi thử.

## Tắt / quay lại
Xoá `VITE_BANG_NOI` rồi Redeploy. Làm được chừng nào họ tên còn trong Neon (trước bước xoá tên). Học sinh TẠO SAU khi bật chỉ có mã ở Neon.

## Quy ước bảng nối
- Trang tính ĐẦU TIÊN, cột A mã tài khoản · B mã học sinh · C họ tên · D tên đăng nhập cũ. Dòng 1 là tiêu đề. Đừng đổi thứ tự cột, đừng sửa cột A, B.
- App đọc lại sau tối đa 5 phút, hoặc khi tải lại trang.
- Sheet lỗi → trang vẫn chạy, hiện thứ Neon đang có.

## Các bước còn lại
- [ ] Đổi tên đăng nhập sang mã (cần mở rộng Edge Function `update-user`; bỏ dòng `console.log` có họ tên trong `create-user`)
- [ ] Thay họ tên trong Neon bằng mã (hồ sơ, tên tệp, nhận xét, tin nhắn), có nhánh dự phòng
- [ ] Xoá bản dự phòng còn họ tên
