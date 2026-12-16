-- CHẠY TRÊN NEON (SQL Editor) — thêm bài "Màn hình ánh sáng" vào ngân hàng bài Python + mở cho khoá
-- PYTHON A NÂNG CAO, PYTHON A LUYỆN THI, PYTHON B NÂNG CAO. 16/12/2026
-- Chạy lại nhiều lần được: đã có bài cùng tên thì không thêm lần nữa; khoá nào không có thì bỏ qua.
-- Ảnh minh họa nằm ở public/bai-luyen/man-hinh-anh-sang.jpg — hiện sau khi mã được đưa lên (Vercel deploy).
-- 16 test: 11 test nhỏ (duyệt từng ô vẫn qua) + 5 test lớn tới 10^9 (phải dùng công thức).

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.bai_luyen where ung_dung = 'python' and ten = 'Màn hình ánh sáng') then
    raise notice 'Đã có bài "Màn hình ánh sáng" — bỏ qua';
    return;
  end if;

  insert into public.bai_luyen (ung_dung, cach_cham, ten, de_bai, dang, do_kho, nguon, tu_khoa_hoc)
  values ('python', 'test', 'Màn hình ánh sáng',
    $q$Để chuẩn bị cho chương trình văn nghệ, bộ phận ánh sáng đã lắp đặt một màn hình đèn LED rất lớn gồm $m$ hàng và $n$ cột có chứa các bóng đèn trong từng đơn vị ô vuông của màn hình. Ban đầu, tất cả các bóng đèn đều đang hiển thị màu **Xanh**. Theo kịch bản biểu diễn, bộ phận ánh sáng thực hiện thay đổi màu sắc của các bóng đèn (bóng đang màu Xanh sẽ chuyển sang màu Đỏ, bóng đang màu Đỏ sẽ chuyển sang màu Xanh) thông qua hai thao tác kỹ thuật sau:

- **Thao tác 1:** Thay đổi màu sắc của tất cả các bóng đèn nằm ở các **hàng lẻ** (hàng 1, 3, 5, ...).
- **Thao tác 2:** Thay đổi màu sắc của tất cả các bóng đèn nằm ở các **cột chẵn** (cột 2, 4, 6, ...).

**Yêu cầu:** Cho trước hai số tự nhiên $m$ và $n$ là số hàng và số cột của màn hình đèn LED. Em hãy cho biết sau khi bộ phận ánh sáng thực hiện xong cả hai thao tác theo đúng thứ tự như trên sẽ có bao nhiêu bóng đèn hiển thị màu Xanh và bao nhiêu bóng đèn hiển thị màu Đỏ.

## Dữ liệu

- Dòng 1: Chứa số tự nhiên $m$ $(1 \le m \le 10^9)$.
- Dòng 2: Chứa số tự nhiên $n$ $(1 \le n \le 10^9)$.

## Kết quả

- Dòng 1: Số lượng bóng đèn màu Xanh.
- Dòng 2: Số lượng bóng đèn màu Đỏ.

## Ví dụ 1

**Nhập vào**

```
3
3
```

**In ra**

```
4
5
```

**Giải thích**

- Ban đầu: 9 bóng đều màu Xanh.
- Thao tác 1: Các bóng hàng 1 và 3 đổi thành Đỏ (6 Đỏ, 3 Xanh).
- Thao tác 2: Đổi màu cột 2. Bóng $(1, 2)$ và $(3, 2)$ đang Đỏ thành Xanh; bóng $(2, 2)$ đang Xanh thành Đỏ.
- Kết quả: 4 bóng Xanh và 5 bóng Đỏ.

## Ví dụ 2

**Nhập vào**

```
4
6
```

**In ra**

```
12
12
```

**Minh họa**

![Minh họa màn hình 4 × 6](/bai-luyen/man-hinh-anh-sang.jpg)$q$,
    'Bảng – lưới – đếm hình', 'trung_binh', 'Giáo viên', false)
  returning id into v_id;

  insert into public.bai_luyen_bi_mat (bai_id, loi_giai, tieu_chi)
  values (v_id, $q$# Bóng (i, j) bị đổi màu đúng 1 lần (i lẻ và j lẻ, hoặc i chẵn và j chẵn) thì thành Đỏ;
# đổi 0 lần hoặc 2 lần thì vẫn Xanh. m, n tới 10^9 nên phải đếm bằng công thức, không duyệt từng ô.
m = int(input())
n = int(input())
hang_le, hang_chan = (m + 1) // 2, m // 2
cot_le, cot_chan = (n + 1) // 2, n // 2
do = hang_le * cot_le + hang_chan * cot_chan
xanh = m * n - do
print(xanh)
print(do)$q$, '');

  insert into public.bai_luyen_test (bai_id, thu_tu, input, expected, diem)
  select v_id, t.thu_tu, replace(t.input, '\n', chr(10)), replace(t.expected, '\n', chr(10)), t.diem
  from (values
    (0, '3\n3', '4\n5', 1),
    (1, '4\n6', '12\n12', 1),
    (2, '1\n1', '0\n1', 1),
    (3, '1\n2', '1\n1', 1),
    (4, '2\n1', '1\n1', 1),
    (5, '2\n2', '2\n2', 1),
    (6, '5\n7', '17\n18', 1),
    (7, '8\n1', '4\n4', 1),
    (8, '100\n99', '4950\n4950', 1),
    (9, '1000\n1000', '500000\n500000', 1),
    (10, '123456\n7', '432096\n432096', 1),
    (11, '1000000000\n1', '500000000\n500000000', 1),
    (12, '1000000000\n1000000000', '500000000000000000\n500000000000000000', 1),
    (13, '999999999\n999999999', '499999999000000000\n499999999000000001', 1),
    (14, '999999999\n1000000000', '499999999500000000\n499999999500000000', 1),
    (15, '987654321\n123456789', '60966315556317634\n60966315556317635', 1)
  ) as t(thu_tu, input, expected, diem);

  insert into public.bai_luyen_mo (bai_id, grade)
  select v_id, g.value from public.grades g
  where g.value in ('PYTHON A NÂNG CAO', 'PYTHON A LUYỆN THI', 'PYTHON B NÂNG CAO')
  on conflict do nothing;
end $$;
