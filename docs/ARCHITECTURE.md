# Architecture — Chi tiết kỹ thuật

Đọc file này khi cần hiểu luồng xử lý cụ thể. Cập nhật lần cuối: 12/11/2026.

## Sơ đồ tổng thể (từ 07/11/2026)

```
Trình duyệt (React, Vercel)
  ├─ Đăng nhập ───────────► Supabase Auth (project waalvhrutfugmwhmbhqd) — chỉ tài khoản, không còn dữ liệu
  ├─ Đọc/ghi dữ liệu ─────► Neon Data API (PostgREST) — thẻ đăng nhập Supabase (JWT) được Neon chấp nhận,
  │                          RLS dùng auth.uid() như cũ. Công tắc: VITE_NEON_DATA_URL trong src/lib/supabase.js
  ├─ Tạo/sửa/xoá tài khoản ► Supabase Edge Functions (supabase/functions/*) — kiểm tra người gọi là giáo viên
  ├─ AI, chấm thi ────────► Vercel Functions (api/*.js) — kiểm tra người gọi bằng api/_auth.js
  └─ Ảnh, file ───────────► Cloudinary (upload preset; xoá file qua api/deleteFile.js, chỉ giáo viên)
```
Quay lại dùng Supabase cho dữ liệu: xem `docs/CHUYEN_NHA_NEON.md`.
Thay đổi cấu trúc cơ sở dữ liệu: xem `sql/README.md`.

## 3 tầng trong trang web (từ 12/11/2026 — không còn ngoại lệ)

```
Giao diện   src/pages/ · src/components/ · src/hooks/   — hiển thị + nhận thao tác; hook gom tải dữ liệu / thao tác của 1 trang
   │  gọi hàm có tên (layX / luuX / xoaX …)
Dữ liệu     src/data/      — CHỈ nơi này gọi supabase.from / supabase.rpc; chọn sẵn cột, có giới hạn dòng
   │  dùng quy tắc
Nghiệp vụ   src/domain/    — hàm thuần (không mạng, không giao diện), có test; vài tệp dùng chung với api/
```
`src/khongGoiThangDb.test.js` đỏ nếu trang / thành phần / hook nào gọi thẳng cơ sở dữ liệu. Đăng nhập (`supabase.auth`) ở
`context/AuthContext.jsx` không tính — đó là tầng xác thực.

| src/data/ | bảng / hàm máy chủ |
|---|---|
| `baiHoc.js` | lessons, lesson_visibility, lesson_slides |
| `baiLam.js` | exam_sessions, quiz_sessions, exam_nop_python, exam_bai_diem (lượt thi / luyện tập) |
| `baiNop.js` | lesson_submissions (+ hàm ra_soat_dem) |
| `dauTep.js` | bai_nop_dau_tep (+ hàm bai_thieu_dau_tep, tim_bai_trung) — báo nộp trùng tệp ở trang Chấm bài |
| `cauHoi.js` | questions |
| `chuDe.js` | topics, units, lesson_titles (+ sửa chủ đề kéo theo bài học / câu hỏi / đơn vị) |
| `deThi.js` | exams, exam_bai, exam_tests |
| `diemDanh.js` | attendance_sessions, attendance_records (kiểu cũ: học sinh tự bấm, chỉ còn ở StudentDashboard) |
| `diemDanhLop.js` | các hàm dd_* điểm danh + học bù (giáo viên, trợ giảng được giao lớp) |
| `lopThuPhi.js` | dd_lop, dd_hoc_sinh, dd_hs_lop (chỉ giáo viên) |
| `hocPhi.js` | dd_hoc_phi; đọc dd_diem_danh, dd_hoc_bu để đếm buổi (chỉ giáo viên) |
| `luongTroGiang.js` | dd_tro_giang, dd_tg_lop, dd_tg_buoi, dd_tg_luong (chỉ giáo viên) |
| `ghiChu.js` | student_notes |
| `ghiDanh.js` | student_enrollments |
| `hoSo.js` | profiles (+ record_activity, get_class_leaderboard) |
| `hoiDapMau.js` | lesson_faq |
| `hoiThayCo.js` | student_questions, student_question_drafts (+ ai_tools_summary, ai_review_queue, dem_bai_tong_quan, impact_stats) |
| `khoaHoc.js` | grades, classes, class_topic_unlock, class_lesson_unlock, reward_configs (đọc) — đổi tên khoá kéo theo 13 bảng có cột grade |
| `phanThuong.js` | reward_items, reward_requests, reward_configs (+ redeem_reward) |
| `taiKhoan.js` | Edge Function create-user / update-user / delete-user |
| `tienDo.js` | lesson_progress |
| `tinNhan.js` | messages (chat thầy–trò + nhật ký hỏi AI) |

Thử thật từng nhóm trên Neon (đăng nhập giáo viên + học sinh demo1, tự dọn dòng thử): `tests/that/*.test.js`, chạy `npm run test:quyen`.

## Tài khoản

- **Học sinh không tự đăng ký được nữa** (Supabase Auth: tắt đăng ký). Giáo viên tạo tài khoản ở trang Học sinh
  → Edge Function `create-user` → tạo tài khoản `username@school.local` + hồ sơ ở Neon (hàm trong
  `sql/2026-11-07_neon_tai_khoan.sql`). Vai trò luôn do máy chủ đặt, không nhận từ trình duyệt.
- Đăng nhập → `AuthContext.fetchProfile()` (dùng `.maybeSingle()`) → `is_active=false` thì khoá, `is_approved=false` thì chặn.
- Ghi danh lớp: `student_enrollments` (cần giáo viên duyệt; học sinh không tự duyệt được — có trigger chặn).

## Máy chủ (api/) — tệp bắt đầu bằng "_" là thư viện dùng chung, không thành đường dẫn

| Tệp | Ai gọi | Việc |
|---|---|---|
| `_auth.js` | — | xác minh người gọi (requireUser), danh sách vai trò STAFF |
| `_gemini.js` | — | gọi Gemini, xoay vòng nhiều khoá |
| `_gradeCore.js` | — | lõi AI chấm bài thực hành |
| `grade.js` | giáo viên | AI chấm bài thực hành |
| `grade-pending.js` | pg_cron | máy chủ tự chấm bài sót |
| `ra-soat.js` | học sinh | AI phân loại ĐẠT/CHƯA ĐẠT theo tiêu chí (tối đa 7 lần/ngày, đếm ở máy chủ) |
| `hoi-dap.js` | học sinh | AI phân loại câu hỏi vào câu hỏi đáp mẫu giáo viên đã duyệt |
| `thi-python.js` | học sinh | chấm phần thực hành Python của đề thi bằng test (Wandbox qua `src/utils/wandbox.js`, tài khoản DB riêng `cham_thi`); kỳ thi nhiều bài gửi kèm `bai_id` |
| `teacher-ai.js`, `teacher-assistant.js`, `generate-lesson.js`, `report-note.js` | giáo viên | AI soạn bài, slide, hỏi đáp, nhận xét |
| `tutor.js` | (tắt với học sinh) | AI trợ giảng — học sinh dưới lớp 8 không dùng AI tạo sinh trực tiếp |
| `deleteFile.js` | giáo viên | xoá file Cloudinary |

## Bảo mật ở cơ sở dữ liệu (Neon)
- RLS bật trên mọi bảng. Các trigger chặn học sinh tự sửa cột nhạy cảm: `protect_profile_columns` (vai trò, sticker),
  `protect_submission_grading` (điểm, nhận xét), `bao_ve_bai_thi` (điểm thực hành, số lần nộp), `bao_ve_tin_nhan`, `ghi_danh_cho_duyet`…
- Sticker / chuỗi ngày chỉ cộng qua hàm máy chủ (`award_sticker_once`, `record_activity`, `redeem_reward`).
- **Chưa xong (đợt vá 3):** điểm lý thuyết đề thi và quiz còn tính ở trình duyệt; học sinh còn đọc được đáp án câu hỏi qua API.

## Bài giảng web (src/components/slides/)
`slideModel.js` (mô tả dữ liệu slide) · `SlidePlayer.jsx` (trình chiếu) · trang soạn `SlideEditorPage.jsx` · trang dạy `TeachPage.jsx`.
Lưu ở bảng `lesson_slides`. Có thể nhập PPTX làm nguồn cho AI soạn, hoặc nhập PDF thành slide ảnh (loại `anh`).

## Đề thi thực hành
`exams.practical_type`: word · ppt · python · scratch. Python: test ở `exam_tests` (học sinh không đọc được), mỗi lần nộp ghi
`exam_nop_python`, tối đa 10 lần, lấy điểm cao nhất. Scratch: giáo viên chấm, AI chấm nháp (`exam_sessions.practical_ai`).
**Kỳ thi nhiều bài** (24/11/2026, `sql/2026-11-24_neon_ky_thi_nhieu_bai.sql`): giống thi Tin học trẻ — đề Python có các bài ở `exam_bai`
(đề markdown + trọng số), test theo `exam_tests.bai_id`, mỗi bài 10 lần riêng; `exam_bai_diem` (chỉ `cham_thi` ghi) giữ điểm cao nhất + số lần
từng bài; `practical_score` = `domain/chamPython.diemKyThi`. Giáo viên: nút **Các bài** (`BaiKyThiModal`); học sinh: `KyThiPython`.
Wandbox tự đổi trình biên dịch khi bản cũ bị xoá (`utils/wandbox.js` — 11/2026 cpython-3.12.7 bị xoá làm máy chấm lỗi).

## Luồng câu hỏi

### Tạo đơn lẻ (QuestionFormModal)
Form state → validate → INSERT questions. Tab key trong textarea = 4 spaces (Python IDE).

### Import hàng loạt (QuestionImportModal + questionParser.js)
```
Paste text → parseQuestions() → mảng objects → preview/edit → INSERT nhiều rows
```
Parser nhận dạng theo keyword:
- `Câu N:` → bắt đầu câu mới
- `A. B. C. D.` → multiple_choice
- `Từ:` → drag_word
- `Câu đúng:` → word_order (tự build chips từ câu)
- `[Tự luận]` prefix → essay
- `1. 2. 3.` (không có A/B/C/D) → ordering
- `text | text` hoặc `text = text` → matching
- `Đáp án:` → correct_answer
- `Gợi ý:` → hint (mọi loại câu)
- `Đáp án mẫu:` → correct_answer cho essay

### Cấu trúc options theo loại
| Loại | options | match_options | correct_answer |
|------|---------|---------------|----------------|
| multiple_choice | [{key,text,image_url}] | — | "B" (letter) |
| true_false | [] | — | "Đúng"/"Sai" |
| fill_blank | [] | — | "text" hoặc "a,b,c" (nhiều chỗ trống) |
| drag_word | [{key,text}] word bank | — | "từ1,từ2,từ3" |
| ordering | [{key,text}] thứ tự đúng | — | "A,B,C,D" |
| matching | [{key,text}] cột trái | [{key,text}] cột phải | "A-1,B-2,C-3" |
| word_order | [{key,text}] chips từ | — | "câu hoàn chỉnh" |
| essay | [{allow_file,max_score}] | — | null (hoặc đáp án mẫu) |

## Luồng bài học (LessonPage)

```
loadData():
  fetch lesson, questions, lesson_progress, task_submissions

Sections (chỉ hiện nếu lesson có):
  1. Video (YouTube embed) → đánh dấu video_watched khi xem xong
  2. Bài tập (LessonQuiz) → từng câu: xác nhận → đúng/sai → hint
     Pass = đúng ≥ 2/3 → cập nhật quiz_passed
  3. Thực hành (upload file / gõ text) → lesson_submissions

completed = videoOk AND quizOk AND practiceOk
```

## QuizSession — 2 chế độ

```
practiceMode = !examMode && showAnswer

Practice mode:
  - confirmedSet: Set<index> — câu đã xác nhận
  - Phải xác nhận trước khi nhảy câu tiếp
  - Panel nav: locked (xám) / confirmed-correct (xanh) / confirmed-wrong (đỏ)
  - Hiện hint nếu sai và q.hint tồn tại

Exam mode:
  - Không có xác nhận, làm tự do
  - Nộp 1 lần → lưu exam_sessions
  - show_answer, show_score control bởi exam config
```

## Lesson quiz vs QuizSession
| | LessonPage > LessonQuiz | QuizSession |
|---|---|---|
| Dùng ở đâu | Bài học | Luyện tập, Đề thi |
| Sai thì | Làm lại câu đó | Xem gợi ý, qua câu tiếp |
| Pass | ≥ 2/3 đúng | N/A (chỉ ghi điểm) |
| Lưu DB | lesson_progress | quiz_sessions / exam_sessions |

## Đề thi (ExamsPage)
- `is_active=true` → học sinh thấy
- `class_names[]` → null = tất cả lớp, có giá trị = chỉ lớp đó
- `max_attempts` → 0 = không giới hạn
- `show_answer`, `show_score` → ẩn/hiện sau khi nộp
- `has_practical` → có phần thực hành (upload file), chấm riêng

## Chấm bài (LessonSubmissionsPage)
```
fetch lesson → fetch students in lesson.grade
fetch lesson_submissions per student
→ teacher nhập score (0-10) + teacher_comment → UPDATE lesson_submissions
→ cập nhật reviewed_at
```

## Ghi chú lịch sử

### CHECK constraint cứng trên nhiều bảng (đã xử lý)
Schema gốc có `check (grade in ('3','4','5'))` trên:
`profiles.grade`, `questions.grade`, `lessons.grade`, `exams.grade`, `classes.grade`

Khi thêm khối mới (A, B, Kĩ Năng-A...) qua GradesPage → tạo questions/lessons cho khối đó sẽ lỗi 23514.
Cần chạy:
```sql
ALTER TABLE public.questions DROP CONSTRAINT IF EXISTS questions_grade_check;
ALTER TABLE public.lessons   DROP CONSTRAINT IF EXISTS lessons_grade_check;
ALTER TABLE public.exams     DROP CONSTRAINT IF EXISTS exams_grade_check;
ALTER TABLE public.classes   DROP CONSTRAINT IF EXISTS classes_grade_check;
ALTER TABLE public.profiles  DROP CONSTRAINT IF EXISTS profiles_grade_check;
```
ClassesPage đã có friendly error message nhắc việc này (error code 23514).

## Cloudinary
- Cloud name: `VITE_CLOUDINARY_CLOUD_NAME`
- Upload preset: `VITE_CLOUDINARY_UPLOAD_PRESET`
- Image → `/image/upload`, file khác (pdf, docx, sb3...) → `/raw/upload`
- File tối đa 20MB

## useGrades hook
Đọc từ bảng `grades` (source of truth). GradesPage quản lý thêm/sửa/xóa khối — khi sửa tên khối sẽ cascade update `classes`, `profiles`, `questions`, `exams`, `lessons`.
