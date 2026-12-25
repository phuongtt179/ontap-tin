-- CHẠY TRÊN NEON. Chạy lại được. Sau khi chạy: Refresh schema cache ở Neon → Data API.
-- Cảnh báo nộp trùng tệp ở trang Chấm bài: lưu "dấu tệp" của mỗi tệp học sinh đã nộp để so với bài của bạn.
-- Dấu do máy giáo viên tính khi mở trang Chấm bài (src/hooks/useBaiTrung.js). Khoá là file_url (không phải bài nộp):
-- em nộp lại thì tệp cũ bị xoá nhưng dấu cũ vẫn còn để so.
-- Học sinh không đọc, không ghi được bảng này.

create table if not exists public.bai_nop_dau_tep (
  file_url text primary key,
  submission_id uuid not null references public.lesson_submissions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  tai_len timestamptz not null,   -- lúc tệp được tải lên
  ma_tep text,                    -- mã tệp trong đường dẫn; em tải bài của bạn về thì tên tệp chính là mã này
  md5 text,                       -- giống hệt từng byte (Word, PowerPoint, ảnh…); null với .py / .txt vì bài ngắn trùng nhau là bình thường
  khoi int[],                     -- Scratch: mã băm id các khối lệnh. Id do Scratch sinh ngẫu nhiên → trùng id nghĩa là cùng một tệp gốc
  tao_luc timestamptz not null default now()
);
create index if not exists bai_nop_dau_tep_khoi_idx on public.bai_nop_dau_tep using gin (khoi);
create index if not exists bai_nop_dau_tep_md5_idx on public.bai_nop_dau_tep (md5);
create index if not exists bai_nop_dau_tep_ma_idx on public.bai_nop_dau_tep (ma_tep);
create index if not exists bai_nop_dau_tep_bai_idx on public.bai_nop_dau_tep (submission_id);

alter table public.bai_nop_dau_tep enable row level security;
drop policy if exists "bai_nop_dau_tep: giao vien doc" on public.bai_nop_dau_tep;
create policy "bai_nop_dau_tep: giao vien doc" on public.bai_nop_dau_tep for select to authenticated
  using ((select public.current_user_role()) in ('teacher', 'assistant'));
drop policy if exists "bai_nop_dau_tep: giao vien them" on public.bai_nop_dau_tep;
create policy "bai_nop_dau_tep: giao vien them" on public.bai_nop_dau_tep for insert to authenticated
  with check ((select public.current_user_role()) in ('teacher', 'assistant'));
grant select, insert on public.bai_nop_dau_tep to authenticated;

-- Bài nộp chưa có dấu tệp: bài đang xem trước, rồi bài khác cùng khoá trong 90 ngày (bù dần mỗi lần mở trang).
create or replace function public.bai_thieu_dau_tep(p_ids uuid[], p_grade text, p_so int)
returns table (id uuid, user_id uuid, lesson_id uuid, file_url text, submitted_at timestamptz)
language sql stable security invoker set search_path = public as $$
  select s.id, s.user_id, s.lesson_id, s.file_url, s.submitted_at
  from lesson_submissions s join lessons l on l.id = s.lesson_id
  where s.file_url is not null
    and (s.id = any (p_ids) or (l.grade = p_grade and s.submitted_at > now() - interval '90 days'))
    and not exists (select 1 from bai_nop_dau_tep d where d.file_url = s.file_url)
  order by (s.id = any (p_ids)) desc, s.submitted_at desc
  limit least(greatest(p_so, 1), 200)
$$;

-- Với mỗi bài: bài giống nhất của BẠN KHÁC, nộp trước. kieu: 'khoi' (Scratch chung từ 50% khối lệnh) · 'tep' (giống từng byte)
-- · 'ten' (tên tệp là mã tệp của bạn). Bỏ qua khi chính em đã có tệp giống vậy từ trước bạn (bạn chép em).
create or replace function public.tim_bai_trung(p_ids uuid[])
returns table (submission_id uuid, kieu text, ti_le int, ban_id uuid, ten_ban text, ten_bai text, luc timestamptz)
language sql stable security invoker set search_path = public as $$
  with x as (
    select s.id, s.user_id, d.file_url, d.tai_len, d.md5, d.khoi, cardinality(d.khoi) as so_khoi,
           substring(s.file_name from '([a-z0-9]{20})(?: ?\(\d+\))*(?:\.[A-Za-z0-9]+)+$') as ma_trong_ten
    from lesson_submissions s join bai_nop_dau_tep d on d.file_url = s.file_url
    where s.id = any (p_ids)
  ), ung as (
    select x.id, 1 as uu_tien, 'khoi' as kieu, round(100.0 * c.chung / x.so_khoi)::int as ti_le, o.user_id, o.lesson_id, o.tai_len
    from x join bai_nop_dau_tep o on o.khoi && x.khoi and o.user_id <> x.user_id and o.tai_len < x.tai_len
    cross join lateral (select count(*) as chung from unnest(x.khoi) k where k = any (o.khoi)) c
    where x.so_khoi > 0 and c.chung * 2 >= x.so_khoi
      and not exists (
        select 1 from bai_nop_dau_tep m
        where m.khoi && x.khoi and m.user_id = x.user_id and m.tai_len < o.tai_len
          and (select count(*) from unnest(x.khoi) k where k = any (m.khoi)) * 2 >= x.so_khoi)
    union all
    select x.id, 1, 'tep', 100, o.user_id, o.lesson_id, o.tai_len
    from x join bai_nop_dau_tep o on o.md5 = x.md5 and o.user_id <> x.user_id and o.tai_len < x.tai_len
    where not exists (select 1 from bai_nop_dau_tep m where m.md5 = x.md5 and m.user_id = x.user_id and m.tai_len < o.tai_len)
    union all
    select x.id, 2, 'ten', null, o.user_id, o.lesson_id, o.tai_len
    from x join bai_nop_dau_tep o on o.ma_tep = x.ma_trong_ten and o.user_id <> x.user_id
  )
  select distinct on (u.id) u.id, u.kieu, u.ti_le, u.user_id, p.full_name, l.title, u.tai_len
  from ung u join profiles p on p.id = u.user_id join lessons l on l.id = u.lesson_id
  order by u.id, u.uu_tien, u.ti_le desc nulls last, u.tai_len
$$;

revoke all on function public.bai_thieu_dau_tep(uuid[], text, int) from public, anonymous;
revoke all on function public.tim_bai_trung(uuid[]) from public, anonymous;
grant execute on function public.bai_thieu_dau_tep(uuid[], text, int) to authenticated;
grant execute on function public.tim_bai_trung(uuid[]) to authenticated;
