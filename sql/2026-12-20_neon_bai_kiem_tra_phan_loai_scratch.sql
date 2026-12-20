-- CHẠY TRÊN NEON (SQL Editor) — thêm bài "Thử thách phân loại Scratch: Hứng táo" (4 bài tập, nộp .sb3 từng nhiệm vụ). 20/12/2026
-- TRƯỚC KHI CHẠY: sửa tên khoá ở dòng  v_ten_khoa := 'SCRATCH D1';  nếu lớp kiểm tra thuộc khoá khác.
-- Chạy lại nhiều lần được: bài đã có (cùng khoá + cùng tên bài) thì bỏ qua.
-- Bài thêm vào ở trạng thái CHƯA XUẤT BẢN: thầy xem lại ở trang Bài học, đến buổi kiểm tra mới
-- bật xuất bản + mở chủ đề / tick bài cho lớp, để học sinh không xem đề trước.
-- Nguồn đề: Claude Doc "Bài kiểm tra trình độ Scratch: Hứng táo" (thầy đã duyệt 20/12/2026).
-- Chủ đề: dùng chủ đề "Kiểm tra phân loại" của khoá; chưa có thì tạo.

do $$
declare
  v_ten_khoa text := 'SCRATCH D1';
  v_khoa     text;
  v_chu_de   text := 'Kiểm tra phân loại';
  v_thu_tu   int;
  v_them     int;
begin
  select value into v_khoa from public.grades where lower(value) = lower(v_ten_khoa) limit 1;
  if v_khoa is null then
    raise exception 'Không thấy khoá "%". Các khoá đang có: %', v_ten_khoa,
      (select string_agg(value, ' | ' order by value) from public.grades);
  end if;

  if not exists (select 1 from public.topics where grade = v_khoa and name = v_chu_de) then
    insert into public.topics (name, grade) values (v_chu_de, v_khoa);
  end if;

  select coalesce(max("order"), 0) + 1 into v_thu_tu
    from public.lessons where grade = v_khoa and topic = v_chu_de;

  insert into public.lessons
    (title, grade, topic, description, ai_context, "order", has_practice, practice_type,
     practice_instructions, is_published, question_ids)
  select x.tieu_de, v_khoa, v_chu_de, x.mo_ta, x.ly_thuyet, v_thu_tu, true, null,
         x.thuc_hanh, false, '{}'
  from (values (
$nd$Thử thách phân loại Scratch: Hứng táo$nd$,
$nd$Làm trò chơi "Hứng táo" qua 4 nhiệm vụ nối tiếp trong 60 phút. Làm được đến đâu, nộp đến đó!$nd$,
$nd$## Thể lệ

- Thời gian: **60 phút** cho cả 4 nhiệm vụ. Thầy bấm giờ trên lớp.
- Em tự làm từ một dự án Scratch **trống**, được dùng nhân vật và phông nền có sẵn trong thư viện Scratch.
- Em làm **tiếp trên cùng một dự án** từ nhiệm vụ 1 đến nhiệm vụ 4.
- Xong mỗi nhiệm vụ: **Tập tin → Lưu về máy tính**, đặt tên `NV1_HoTen.sb3`, `NV2_HoTen.sb3`… rồi **nộp ngay** vào đúng ô bài tập đó. Đừng đợi đến cuối giờ.
- Hết giờ mà đang làm dở nhiệm vụ nào thì vẫn lưu và nộp phần đã làm.
- Đây là bài kiểm tra: em tự làm, không hỏi gợi ý cách làm. Đọc kĩ yêu cầu từng nhiệm vụ nhé!$nd$,
$nd$[{"instructions": "NHIỆM VỤ 1 – Điều khiển giỏ (khoảng 10 phút)\n\nTrò chơi \"Hứng táo\": một chiếc giỏ ở dưới sân khấu hứng những quả táo rơi từ trên xuống.\n\nYêu cầu:\n- Mỗi khi bấm cờ xanh, giỏ ở giữa phía dưới sân khấu (x = 0, y = −140).\n- Phím mũi tên trái, phải làm giỏ đi sang trái, sang phải.\n- Giỏ không ra khỏi mép trái và mép phải sân khấu.\n\nKhi xong: chọn Tập tin → Lưu về máy tính, đặt tên NV1_HoTen.sb3 (không dấu, ví dụ NV1_NguyenVanAn.sb3) rồi nộp vào ô bài tập này. Sau đó làm tiếp nhiệm vụ sau trên cùng dự án.", "rubric": "Tiêu chí chấm (đạt từ 7/10; mục có dấu * là bắt buộc)\nCó giỏ và phông nền; bấm cờ xanh giỏ về x = 0, y = −140: 2đ\n(*) Phím trái và phím phải đều làm giỏ di chuyển đúng hướng: 4đ\nGiỏ chỉ đi ngang, không đi lên xuống: 1đ\nGiỏ không ra khỏi mép trái, mép phải (điều kiện theo x, hoặc \"nếu chạm cạnh thì bật lại\" mà vẫn giữ y): 3đ", "instruction_file_url": ""}, {"instructions": "NHIỆM VỤ 2 – Táo rơi và tính điểm (khoảng 10 phút)\n\nYêu cầu:\n- Táo rơi từ trên cùng xuống, mỗi lần xuất hiện ở một vị trí ngang khác nhau.\n- Hứng được táo thì được 1 điểm. Điểm hiện trên sân khấu và về 0 khi bắt đầu chơi lại.\n- Táo rơi xuống đáy thì không được điểm.\n- Sau mỗi lần hứng được hoặc rơi xuống đáy, lại có táo mới rơi.\n\nKhi xong: chọn Tập tin → Lưu về máy tính, đặt tên NV2_HoTen.sb3 (không dấu, ví dụ NV2_NguyenVanAn.sb3) rồi nộp vào ô bài tập này. Sau đó làm tiếp nhiệm vụ sau trên cùng dự án.", "rubric": "Tiêu chí chấm (đạt từ 7/10; mục có dấu * là bắt buộc)\nCó biến Điểm (hoặc tên tương tự), đặt về 0 khi bấm cờ xanh: 2đ\nTáo bắt đầu ở trên cùng với x ngẫu nhiên: 2đ\nTáo rơi liên tục trong vòng lặp: 2đ\n(*) Chạm giỏ thì Điểm tăng đúng 1 và táo quay lên trên: 3đ\nChạm đáy thì táo quay lên trên, không cộng điểm: 1đ", "instruction_file_url": ""}, {"instructions": "NHIỆM VỤ 3 – Thắng và thua (khoảng 15 phút)\n\nYêu cầu:\n- Mỗi lượt chơi có 60 giây, thời gian còn lại hiện trên sân khấu.\n- Có bom rơi xuống từ những vị trí khác nhau. Giỏ hứng phải bom là thua.\n- Đạt 15 điểm trước khi hết giờ là thắng. Hết giờ mà chưa đủ 15 điểm là thua.\n- Thắng hay thua, giỏ đều báo kết quả và trò chơi dừng lại.\n\nKhi xong: chọn Tập tin → Lưu về máy tính, đặt tên NV3_HoTen.sb3 (không dấu, ví dụ NV3_NguyenVanAn.sb3) rồi nộp vào ô bài tập này. Sau đó làm tiếp nhiệm vụ sau trên cùng dự án.", "rubric": "Tiêu chí chấm (đạt từ 7/10; mục có dấu * là bắt buộc)\nCó biến Thời gian bắt đầu 60, mỗi giây giảm 1: 2đ\nCó bom rơi từ vị trí ngẫu nhiên: 2đ\n(*) Chạm bom thì báo thua và trò chơi dừng: 2đ\nHết giờ mà chưa đủ 15 điểm thì báo hết giờ / thua và dừng: 2đ\nĐủ 15 điểm thì báo chiến thắng và dừng: 2đ", "instruction_file_url": ""}, {"instructions": "NHIỆM VỤ 4 – Mưa táo (khoảng 20 phút)\n\nYêu cầu:\n- Táo rơi thành mưa: cứ mỗi giây có thêm một quả, nhiều quả cùng rơi trên sân khấu.\n- Mỗi quả rơi với tốc độ riêng, chọn ngẫu nhiên từ 2 đến 6. Quả nhanh, quả chậm khác nhau.\n- Quả đã được hứng hoặc đã rơi xuống đáy thì biến mất.\n- Khi trò chơi kết thúc, sân khấu chuyển sang màn hình \"Kết thúc\", không còn quả nào rơi và giỏ thông báo số điểm.\n- Bắt buộc: chỉ có một nhân vật Táo; dùng clone, biến riêng cho từng clone và broadcast để báo kết thúc.\n\nThử thách thêm (không bắt buộc): có hai loại táo trông khác nhau, táo đỏ được 1 điểm, táo vàng được 3 điểm.\n\nKhi xong: chọn Tập tin → Lưu về máy tính, đặt tên NV4_HoTen.sb3 (không dấu, ví dụ NV4_NguyenVanAn.sb3) rồi nộp vào ô bài tập này.", "rubric": "Tiêu chí chấm (đạt từ 7/10; mục có dấu * là bắt buộc)\n(*) Táo gốc ẩn, mỗi giây tạo 1 bản sao; có khối \"khi tôi bắt đầu là bản sao\": 3đ\n(*) Biến Tốc độ tạo ở chế độ \"Chỉ cho nhân vật này\" (For this sprite only); mỗi bản sao tự đặt giá trị ngẫu nhiên 2–6 và rơi theo giá trị đó: 3đ\nBản sao bị xoá khi chạm giỏ (có cộng điểm) và khi chạm đáy: 1đ\n(*) Có phát tin Kết thúc; ít nhất 2 nhân vật hoặc sân khấu nhận tin và làm đúng việc (đổi phông, ẩn / xoá táo, giỏ nói điểm): 3đ\nLưu ý: nếu biến Tốc độ là \"cho tất cả nhân vật\" thì mọi quả rơi cùng tốc độ → không đạt mục biến riêng.\nThử thách thêm (2 loại táo) không cộng điểm, chỉ ghi nhận trong nhận xét.", "instruction_file_url": ""}]$nd$
  )) as x(tieu_de, mo_ta, ly_thuyet, thuc_hanh)
  where not exists (select 1 from public.lessons l where l.grade = v_khoa and l.title = x.tieu_de);

  get diagnostics v_them = row_count;
  raise notice 'Khoá "%", chủ đề "%": thêm % bài mới (bài đã có thì bỏ qua).', v_khoa, v_chu_de, v_them;
end $$;

-- Kiểm tra: bài vừa thêm có 4 bài tập
select grade, topic, title, is_published, jsonb_array_length(practice_instructions::jsonb) as so_bai_tap
from public.lessons
where title = 'Thử thách phân loại Scratch: Hứng táo';
