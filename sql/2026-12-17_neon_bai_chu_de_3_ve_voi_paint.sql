-- CHẠY TRÊN NEON (SQL Editor) — thêm 6 bài học Chủ đề 3 "Vẽ với Paint" cho khoá KN-TIỂU HỌC. 17/12/2026
-- Chạy lại nhiều lần được: bài nào đã có (cùng khoá + cùng tên bài) thì bỏ qua, không thêm trùng.
-- Bài thêm vào ở trạng thái CHƯA XUẤT BẢN: thầy/cô xem lại ở trang Bài học rồi bật xuất bản,
-- sau đó mở chủ đề + tick bài cho từng lớp như các chủ đề khác.
-- Nguồn nội dung (sửa ở đây rồi sinh lại tệp này, hoặc sửa thẳng trên trang Bài học):
--   docs/tai-lieu/ChuDe3_VeVoiPaint/Bai1..Bai6_*.txt — cùng mẫu docs/tai-lieu/NoiDung_Bai7_HieuUngAnimation.txt
-- Chủ đề: dùng chủ đề có chữ "Paint" sẵn có trong khoá; chưa có thì tạo chủ đề "3. Vẽ với Paint".

do $$
declare
  v_khoa   text;
  v_chu_de text;
  v_them   int;
begin
  select value into v_khoa from public.grades
   where value = 'KN-TIỂU HỌC' or lower(value) = lower('KN-TIỂU HỌC') limit 1;
  if v_khoa is null then
    raise exception 'Không thấy khoá KN-TIỂU HỌC. Các khoá đang có: %',
      (select string_agg(value, ' | ' order by value) from public.grades);
  end if;

  select name into v_chu_de from public.topics
   where grade = v_khoa and name ilike '%paint%' order by name limit 1;
  if v_chu_de is null then
    v_chu_de := '3. Vẽ với Paint';
    insert into public.topics (name, grade) values (v_chu_de, v_khoa);
  end if;

  insert into public.lessons
    (title, grade, topic, description, ai_context, "order", has_practice, practice_type,
     practice_instructions, is_published, question_ids)
  select x.tieu_de, v_khoa, v_chu_de, x.mo_ta, x.ly_thuyet, x.thu_tu, true, null,
         x.thuc_hanh, false, '{}'
  from (values
(1, $nd$Bài 1: Làm quen Paint$nd$, $nd$Mở phần mềm Paint, làm quen với bút chì, cục tẩy, bảng màu — và lưu bức vẽ đầu tiên của em!$nd$,
$nd$Em có thích vẽ tranh không? Trên máy tính có một "tờ giấy vẽ" không bao giờ hết giấy, không lo bẩn tay, vẽ sai thì xoá được ngay. Đó là phần mềm **Paint**! 🎨

## Paint là gì?

**Paint** là phần mềm vẽ tranh có sẵn trong máy tính Windows. Với Paint, em có thể vẽ nét, vẽ hình, tô màu, viết chữ lên tranh rồi **lưu lại** để in hoặc gửi cho thầy cô.

## Mở Paint như thế nào?

1. Bấm nút **Start** (biểu tượng cửa sổ ở góc dưới bên trái màn hình).
2. Gõ chữ **paint** vào ô tìm kiếm.
3. Bấm vào **Paint** để mở.

## Cửa sổ Paint có gì?

- 📋 **Thanh công cụ** ở phía trên: chứa bút, tẩy, hình, màu…
- ⬜ **Vùng vẽ (Canvas)**: tờ giấy trắng ở giữa — nơi em vẽ.
- 🎨 **Bảng màu (Colors)**: các ô màu để chọn màu vẽ.
- 📏 **Thanh trạng thái** ở dưới cùng: cho biết kích thước tranh và có nút **phóng to / thu nhỏ**.

## Các công cụ đầu tiên

- ✏️ **Pencil (Bút chì)**: vẽ nét mảnh, tự do như cầm bút chì.
- 🖌️ **Brushes (Cọ vẽ)**: vẽ nét to, mềm như cọ. Bấm mũi tên dưới Brushes để chọn kiểu cọ khác (cọ thư pháp, bút sáp, bình xịt…).
- 🧽 **Eraser (Cục tẩy)**: xoá phần vẽ sai.
- 📐 **Size (Độ dày)**: chọn nét mảnh hay nét dày.
- 🎨 **Màu 1 (Color 1)** là màu khi em **bấm chuột trái**. **Màu 2 (Color 2)** là màu khi em **bấm chuột phải**.

Muốn đổi màu: bấm vào ô **Color 1**, rồi bấm vào một màu trong bảng màu.

## Vẽ sai thì sao?

Đừng lo! Bấm **Ctrl + Z** để **quay lại** bước vừa vẽ (Undo). Bấm nhiều lần thì quay lại nhiều bước. 🔙

## Lưu bức vẽ

1. Bấm **File** → **Save as** (Lưu thành).
2. Chọn kiểu **PNG picture** (ảnh PNG).
3. Gõ tên tệp, ví dụ **NguyenVanAn_Paint1** → bấm **Save**.

Mẹo: tên tệp nên viết **không dấu, không cách**, có họ tên của em để thầy cô biết bài của ai.

## Nhớ nhé!

Paint giống tờ giấy vẽ thần kì: vẽ — sai thì **Ctrl + Z** — vẽ tiếp. Vẽ xong nhớ **lưu ảnh PNG** rồi nộp lên hệ thống nhé! 🌟$nd$,
$nd$[{"instructions":"BÀI 1 – Chữ kí và tên của em\n\nYêu cầu:\n1. Mở Paint.\n2. Dùng Pencil (bút chì) viết tên của em thật to giữa tờ giấy.\n3. Đổi sang màu khác, dùng Brushes (cọ vẽ) gạch một đường dưới tên.\n4. Lưu ảnh dạng PNG với tên HoTen_Paint1.png và nộp lên hệ thống.\n\nGợi ý: Muốn đổi màu, bấm ô Color 1 rồi bấm màu em thích. Viết sai thì bấm Ctrl + Z.","rubric":"Tiêu chí chấm\nCó viết tên của học sinh trên tranh (đọc được): 4đ\nCó đường gạch dưới tên bằng nét to (cọ vẽ): 2đ\nTên và đường gạch có ít nhất 2 màu khác nhau: 2đ\nĐặt đúng tên file dạng HoTen_Paint1.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 2 – Cầu vồng bảy màu\n\nYêu cầu:\n1. Dùng Brushes (cọ vẽ), chọn nét dày (Size).\n2. Vẽ 7 đường cong nằm sát nhau thành cầu vồng, mỗi đường một màu: đỏ, cam, vàng, lục, lam, chàm, tím.\n3. Lưu ảnh với tên HoTen_Paint2.png và nộp lên hệ thống.\n\nGợi ý: Vẽ đường cong bằng cách giữ chuột trái và kéo thành hình cái cầu. Đổi màu trước mỗi đường.","rubric":"Tiêu chí chấm\nCó các đường cong xếp thành hình cầu vồng: 3đ\nCó đủ 7 màu khác nhau: 3đ\nNét vẽ dày, rõ (dùng cọ hoặc chọn độ dày lớn): 2đ\nĐặt đúng tên file dạng HoTen_Paint2.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 3 – Thử các loại cọ\n\nYêu cầu:\n1. Vẽ 4 đường ngang, mỗi đường dùng 1 kiểu cọ khác nhau (ví dụ: cọ thường, cọ thư pháp, bút sáp, bình xịt).\n2. Mỗi đường một màu khác nhau.\n3. Lưu ảnh với tên HoTen_Paint3.png và nộp lên hệ thống.\n\nGợi ý: Bấm mũi tên nhỏ dưới chữ Brushes để thấy các kiểu cọ.","rubric":"Tiêu chí chấm\nCó ít nhất 4 đường nét: 2đ\nCác đường dùng ít nhất 3 kiểu cọ khác nhau (nét trông khác nhau rõ): 4đ\nCác đường có màu khác nhau: 2đ\nĐặt đúng tên file dạng HoTen_Paint3.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 4 – Bông hoa đầu tiên\n\nYêu cầu:\n1. Dùng Pencil hoặc Brushes vẽ 1 bông hoa: có nhụy, cánh hoa, cuống và lá.\n2. Cánh hoa và lá dùng màu khác nhau.\n3. Nếu vẽ lem ra ngoài, dùng Eraser (cục tẩy) để xoá cho gọn.\n4. Lưu ảnh với tên HoTen_Paint4.png và nộp lên hệ thống.\n\nGợi ý: Vẽ nhụy hoa tròn ở giữa trước, sau đó vẽ cánh xung quanh, cuối cùng vẽ cuống và lá.","rubric":"Tiêu chí chấm\nTranh có hình bông hoa nhận ra được (nhụy, cánh): 3đ\nCó cuống và lá: 2đ\nDùng ít nhất 3 màu (cánh, nhụy, lá khác màu): 3đ\nĐặt đúng tên file dạng HoTen_Paint4.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""}]$nd$),

(2, $nd$Bài 2: Vẽ hình cơ bản và tô màu$nd$, $nd$Vẽ hình tròn, hình vuông, tam giác, ngôi sao thật đẹp và tô màu chỉ bằng một cú bấm với thùng sơn!$nd$,
$nd$Vẽ một hình tròn thật tròn bằng tay rất khó, đúng không? Trong Paint có **công cụ hình** giúp em vẽ hình tròn, hình vuông, ngôi sao… thẳng tắp và đều đặn chỉ trong một lần kéo chuột! ⭐

## Nhóm Shapes (Hình)

Ở thanh công cụ có ô **Shapes** chứa rất nhiều hình:

- ➖ **Line (Đường thẳng)** và **Curve (Đường cong)**
- ⭕ **Oval (Hình bầu dục / hình tròn)**
- ⬜ **Rectangle (Hình chữ nhật / hình vuông)**
- 🔺 **Triangle (Tam giác)**, ⭐ **Star (Ngôi sao)**, ❤️ **Heart (Trái tim)**, ➡️ **Arrow (Mũi tên)**…

## Cách vẽ một hình

1. Bấm chọn hình trong ô **Shapes**.
2. Đưa chuột vào vùng vẽ, **giữ chuột trái và kéo** chéo xuống.
3. Thả chuột là hình hiện ra.

✨ Mẹo: **giữ phím Shift** trong khi kéo → được **hình tròn thật tròn**, **hình vuông thật vuông**, đường thẳng thật thẳng.

## Viền và ruột của hình

Khi vừa vẽ xong hình (hình còn khung chấm chấm bao quanh), em chỉnh được:

- **Outline (Viền)**: kiểu nét viền — liền, bút sáp, không viền (No outline)…
- **Fill (Ruột)**: tô kín bên trong hình — **Solid color** là tô một màu đặc.
- Màu **viền** là **Color 1**, màu **ruột** là **Color 2**.

## Thùng sơn — Fill with color

🪣 **Fill with color** (biểu tượng thùng sơn) đổ màu kín cả vùng được bao quanh bởi nét vẽ.

1. Chọn màu ở **Color 1**.
2. Bấm thùng sơn, bấm vào **bên trong** hình.

⚠️ Chú ý: nếu đường viền **bị hở**, màu sẽ **tràn ra ngoài** cả tờ giấy! Khi đó bấm **Ctrl + Z**, nối kín chỗ hở rồi đổ màu lại.

## Lấy màu — Color picker

💧 **Color picker** (ống hút màu): bấm vào một chỗ trên tranh để lấy đúng màu đó, rồi dùng để vẽ hay tô tiếp. Bấm **Edit colors** nếu muốn tự pha màu mới.

## Nhớ nhé!

Chọn hình → kéo chuột (giữ **Shift** cho đều) → tô bằng **thùng sơn**. Viền phải **kín** thì màu mới không tràn. 🎨$nd$,
$nd$[{"instructions":"BÀI 1 – Bộ sưu tập hình\n\nYêu cầu:\n1. Vẽ 4 hình: 1 hình tròn, 1 hình vuông, 1 tam giác, 1 ngôi sao.\n2. Hình tròn phải thật tròn, hình vuông phải thật vuông (giữ phím Shift khi kéo).\n3. Lưu ảnh với tên HoTen_Hinh1.png và nộp lên hệ thống.\n\nGợi ý: Chọn hình trong ô Shapes, giữ Shift rồi mới kéo chuột.","rubric":"Tiêu chí chấm\nCó đủ 4 hình: tròn, vuông, tam giác, ngôi sao: 4đ\nHình tròn tròn đều, hình vuông vuông đều (không méo): 3đ\nCác hình rõ ràng, không chồng lên nhau: 1đ\nĐặt đúng tên file dạng HoTen_Hinh1.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 2 – Tô màu bằng thùng sơn\n\nYêu cầu:\n1. Vẽ lại 4 hình như bài 1 (hoặc mở bài 1 ra làm tiếp).\n2. Dùng Fill with color (thùng sơn) tô mỗi hình một màu khác nhau.\n3. Tô nền tờ giấy (phần trắng bên ngoài) bằng một màu nhạt.\n4. Lưu ảnh với tên HoTen_Hinh2.png và nộp lên hệ thống.\n\nGợi ý: Nếu màu tràn ra ngoài, bấm Ctrl + Z rồi kiểm tra xem viền hình có bị hở không.","rubric":"Tiêu chí chấm\nCó ít nhất 4 hình được tô kín màu bên trong: 4đ\nMỗi hình một màu khác nhau: 2đ\nNền tranh được tô màu (không còn trắng): 2đ\nĐặt đúng tên file dạng HoTen_Hinh2.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 3 – Ngôi nhà từ các hình\n\nYêu cầu:\n1. Ghép các hình để vẽ 1 ngôi nhà: thân nhà là hình chữ nhật, mái là tam giác, cửa ra vào là hình chữ nhật nhỏ, cửa sổ là hình vuông.\n2. Tô màu mái, thân nhà, cửa khác nhau.\n3. Lưu ảnh với tên HoTen_Hinh3.png và nộp lên hệ thống.\n\nGợi ý: Vẽ thân nhà trước, sau đó vẽ mái tam giác đặt khít lên trên.","rubric":"Tiêu chí chấm\nCó thân nhà (hình chữ nhật) và mái (tam giác) đặt đúng vị trí: 3đ\nCó cửa ra vào và cửa sổ: 2đ\nMái, thân nhà, cửa được tô màu khác nhau: 3đ\nĐặt đúng tên file dạng HoTen_Hinh3.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 4 – Hình có viền và ruột\n\nYêu cầu:\n1. Vẽ 3 trái tim bằng hình Heart.\n2. Trái tim 1: viền đỏ, không tô ruột.\n3. Trái tim 2: viền đen, ruột hồng (dùng Fill → Solid color).\n4. Trái tim 3: không viền (Outline → No outline), ruột tím.\n5. Lưu ảnh với tên HoTen_Hinh4.png và nộp lên hệ thống.\n\nGợi ý: Màu viền là Color 1, màu ruột là Color 2. Chỉnh Outline và Fill ngay khi hình vừa vẽ xong, còn khung chấm chấm.","rubric":"Tiêu chí chấm\nCó 3 hình trái tim: 2đ\nCó 1 trái tim chỉ có viền, ruột trắng: 2đ\nCó 1 trái tim vừa có viền vừa có ruột màu khác viền: 2đ\nCó 1 trái tim tô ruột, không có viền: 2đ\nĐặt đúng tên file dạng HoTen_Hinh4.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 5 – Robot vui nhộn\n\nYêu cầu:\n1. Chỉ dùng các hình trong Shapes (tròn, vuông, chữ nhật, tam giác, đường thẳng…) để vẽ 1 chú robot: có đầu, mắt, thân, 2 tay, 2 chân.\n2. Tô màu robot thật đẹp, ít nhất 4 màu.\n3. Lưu ảnh với tên HoTen_Hinh5.png và nộp lên hệ thống.\n\nGợi ý: Ăng-ten trên đầu robot có thể là một đường thẳng và một hình tròn nhỏ.","rubric":"Tiêu chí chấm\nRobot có đủ đầu, mắt, thân, 2 tay, 2 chân: 4đ\nRobot được vẽ bằng các hình có sẵn (nét thẳng, tròn đều): 1đ\nTô ít nhất 4 màu, tô kín, không lem: 3đ\nĐặt đúng tên file dạng HoTen_Hinh5.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""}]$nd$),

(3, $nd$Bài 3: Vẽ phong cảnh đơn giản$nd$, $nd$Ghép bầu trời, mặt trời, núi, cây, ngôi nhà thành một bức tranh phong cảnh — vẽ từ xa đến gần!$nd$,
$nd$Ở bài trước, em đã vẽ được hình tròn, hình vuông, tam giác. Hôm nay em sẽ **ghép** chúng lại thành cả một **bức tranh phong cảnh**: có trời, có núi, có cây, có nhà! 🏞️

## Phong cảnh gồm những gì?

Một bức tranh phong cảnh thường có 3 phần:

- ☁️ **Bầu trời** ở trên: mặt trời, mây, chim bay.
- ⛰️ **Cảnh xa** ở giữa: núi, đồi, biển.
- 🌳 **Cảnh gần** ở dưới: mặt đất, cỏ, cây, nhà, đường đi.

## Vẽ theo thứ tự: từ XA đến GẦN

1. Kẻ một **đường chân trời** chia đôi tờ giấy (trên là trời, dưới là đất).
2. Tô **trời** và **đất** bằng thùng sơn trước.
3. Vẽ **cảnh xa** (núi, mặt trời) — vật ở xa thì vẽ **nhỏ** hơn.
4. Vẽ **cảnh gần** (cây, nhà) — vật ở gần thì vẽ **to** hơn, đặt **thấp** hơn trên tranh.

## Vẽ các chi tiết bằng hình

- ☀️ **Mặt trời**: hình tròn (giữ Shift) + các tia là **Line**.
- ☁️ **Mây**: vài hình **Oval** chồng lên nhau, ruột trắng, không viền.
- ⛰️ **Núi**: hình **Triangle** hoặc vẽ bằng **Curve (đường cong)**.
- 🌳 **Cây**: thân là hình chữ nhật nâu, tán là hình tròn xanh.
- 🐦 **Chim**: vẽ chữ **V** nhỏ bằng Pencil hoặc Curve.

## Công cụ Curve — đường cong

1. Chọn **Curve**, kéo chuột vẽ một **đường thẳng**.
2. Bấm-giữ vào giữa đường và **kéo** → đường cong như đồi núi.
3. Có thể kéo thêm một lần nữa để uốn đường cong hai chỗ.

## Phóng to để tô chỗ nhỏ

Chỗ nhỏ khó tô? Dùng **Magnifier (Kính lúp)** hoặc thanh **phóng to** ở góc dưới bên phải để phóng to rồi tô, xong thì thu nhỏ lại. 🔍

## Nhớ nhé!

Vẽ **trời và đất trước**, rồi **xa trước — gần sau**. Vật ở xa nhỏ, vật ở gần to. Tranh sẽ có chiều sâu như thật! 🌄$nd$,
$nd$[{"instructions":"BÀI 1 – Bầu trời buổi sáng\n\nYêu cầu:\n1. Tô nền tờ giấy màu xanh da trời.\n2. Vẽ 1 mặt trời tròn màu vàng, có ít nhất 6 tia nắng.\n3. Vẽ ít nhất 2 đám mây trắng.\n4. Lưu ảnh với tên HoTen_PhongCanh1.png và nộp lên hệ thống.\n\nGợi ý: Đám mây là 3–4 hình Oval chồng lên nhau, chọn Outline là No outline và Fill là Solid color màu trắng.","rubric":"Tiêu chí chấm\nNền trời được tô màu xanh: 2đ\nCó mặt trời tròn màu vàng (hoặc cam): 2đ\nMặt trời có ít nhất 6 tia nắng: 2đ\nCó ít nhất 2 đám mây: 2đ\nĐặt đúng tên file dạng HoTen_PhongCanh1.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 2 – Đồi núi và cây xanh\n\nYêu cầu:\n1. Kẻ đường chân trời, tô trời màu xanh dương, tô đất màu xanh lá.\n2. Vẽ ít nhất 2 ngọn núi hoặc ngọn đồi ở phía xa.\n3. Vẽ ít nhất 2 cái cây (thân nâu, tán xanh) ở phía gần.\n4. Lưu ảnh với tên HoTen_PhongCanh2.png và nộp lên hệ thống.\n\nGợi ý: Núi dùng Triangle hoặc Curve. Cây ở gần vẽ to hơn và thấp hơn núi trên tranh.","rubric":"Tiêu chí chấm\nTranh chia rõ phần trời và phần đất, đều được tô màu: 2đ\nCó ít nhất 2 ngọn núi hoặc đồi: 2đ\nCó ít nhất 2 cái cây có thân và tán khác màu: 3đ\nCây vẽ to hơn và nằm thấp hơn núi (thể hiện gần – xa): 1đ\nĐặt đúng tên file dạng HoTen_PhongCanh2.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 3 – Ngôi nhà bên đường\n\nYêu cầu:\n1. Vẽ một bức tranh có: bầu trời, mặt trời, 1 ngôi nhà có mái và cửa, 1 con đường dẫn tới cửa nhà, ít nhất 1 cái cây.\n2. Tô màu kín tất cả các phần.\n3. Lưu ảnh với tên HoTen_PhongCanh3.png và nộp lên hệ thống.\n\nGợi ý: Con đường vẽ bằng 2 đường thẳng (Line) chụm lại dần về phía ngôi nhà, rồi tô màu bên trong.","rubric":"Tiêu chí chấm\nCó đủ bầu trời, mặt trời, ngôi nhà (mái + cửa), con đường, cây: 4đ\nCác phần được tô màu kín, không tràn lem: 3đ\nBố cục hợp lí (trời ở trên, nhà và cây đứng trên mặt đất): 1đ\nĐặt đúng tên file dạng HoTen_PhongCanh3.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 4 – Biển xanh\n\nYêu cầu:\n1. Vẽ tranh biển: bầu trời, mặt biển có sóng, bãi cát.\n2. Vẽ thêm ít nhất 2 trong các thứ sau: thuyền buồm, chim hải âu, mặt trời, cây dừa, con cá.\n3. Lưu ảnh với tên HoTen_PhongCanh4.png và nộp lên hệ thống.\n\nGợi ý: Sóng biển vẽ bằng Curve hoặc cọ vẽ màu trắng nhấp nhô. Thuyền buồm là 1 hình thang (hoặc nửa hình tròn) và 1 tam giác.","rubric":"Tiêu chí chấm\nCó đủ 3 phần: trời, biển, bãi cát, được tô màu khác nhau: 3đ\nMặt biển có vẽ sóng: 1đ\nCó ít nhất 2 chi tiết thêm (thuyền, chim, mặt trời, dừa, cá…): 3đ\nTranh gọn gàng, tô kín màu: 1đ\nĐặt đúng tên file dạng HoTen_PhongCanh4.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""}]$nd$),

(4, $nd$Bài 4: Chèn chữ và chỉnh sửa đối tượng$nd$, $nd$Viết chữ lên tranh, chọn — sao chép — di chuyển — xoay — phóng to hình đã vẽ. Vẽ một lần, dùng nhiều lần!$nd$,
$nd$Em vẽ được một bông hoa thật đẹp, giờ muốn có **cả một vườn hoa**? Không cần vẽ lại từng bông đâu! Hôm nay em học cách **chép, di chuyển, xoay, phóng to** hình đã vẽ và **viết chữ** lên tranh. ✂️🔤

## Viết chữ — công cụ Text

1. Bấm công cụ **A (Text)**.
2. Kéo chuột trên tranh để tạo một **khung chữ**.
3. Gõ chữ vào khung. Có thể gõ **tiếng Việt có dấu** như khi gõ văn bản.
4. Bôi đen chữ rồi chọn **phông chữ (Font)**, **cỡ chữ (Size)**, **in đậm (B)**, **in nghiêng (I)** và **màu chữ (Color 1)**.
5. Chọn **Transparent (Nền trong suốt)** để chữ không có nền trắng che mất tranh.
6. Bấm ra ngoài khung là xong.

⚠️ Chú ý: bấm ra ngoài rồi thì chữ **dính vào tranh**, không sửa được nữa — chỉ có thể **Ctrl + Z** rồi gõ lại. Vì vậy hãy chỉnh xong rồi mới bấm ra ngoài!

## Chọn một phần tranh — Select

- **Select → Rectangular selection**: kéo một khung chữ nhật bao quanh phần cần chọn.
- **Select → Free-form selection**: vẽ vòng quanh hình theo ý em.
- **Transparent selection**: khi di chuyển, phần nền trắng quanh hình sẽ **trong suốt**, không che mất tranh phía sau. Nên bật!

## Làm gì với phần đã chọn?

- 🖐️ **Di chuyển**: đưa chuột vào trong khung rồi kéo đi chỗ khác.
- 📋 **Sao chép**: **Ctrl + C** rồi **Ctrl + V** → hình mới hiện ở góc trên bên trái, kéo nó tới chỗ em muốn.
- 💡 Mẹo nhanh: giữ phím **Ctrl** rồi kéo phần đã chọn → kéo ra **một bản sao**.
- 🔄 **Rotate (Xoay)**: xoay 90°, 180° hoặc **Flip (Lật)** ngang / dọc như soi gương.
- ↔️ **Resize (Đổi kích thước)**: kéo các ô vuông nhỏ ở góc khung để phóng to, thu nhỏ; hoặc bấm **Resize** để nhập phần trăm.
- 🗑️ **Xoá**: bấm phím **Delete**.

## Cắt gọn tranh — Crop

Chọn phần tranh muốn giữ lại → bấm **Crop** → phần bên ngoài bị cắt bỏ.

## Nhớ nhé!

**Text** để viết chữ (nhớ bật **Transparent**). **Select** để chọn — rồi **chép, kéo, xoay, lật, phóng to**. Vẽ một lần, dùng được nhiều lần! 🌟$nd$,
$nd$[{"instructions":"BÀI 1 – Bảng tên của em\n\nNội dung cần gõ:\nDòng 1: Xin chào! Mình là … (gõ họ tên của em)\nDòng 2: Lớp … (gõ tên lớp của em)\n\nYêu cầu:\n1. Vẽ một khung hình chữ nhật to, tô ruột màu nhạt.\n2. Dùng công cụ Text gõ 2 dòng như trên vào trong khung, có dấu tiếng Việt.\n3. Dòng 1 cỡ chữ to hơn và in đậm. Dòng 2 một màu khác.\n4. Trang trí thêm vài ngôi sao hoặc trái tim quanh khung.\n5. Lưu ảnh với tên HoTen_Chu1.png và nộp lên hệ thống.\n\nGợi ý: Bật Transparent để chữ không có nền trắng.","rubric":"Tiêu chí chấm\nCó khung hình chữ nhật được tô màu: 1đ\nGõ đúng 2 dòng chữ, có dấu tiếng Việt, có tên và lớp của em: 3đ\nDòng 1 to hơn và in đậm; dòng 2 khác màu dòng 1: 2đ\nCó trang trí thêm hình quanh khung: 2đ\nĐặt đúng tên file dạng HoTen_Chu1.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 2 – Vườn hoa\n\nYêu cầu:\n1. Vẽ 1 bông hoa thật đẹp (có cánh, nhụy, cuống, lá).\n2. Dùng Select để chọn bông hoa, rồi sao chép thành ít nhất 5 bông hoa xếp thành hàng.\n3. Dùng Fill with color đổi màu cánh của mỗi bông cho khác nhau.\n4. Gõ chữ \"Vườn hoa của em\" ở phía trên.\n5. Lưu ảnh với tên HoTen_Chu2.png và nộp lên hệ thống.\n\nGợi ý: Chọn hoa → Ctrl + C → Ctrl + V → kéo bông mới ra chỗ khác. Nhớ bật Transparent selection.","rubric":"Tiêu chí chấm\nCó ít nhất 5 bông hoa giống hình dạng nhau (được sao chép): 4đ\nCác bông hoa có màu cánh khác nhau: 2đ\nCó dòng chữ \"Vườn hoa của em\": 2đ\nĐặt đúng tên file dạng HoTen_Chu2.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 3 – Đàn cá to nhỏ\n\nYêu cầu:\n1. Vẽ 1 con cá (thân hình bầu dục, đuôi tam giác, có mắt) và tô màu.\n2. Sao chép thành ít nhất 4 con cá.\n3. Dùng Resize: có ít nhất 1 con cá to và 1 con cá nhỏ hơn hẳn.\n4. Dùng Flip (Lật ngang) để có ít nhất 1 con cá bơi ngược chiều.\n5. Tô nền xanh nước biển.\n6. Lưu ảnh với tên HoTen_Chu3.png và nộp lên hệ thống.\n\nGợi ý: Chọn con cá → Rotate → Flip horizontal để lật ngang. Kéo ô vuông ở góc khung chọn để phóng to, thu nhỏ.","rubric":"Tiêu chí chấm\nCó ít nhất 4 con cá cùng hình dạng: 2đ\nCó con cá to và con cá nhỏ (đã đổi kích thước): 2đ\nCó ít nhất 1 con cá quay đầu ngược chiều (đã lật): 2đ\nNền được tô màu nước biển: 2đ\nĐặt đúng tên file dạng HoTen_Chu3.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 4 – Chong chóng xoay\n\nYêu cầu:\n1. Vẽ 1 cánh chong chóng (một hình tam giác có tô màu).\n2. Sao chép rồi xoay (Rotate 90°) để có 4 cánh xếp quanh 1 tâm, mỗi cánh một màu.\n3. Vẽ thêm cán cầm bên dưới và gõ chữ \"Chong chóng của em\".\n4. Lưu ảnh với tên HoTen_Chu4.png và nộp lên hệ thống.\n\nGợi ý: Mỗi lần xoay 90°, cánh chong chóng quay sang một hướng mới: trên → phải → dưới → trái.","rubric":"Tiêu chí chấm\nCó 4 cánh xếp quanh một tâm, hướng về 4 phía: 4đ\nMỗi cánh một màu khác nhau: 1đ\nCó cán cầm: 1đ\nCó dòng chữ \"Chong chóng của em\": 2đ\nĐặt đúng tên file dạng HoTen_Chu4.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 5 – Sửa tranh phong cảnh\n\nYêu cầu:\n1. Mở lại một bức tranh phong cảnh em đã vẽ ở Bài 3 (File → Open).\n2. Sao chép cái cây hoặc đám mây để có thêm ít nhất 2 bản sao.\n3. Di chuyển mặt trời sang vị trí khác.\n4. Gõ tên bức tranh ở góc trên, ví dụ \"Quê hương em\".\n5. Lưu thành tệp mới (File → Save as) với tên HoTen_Chu5.png và nộp lên hệ thống.\n\nGợi ý: Lưu bằng Save as với tên mới để không mất bức tranh cũ.","rubric":"Tiêu chí chấm\nTranh phong cảnh có cây hoặc mây xuất hiện nhiều lần giống nhau (được sao chép): 3đ\nMặt trời nằm ở vị trí hợp lí, không để lại vết trắng chỗ cũ: 2đ\nCó tên bức tranh gõ bằng công cụ Text: 3đ\nĐặt đúng tên file dạng HoTen_Chu5.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""}]$nd$),

(5, $nd$Bài 5: Chèn hình ảnh và thiết kế thiệp$nd$, $nd$Đặt kích thước tờ thiệp, chèn ảnh có sẵn, thêm lời chúc và trang trí — tự làm tấm thiệp tặng người thân!$nd$,
$nd$Sinh nhật bạn thân, ngày 20/11 hay Tết sắp đến — em muốn tặng một tấm thiệp do **chính tay mình làm**? Với Paint, em có thể ghép **ảnh có sẵn** + **hình tự vẽ** + **lời chúc** thành một tấm thiệp thật đẹp! 💌

## Bước 1: Chọn kích thước tờ thiệp

1. Bấm **Resize** (khi chưa chọn gì) hoặc **Image → Resize**.
2. Bỏ tick **Maintain aspect ratio** (Giữ tỉ lệ), chọn **Pixels**.
3. Nhập chiều ngang (**Horizontal**) và chiều dọc (**Vertical**), ví dụ **1000 × 700** cho thiệp nằm ngang.

Cũng có thể kéo ô vuông nhỏ ở **góc dưới bên phải** tờ giấy để kéo to, thu nhỏ tờ giấy.

## Bước 2: Chèn ảnh có sẵn — Paste from

1. Bấm **mũi tên dưới nút Paste** → chọn **Paste from** (Dán từ tệp).
2. Tìm đến ảnh trong máy (thầy cô để sẵn trong thư mục, hoặc ảnh em tải về) → bấm **Open**.
3. Ảnh hiện ở góc trên bên trái, **đang được chọn**: kéo ảnh tới chỗ em muốn, kéo ô vuông ở góc để **thu nhỏ**.

⚠️ Ảnh to hơn tờ giấy thì Paint sẽ **phóng tờ giấy to theo**. Khi đó em thu nhỏ ảnh rồi kéo tờ giấy về lại kích thước cũ.

## Bước 3: Viết lời chúc

Dùng **Text (A)**, chọn phông chữ đẹp, cỡ chữ to, màu nổi bật, bật **Transparent**. Lời chúc ngắn gọn, **đúng chính tả**, có dấu tiếng Việt. ✍️

## Bước 4: Trang trí

- Viền thiệp: vẽ **hình chữ nhật** sát mép, chọn nét dày hoặc kiểu bút sáp.
- Hoạ tiết: ngôi sao, trái tim, bóng bay — **sao chép** để có nhiều cái giống nhau.
- Nền: tô màu nhạt để chữ và ảnh nổi bật.

## Bố cục đẹp

- 🎯 Có **một điểm nổi bật** (ảnh chính hoặc lời chúc to nhất).
- 🧭 Các phần **không chồng lên nhau**, chừa khoảng trống ở mép.
- 🎨 Dùng **3–4 màu** hợp nhau, đừng dùng quá nhiều màu.

## Nhớ nhé!

**Resize** chọn cỡ thiệp → **Paste from** chèn ảnh → **Text** viết lời chúc → **trang trí** viền và hoạ tiết. Lưu **PNG** rồi gửi tặng người thân nhé! 🎁$nd$,
$nd$[{"instructions":"BÀI 1 – Ảnh con vật em yêu\n\nYêu cầu:\n1. Đổi kích thước tờ giấy thành 800 × 600 pixel.\n2. Dùng Paste from chèn 1 ảnh con vật (ảnh thầy cô để sẵn hoặc ảnh em tải về).\n3. Thu nhỏ ảnh cho vừa, đặt ảnh ở giữa tờ giấy.\n4. Gõ tên con vật ở bên dưới ảnh.\n5. Lưu ảnh với tên HoTen_Thiep1.png và nộp lên hệ thống.\n\nGợi ý: Bấm mũi tên dưới nút Paste → Paste from. Ảnh vừa chèn đang được chọn, kéo ô vuông ở góc để thu nhỏ.","rubric":"Tiêu chí chấm\nTờ giấy có kích thước khoảng 800 × 600 (nằm ngang, không quá to): 2đ\nCó chèn 1 ảnh con vật nằm gọn trong tờ giấy: 3đ\nCó tên con vật gõ bằng Text, đúng chính tả: 3đ\nĐặt đúng tên file dạng HoTen_Thiep1.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 2 – Thiệp sinh nhật\n\nNội dung cần gõ:\nChúc mừng sinh nhật!\nChúc bạn luôn vui vẻ và học giỏi.\n\nYêu cầu:\n1. Tờ thiệp nằm ngang khoảng 1000 × 700 pixel, tô nền màu nhạt.\n2. Chèn 1 ảnh bánh sinh nhật hoặc tự vẽ chiếc bánh có nến.\n3. Gõ 2 dòng chúc như trên; dòng \"Chúc mừng sinh nhật!\" to nhất.\n4. Trang trí thêm ít nhất 3 quả bóng bay (vẽ 1 quả rồi sao chép).\n5. Lưu ảnh với tên HoTen_Thiep2.png và nộp lên hệ thống.\n\nGợi ý: Bóng bay là hình Oval tô màu + 1 đường Curve làm dây.","rubric":"Tiêu chí chấm\nThiệp có nền màu và kích thước nằm ngang: 1đ\nCó hình bánh sinh nhật (ảnh chèn hoặc tự vẽ): 2đ\nGõ đúng 2 dòng chúc, có dấu, dòng đầu to nhất: 3đ\nCó ít nhất 3 quả bóng bay: 2đ\nĐặt đúng tên file dạng HoTen_Thiep2.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 3 – Thiệp tri ân thầy cô\n\nYêu cầu:\n1. Làm 1 tấm thiệp tặng thầy cô nhân ngày Nhà giáo Việt Nam 20/11.\n2. Thiệp có: dòng chữ \"Mừng ngày Nhà giáo Việt Nam 20/11\", một lời chúc do em tự viết (ít nhất 1 câu), tên của em ở cuối.\n3. Có ít nhất 1 hình ảnh (bó hoa, quyển sách…) — chèn ảnh hoặc tự vẽ.\n4. Có viền trang trí quanh thiệp.\n5. Lưu ảnh với tên HoTen_Thiep3.png và nộp lên hệ thống.\n\nGợi ý: Viền trang trí là hình chữ nhật sát mép giấy, chọn Size thật dày.","rubric":"Tiêu chí chấm\nCó dòng chữ \"Mừng ngày Nhà giáo Việt Nam 20/11\": 2đ\nCó lời chúc tự viết (ít nhất 1 câu, có dấu, đúng chính tả) và tên của em: 2đ\nCó ít nhất 1 hình ảnh hợp chủ đề: 2đ\nCó viền trang trí quanh thiệp: 1đ\nBố cục gọn: chữ dễ đọc, không bị hình che: 1đ\nĐặt đúng tên file dạng HoTen_Thiep3.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""},{"instructions":"BÀI 4 – Thiệp tự chọn\n\nYêu cầu:\n1. Em tự chọn dịp: Tết, 8/3, sinh nhật mẹ, Trung thu, Giáng sinh…\n2. Thiệp có: ít nhất 1 ảnh chèn bằng Paste from, ít nhất 1 hình tự vẽ bằng Shapes, lời chúc phù hợp dịp đó, tên người nhận và tên của em.\n3. Dùng 3–4 màu hợp nhau, bố cục gọn gàng.\n4. Lưu ảnh với tên HoTen_Thiep4.png và nộp lên hệ thống.\n\nGợi ý: Nghĩ trước: thiệp tặng ai, dịp gì, lời chúc gì — rồi mới bắt đầu vẽ.","rubric":"Tiêu chí chấm\nCó ít nhất 1 ảnh chèn và 1 hình tự vẽ: 2đ\nLời chúc phù hợp với dịp, có dấu, đúng chính tả: 2đ\nCó tên người nhận và tên của em: 2đ\nBố cục đẹp: có điểm nổi bật, không chồng chéo, màu hợp nhau: 2đ\nĐặt đúng tên file dạng HoTen_Thiep4.png (không dấu, có họ tên của em): 2đ","instruction_file_url":""}]$nd$),

(6, $nd$Bài 6: Dự án tranh theo chủ đề$nd$, $nd$Dùng tất cả những gì đã học — hình, màu, chữ, sao chép, chèn ảnh — để vẽ một bức tranh hoàn chỉnh và giới thiệu với cả lớp!$nd$,
$nd$Em đã là một **hoạ sĩ máy tính** rồi đấy! Hôm nay là buổi **dự án**: em tự chọn một chủ đề, lên kế hoạch và vẽ một bức tranh **hoàn chỉnh** để trưng bày cùng cả lớp. 🖼️

## Ôn lại "hộp đồ nghề" của em

| Việc cần làm | Công cụ |
|---|---|
| Vẽ nét tự do | ✏️ Pencil, 🖌️ Brushes |
| Vẽ hình đều đẹp | ⭐ Shapes (giữ **Shift**) |
| Tô màu kín | 🪣 Fill with color |
| Lấy màu có sẵn | 💧 Color picker |
| Viết chữ | 🔤 Text (bật **Transparent**) |
| Chép, di chuyển, xoay, lật, phóng to | ✂️ Select, Rotate, Resize |
| Chèn ảnh có sẵn | 📋 Paste → Paste from |
| Quay lại bước trước | ⌨️ Ctrl + Z |

## 4 bước làm dự án

1. 💭 **Chọn chủ đề** và **đặt tên** cho bức tranh.
2. 📝 **Phác ý tưởng**: tranh có những gì? Cái gì ở **xa**, cái gì ở **gần**? Cái gì **nổi bật nhất**?
3. 🎨 **Vẽ**: nền trước → cảnh xa → cảnh gần → chi tiết nhỏ → chữ. **Lưu thường xuyên** (Ctrl + S) để không mất bài.
4. 🎤 **Giới thiệu**: nói 3 câu về tranh — Tranh tên là gì? Tranh vẽ gì? Em thích nhất chỗ nào?

## Gợi ý chủ đề

- 🏫 Ngôi trường của em
- 🌳 Bảo vệ môi trường — trồng cây xanh
- 🚀 Thành phố tương lai
- 🎑 Đêm Trung thu
- 🏖️ Kì nghỉ hè đáng nhớ
- 🐾 Thế giới động vật

## Một bức tranh đẹp cần có

- ✅ **Đúng chủ đề** — nhìn vào là hiểu tranh nói về gì.
- ✅ **Đầy đủ**: có nền, có cảnh, có nhân vật hoặc đồ vật chính.
- ✅ **Gọn gàng**: tô kín, không lem, không để sót vết trắng.
- ✅ **Có tên tranh** viết bằng công cụ Text.
- ✅ **Sáng tạo**: có ý tưởng riêng của em! 💡

## Nhớ nhé!

Lên **kế hoạch** trước khi vẽ, **lưu thường xuyên**, và tự tin **giới thiệu** tác phẩm của mình. Mỗi bức tranh đều là duy nhất — vì đó là tranh của **em**! 🌟$nd$,
$nd$[{"instructions":"BÀI 1 – Kế hoạch bức tranh\n\nYêu cầu: Trước khi vẽ, em mở Notepad và gõ câu trả lời cho 4 câu hỏi sau (có dấu tiếng Việt):\n1. Chủ đề em chọn là gì? Tên bức tranh là gì?\n2. Tranh có những gì? (kể ít nhất 4 thứ)\n3. Cái gì sẽ nổi bật nhất trong tranh?\n4. Em sẽ dùng những công cụ nào của Paint? (kể ít nhất 3 công cụ)\n5. Lưu tệp với tên HoTen_KeHoach.txt và nộp lên hệ thống.\n\nGợi ý: Có thể chọn một chủ đề gợi ý: Ngôi trường của em, Bảo vệ môi trường, Thành phố tương lai, Đêm Trung thu, Kì nghỉ hè, Thế giới động vật.","rubric":"Tiêu chí chấm\nNêu rõ chủ đề và tên bức tranh: 2đ\nKể được ít nhất 4 thứ sẽ có trong tranh, hợp với chủ đề: 3đ\nNêu được điểm nổi bật của tranh: 2đ\nKể được ít nhất 3 công cụ Paint phù hợp: 2đ\nĐặt đúng tên file dạng HoTen_KeHoach.txt (không dấu, có họ tên của em): 1đ","instruction_file_url":""},{"instructions":"BÀI 2 – Bức tranh dự án\n\nYêu cầu:\n1. Vẽ bức tranh theo kế hoạch ở Bài 1, kích thước tờ giấy khoảng 1000 × 700 pixel.\n2. Tranh phải dùng ít nhất 4 trong các kĩ năng: vẽ hình bằng Shapes, tô màu bằng thùng sơn, viết chữ bằng Text, sao chép hình, xoay / lật / đổi kích thước, chèn ảnh bằng Paste from.\n3. Gõ tên bức tranh và tên của em lên tranh.\n4. Lưu ảnh với tên HoTen_DuAnPaint.png và nộp lên hệ thống.\n\nGợi ý: Lưu thường xuyên bằng Ctrl + S trong lúc vẽ để không bị mất bài. Cuối buổi, em chuẩn bị 3 câu để giới thiệu tranh với cả lớp: Tranh tên là gì? Tranh vẽ gì? Em thích nhất chỗ nào?","rubric":"Tiêu chí chấm\nTranh đúng chủ đề, nhìn vào hiểu được tranh nói về gì: 2đ\nTranh đầy đủ: có nền, cảnh và nhân vật / đồ vật chính: 2đ\nThể hiện ít nhất 4 kĩ năng Paint đã học (hình, tô màu, chữ, sao chép, xoay/lật/đổi cỡ, chèn ảnh): 2đ\nTô màu kín, gọn gàng, bố cục hợp lí: 1đ\nCó tên bức tranh và tên của em bằng công cụ Text: 2đ\nĐặt đúng tên file dạng HoTen_DuAnPaint.png (không dấu, có họ tên của em): 1đ","instruction_file_url":""}]$nd$)
  ) as x(thu_tu, tieu_de, mo_ta, ly_thuyet, thuc_hanh)
  where not exists (select 1 from public.lessons l where l.grade = v_khoa and l.title = x.tieu_de);

  get diagnostics v_them = row_count;
  raise notice 'Khoá "%", chủ đề "%": thêm % bài mới (bài đã có thì bỏ qua).', v_khoa, v_chu_de, v_them;
end $$;

-- Kiểm tra: 6 bài của chủ đề
select "order", title, is_published, jsonb_array_length(practice_instructions::jsonb) as so_bai_thuc_hanh
from public.lessons
where grade ilike 'KN-TI%' and topic ilike '%paint%'
order by "order";
