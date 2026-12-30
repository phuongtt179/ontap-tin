# Gộp app điểm danh, học phí (repo DIEM_DANH) vào app nộp bài

Trạng thái 30/12/2026: đã viết code trên nhánh `claude/gop-diem-danh-hoc-phi`. **Chưa** chạy SQL trên Neon, **chưa** chép dữ liệu,
**chưa** gộp vào `main`. Ngày chuyển do thầy quyết.

⚠ Phải chạy tệp SQL trên Neon TRƯỚC khi gộp nhánh. Gộp trước thì trang Điểm danh và thẻ điểm danh ở Tổng quan báo lỗi.

## Có gì

| Trang | Ai vào được | Việc |
|---|---|---|
| Điểm danh `/teacher/attendance` | giáo viên: mọi lớp; trợ giảng: lớp được giao | bấm tên em vắng, học bù, bảng cả tháng |
| Học phí `/teacher/hoc-phi` | giáo viên | thu theo lớp, theo em, còn nợ, doanh thu, biên lai |
| Danh sách thu phí `/teacher/lop-thu-phi` | giáo viên | lớp, học phí, học sinh, lớp chính / phụ, ngày học riêng, chuyển lớp |
| Buổi dạy, lương `/teacher/luong` | giáo viên | ghi buổi dạy, trả lương, giao lớp cho trợ giảng |

- Danh sách lớp ở đây (`dd_lop`, `dd_hs_lop`) TÁCH khỏi ghi danh khoá học (`student_enrollments`). Đổi bên này không đổi bên kia.
- Học bù: buổi vắng gốc vẫn là vắng, lượt bù ghi bảng riêng `dd_hoc_bu`, số buổi tính cho lớp gốc, không thu thêm.
- Trợ giảng không đọc được bảng `dd_*` nào; chỉ đi qua các hàm máy chủ, chỉ lớp được giao, không trả về tiền hay số điện thoại.
- Tệp SQL cũng vá một lỗ có sẵn: trước đây trợ giảng tự đổi được vai trò của mình thành giáo viên.
- Trang Điểm danh kiểu cũ (học sinh tự bấm) bị thay; bảng `attendance_*` giữ nguyên, không xoá.
- Không chuyển: Nhật ký, Nhắc việc, Trợ lý AI, bảng tài khoản đăng nhập của app cũ.

## Các bước (mỗi bước ghi vào Neon đều cần thầy đồng ý)

1. **Tạo bảng**: chạy `sql/2026-12-30_neon_diem_danh_hoc_phi.sql` trên Neon, rồi Data API → Refresh schema cache. Không đụng dữ liệu đang có.
2. **Lấy dữ liệu cũ** (chỉ đọc): `node scripts/chuyen-diem-danh.mjs lay` → `SaoLuu/diem-danh/cu.json`. Tệp này cũng là bản sao lưu.
3. **Tệp nối** `SaoLuu/diem-danh/noi.json` (có dữ liệu học sinh, không đưa lên Git):
   ```json
   { "hocSinh":  { "<id em ở app cũ>": "<id tài khoản nộp bài>" },
     "troGiang": { "<id trợ giảng ở app cũ>": "<id tài khoản>" },
     "suaTen":   { "<id em ở app cũ>": "Họ tên đúng" },
     "ngayHoc":  [{ "hocSinh": "<id em>", "lop": "<id lớp>", "thu": [6] }] }
   ```
   Nối theo id, không theo tên: có hai em trùng họ tên. Thứ: 1 = thứ Hai … 7 = Chủ nhật.
4. **Tạo câu chép**: `node scripts/chuyen-diem-danh.mjs sql` → `chuyen.local.sql`. Chạy tệp đó trên Neon. Tất cả nằm trong một giao dịch:
   sai một chỗ thì không ghi gì; bảng đích đã có dữ liệu thì tự dừng.
5. **Đối chiếu**: `lay-moi` rồi `so`. Phải ra `KHỚP HẾT` mới đi tiếp.
6. **Thử**: thầy và một trợ giảng dùng thử trên bản xem trước của nhánh.
7. **Ngày chuyển**: ngừng ghi ở app cũ → làm lại bước 2, `sql --lam-lai`, chạy, bước 5 → gộp nhánh vào `main`.
   ⚠ `--lam-lai` XOÁ mọi thứ đã ghi thử ở app mới, kể cả học bù.
8. App cũ giữ chỉ để xem vài tuần rồi mới tắt.

**Quay lại**: hoàn tác lần gộp nhánh, dùng tiếp app cũ; các bảng `dd_*` để yên không ảnh hưởng gì. Những gì đã ghi ở app mới sau ngày chuyển phải nhập tay lại vào app cũ.

## Kiểm tra trên máy, không đụng Neon

`THU_PG_URL=postgres://postgres@localhost:5432/postgres npx vitest run tests/sql` (Postgres trên máy; dựng lại cơ sở dữ liệu `thu_diem_danh`).
Dữ liệu bịa để thử cả quy trình chép: `tests/sql/duLieuCuGia.js`.
