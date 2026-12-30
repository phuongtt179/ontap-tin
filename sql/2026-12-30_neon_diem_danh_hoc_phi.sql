-- CHẠY TRÊN NEON. CHƯA CHẠY — chỉ chạy khi thầy duyệt (xem docs/GOP_APP_DIEM_DANH.md). Chạy lại được.
-- Gộp app điểm danh, học phí (repo DIEM_DANH, Supabase QLHT) vào app nộp bài.
--   · Bảng mới, tên bắt đầu bằng dd_ ("điểm danh"), KHÔNG đụng bảng đang chạy. Giữ id gốc của app cũ để đối chiếu.
--   · Danh sách lớp để điểm danh / thu phí (dd_lop, dd_hs_lop) TÁCH khỏi ghi danh khoá học (student_enrollments):
--     một em có thể ngồi lớp A nhưng học chương trình khác, và có thể học 2 lớp.
--   · Quyền: mọi bảng dd_* CHỈ giáo viên đọc ghi được. Trợ giảng điểm danh qua các hàm dd_* bên dưới (chỉ lớp được giao,
--     không trả về tiền, số điện thoại, ghi chú học phí). Học sinh không đọc được gì.
-- Sau khi chạy: Neon → Data API → Refresh schema cache.

-- ───────── 1. Bảng ─────────
create table if not exists public.dd_lop (
  id uuid primary key default gen_random_uuid(),
  ten text not null check (btrim(ten) <> ''),
  mon text not null default '',
  lich text not null default '',                       -- chữ hiện cho người đọc, vd "7-cn: 19h-20h30"
  lich_thu int[] not null default '{}' check (lich_thu <@ array[1,2,3,4,5,6,7]),  -- 1 = thứ Hai … 7 = Chủ nhật
  hoc_phi numeric not null default 0 check (hoc_phi >= 0),
  trang_thai text not null default 'active' check (trang_thai in ('active', 'locked')),
  khoa_luc timestamptz,
  xoa_luc timestamptz,
  tao_luc timestamptz not null default now()
);

create table if not exists public.dd_hoc_sinh (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,   -- tài khoản nộp bài (có thể chưa có)
  ten text not null check (btrim(ten) <> ''),
  dien_thoai text,
  dt_phu_huynh text,
  ghi_chu text,
  trang_thai text not null default 'active' check (trang_thai in ('active', 'on_leave')),
  xoa_luc timestamptz,
  tao_luc timestamptz not null default now()
);
create index if not exists dd_hoc_sinh_user on public.dd_hoc_sinh (user_id);

create table if not exists public.dd_hs_lop (
  id uuid primary key default gen_random_uuid(),
  hoc_sinh_id uuid not null references public.dd_hoc_sinh(id),
  lop_id uuid not null references public.dd_lop(id),
  la_chinh boolean not null default false,
  thu_phi boolean not null default true,               -- lớp phụ không thu phí → buổi cộng về lớp chính
  vao_lop date not null default (now() at time zone 'Asia/Ho_Chi_Minh')::date,
  ngay_hoc int[] check (ngay_hoc <@ array[1,2,3,4,5,6,7]),   -- null = học mọi buổi của lớp; {6} = chỉ thứ Bảy
  unique (hoc_sinh_id, lop_id)
);
create unique index if not exists dd_hs_lop_mot_lop_chinh on public.dd_hs_lop (hoc_sinh_id) where la_chinh;
create index if not exists dd_hs_lop_lop on public.dd_hs_lop (lop_id);

create table if not exists public.dd_diem_danh (
  id uuid primary key default gen_random_uuid(),
  hoc_sinh_id uuid not null references public.dd_hoc_sinh(id),
  lop_id uuid not null references public.dd_lop(id),
  ngay date not null,
  trang_thai text not null check (trang_thai in ('present', 'absent')),
  ghi_chu text,
  nguoi_ghi uuid,
  sua_luc timestamptz not null default now(),
  unique (hoc_sinh_id, lop_id, ngay)
);
create index if not exists dd_diem_danh_lop_ngay on public.dd_diem_danh (lop_id, ngay);

-- Học bù để bảng riêng: buổi vắng gốc giữ nguyên là vắng, số liệu app cũ không lẫn với số liệu mới.
create table if not exists public.dd_hoc_bu (
  id uuid primary key default gen_random_uuid(),
  hoc_sinh_id uuid not null references public.dd_hoc_sinh(id),
  lop_goc_id uuid not null references public.dd_lop(id),   -- lớp của em: buổi bù tính cho lớp này
  lop_id uuid not null references public.dd_lop(id),       -- lớp em đến ngồi học bù
  ngay date not null,                                      -- ngày em đến học bù
  bu_cho_ngay date,                                        -- buổi vắng được bù (null = chưa rõ)
  ghi_chu text,
  nguoi_ghi uuid,
  tao_luc timestamptz not null default now(),
  check (lop_goc_id <> lop_id),
  unique (hoc_sinh_id, lop_id, ngay),
  unique (hoc_sinh_id, lop_goc_id, bu_cho_ngay)            -- mỗi buổi vắng chỉ bù 1 lần
);
create index if not exists dd_hoc_bu_lop_ngay on public.dd_hoc_bu (lop_id, ngay);
create index if not exists dd_hoc_bu_goc_ngay on public.dd_hoc_bu (lop_goc_id, ngay);

create table if not exists public.dd_hoc_phi (
  id uuid primary key default gen_random_uuid(),
  hoc_sinh_id uuid not null references public.dd_hoc_sinh(id),
  lop_id uuid not null references public.dd_lop(id),
  thang text not null check (thang ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  so_tien numeric not null check (so_tien >= 0),
  so_buoi int,
  trang_thai text not null check (trang_thai in ('paid', 'unpaid')),
  ngay_dong date,
  ghi_chu text,
  sua_luc timestamptz not null default now(),
  unique (hoc_sinh_id, lop_id, thang),
  check (trang_thai = 'unpaid' or ngay_dong is not null)
);
create index if not exists dd_hoc_phi_lop_thang on public.dd_hoc_phi (lop_id, thang);
create index if not exists dd_hoc_phi_ngay on public.dd_hoc_phi (ngay_dong);

create table if not exists public.dd_tro_giang (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.profiles(id) on delete set null,   -- có tài khoản thì mới tự điểm danh được
  ten text not null check (btrim(ten) <> ''),
  dien_thoai text,
  ghi_chu text,
  tao_luc timestamptz not null default now()
);

create table if not exists public.dd_tg_lop (
  id uuid primary key default gen_random_uuid(),
  tro_giang_id uuid not null references public.dd_tro_giang(id),
  lop_id uuid not null references public.dd_lop(id),
  don_gia numeric not null default 100000 check (don_gia >= 0),
  unique (tro_giang_id, lop_id)
);

create table if not exists public.dd_tg_buoi (
  id uuid primary key default gen_random_uuid(),
  tro_giang_id uuid not null references public.dd_tro_giang(id),
  lop_id uuid not null references public.dd_lop(id),
  ngay date not null,
  so_buoi int not null default 1,
  trang_thai text not null default 'present' check (trang_thai in ('present', 'absent')),
  ghi_chu text,
  unique (tro_giang_id, lop_id, ngay)
);
create index if not exists dd_tg_buoi_ngay on public.dd_tg_buoi (ngay);

create table if not exists public.dd_tg_luong (
  id uuid primary key default gen_random_uuid(),
  tro_giang_id uuid not null references public.dd_tro_giang(id),
  thang text not null check (thang ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  so_tien numeric not null check (so_tien >= 0),
  ghi_chu text,
  tra_luc timestamptz not null default now(),
  unique (tro_giang_id, thang)
);

-- ───────── 2. Quyền trên bảng: chỉ giáo viên ─────────
do $$
declare b text;
begin
  foreach b in array array['dd_lop','dd_hoc_sinh','dd_hs_lop','dd_diem_danh','dd_hoc_bu','dd_hoc_phi','dd_tro_giang','dd_tg_lop','dd_tg_buoi','dd_tg_luong'] loop
    execute format('alter table public.%I enable row level security', b);
    execute format('revoke all on public.%I from public, anonymous, authenticated', b);
    execute format('grant select, insert, update, delete on public.%I to authenticated', b);
    execute format('drop policy if exists "chi giao vien" on public.%I', b);
    execute format('create policy "chi giao vien" on public.%I for all to authenticated
                    using ((select public.is_teacher())) with check ((select public.is_teacher()))', b);
  end loop;
end $$;

-- Trước đây trợ giảng sửa được cột vai trò của hồ sơ, kể cả của chính mình → tự lên giáo viên là đọc được học phí.
-- Từ nay chỉ giáo viên đổi được vai trò. Phần chặn học sinh giữ nguyên như sql/2026-10-13_secure_profiles.sql.
create or replace function public.protect_profile_columns() returns trigger
language plpgsql set search_path = public as $$   -- SECURITY INVOKER: current_user là người gọi thật
declare vai text;
begin
  if current_user in ('authenticated', 'anon') then
    vai := coalesce(public.current_user_role(), '');
    if vai <> 'teacher' and (new.role is distinct from old.role or new.id is distinct from old.id) then
      raise exception 'forbidden_profile_update' using errcode = '42501';
    end if;
    if vai not in ('teacher', 'assistant') and (
          new.is_approved is distinct from old.is_approved
       or new.is_active is distinct from old.is_active
       or new.username is distinct from old.username
       or new.notes_warning is distinct from old.notes_warning
       or new.sticker_count is distinct from old.sticker_count
       or new.sticker_total is distinct from old.sticker_total
       or new.streak_days is distinct from old.streak_days
       or new.streak_max is distinct from old.streak_max
       or new.last_active_date is distinct from old.last_active_date) then
      raise exception 'forbidden_profile_update' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;

-- ───────── 3. Hàm điểm danh (giáo viên: mọi lớp · trợ giảng: lớp được giao) ─────────

-- người gọi có được điểm danh lớp này không
create or replace function public.dd_duoc_day(p_lop uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_teacher() or exists (
    select 1 from dd_tg_lop tl join dd_tro_giang t on t.id = tl.tro_giang_id join profiles p on p.id = t.user_id
     where tl.lop_id = p_lop and t.user_id = auth.uid() and p.role = 'assistant' and p.is_active is not false)
$$;

create or replace function public.dd_bat_buoc_duoc_day(p_lop uuid) returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.dd_duoc_day(p_lop), false) then raise exception 'khong_co_quyen_lop' using errcode = '42501'; end if;
end $$;

-- các lớp đang mở mà người gọi điểm danh được + ngày đó đã điểm danh chưa
create or replace function public.dd_lop_cua_toi(p_ngay date)
returns table (id uuid, ten text, mon text, lich text, lich_thu int[], da_diem_danh boolean, co_mat int)
language sql stable security definer set search_path = public as $$
  select l.id, l.ten, l.mon, l.lich, l.lich_thu,
         exists (select 1 from dd_diem_danh d where d.lop_id = l.id and d.ngay = p_ngay),
         (select count(*)::int from dd_diem_danh d where d.lop_id = l.id and d.ngay = p_ngay and d.trang_thai = 'present')
    from dd_lop l
   where l.trang_thai = 'active' and l.xoa_luc is null and public.dd_duoc_day(l.id)
   order by l.ten
$$;

-- danh sách em của lớp trong 1 ngày. trang_thai null = chưa ghi; hoc_hom_nay = false → hôm đó em không có lịch
create or replace function public.dd_bang_diem_danh(p_lop uuid, p_ngay date)
returns table (hoc_sinh_id uuid, ten text, hoc_hom_nay boolean, trang_thai text, ghi_chu text, da_bu_ngay date)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.dd_bat_buoc_duoc_day(p_lop);
  return query
    select s.id, s.ten, (sl.ngay_hoc is null or extract(isodow from p_ngay)::int = any (sl.ngay_hoc)), d.trang_thai, d.ghi_chu, b.ngay
      from dd_hs_lop sl
      join dd_hoc_sinh s on s.id = sl.hoc_sinh_id
      left join dd_diem_danh d on d.hoc_sinh_id = s.id and d.lop_id = p_lop and d.ngay = p_ngay
      left join dd_hoc_bu b on b.hoc_sinh_id = s.id and b.lop_goc_id = p_lop and b.bu_cho_ngay = p_ngay
     where sl.lop_id = p_lop and s.xoa_luc is null and s.trang_thai = 'active' and sl.vao_lop <= p_ngay;
end $$;

-- lưu điểm danh 1 buổi. p_dong = [{"id": <hoc_sinh_id>, "tt": "present" | "absent" | null, "ghi_chu": "…"}]; tt null = bỏ dòng đã ghi
create or replace function public.dd_luu_diem_danh(p_lop uuid, p_ngay date, p_dong jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform public.dd_bat_buoc_duoc_day(p_lop);
  if p_ngay > (now() at time zone 'Asia/Ho_Chi_Minh')::date then raise exception 'ngay_chua_toi'; end if;
  if not exists (select 1 from dd_lop where id = p_lop and trang_thai = 'active' and xoa_luc is null) then raise exception 'lop_da_khoa'; end if;
  if exists (select 1 from jsonb_to_recordset(p_dong) x(id uuid)
              where not exists (select 1 from dd_hs_lop sl where sl.hoc_sinh_id = x.id and sl.lop_id = p_lop)) then
    raise exception 'em_khong_thuoc_lop';
  end if;
  delete from dd_diem_danh d using jsonb_to_recordset(p_dong) x(id uuid, tt text)
   where d.lop_id = p_lop and d.ngay = p_ngay and d.hoc_sinh_id = x.id and x.tt is null;
  insert into dd_diem_danh (hoc_sinh_id, lop_id, ngay, trang_thai, ghi_chu, nguoi_ghi)
    select x.id, p_lop, p_ngay, x.tt, nullif(btrim(x.ghi_chu), ''), auth.uid()
      from jsonb_to_recordset(p_dong) x(id uuid, tt text, ghi_chu text) where x.tt is not null
  on conflict (hoc_sinh_id, lop_id, ngay) do update
     set trang_thai = excluded.trang_thai, ghi_chu = excluded.ghi_chu, nguoi_ghi = excluded.nguoi_ghi, sua_luc = now();
  get diagnostics n = row_count;
  return n;
end $$;

-- xoá điểm danh cả buổi (chọn nhầm lớp / ngày). Lượt học bù của buổi không bị xoá theo.
create or replace function public.dd_xoa_diem_danh(p_lop uuid, p_ngay date) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform public.dd_bat_buoc_duoc_day(p_lop);
  delete from dd_diem_danh where lop_id = p_lop and ngay = p_ngay;
  get diagnostics n = row_count;
  return n;
end $$;

-- ───────── 4. Học bù ─────────

-- các em đến học bù ở 1 buổi của lớp
create or replace function public.dd_hoc_bu_cua_buoi(p_lop uuid, p_ngay date)
returns table (id uuid, ten text, lop_goc text, bu_cho_ngay date, ghi_chu text)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.dd_bat_buoc_duoc_day(p_lop);
  return query select b.id, s.ten, g.ten, b.bu_cho_ngay, b.ghi_chu
    from dd_hoc_bu b join dd_hoc_sinh s on s.id = b.hoc_sinh_id join dd_lop g on g.id = b.lop_goc_id
   where b.lop_id = p_lop and b.ngay = p_ngay order by b.tao_luc;
end $$;

-- các em có thể đến bù ở lớp này: đang học lớp khác, không có tên trong lớp này. Mỗi em 1 dòng cho mỗi lớp của em.
create or replace function public.dd_hs_co_the_bu(p_lop uuid)
returns table (hoc_sinh_id uuid, ten text, lop_goc_id uuid, lop_goc text)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.dd_bat_buoc_duoc_day(p_lop);
  return query select s.id, s.ten, l.id, l.ten
    from dd_hoc_sinh s join dd_hs_lop sl on sl.hoc_sinh_id = s.id join dd_lop l on l.id = sl.lop_id
   where s.xoa_luc is null and s.trang_thai = 'active' and l.trang_thai = 'active' and l.xoa_luc is null
     and not exists (select 1 from dd_hs_lop k where k.hoc_sinh_id = s.id and k.lop_id = p_lop)
   order by s.ten, l.ten;
end $$;

-- các buổi em đã vắng ở lớp gốc mà chưa bù (90 ngày gần nhất). p_lop = lớp đang điểm danh (để kiểm tra quyền)
create or replace function public.dd_buoi_vang(p_lop uuid, p_hoc_sinh uuid, p_lop_goc uuid)
returns table (ngay date)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.dd_bat_buoc_duoc_day(p_lop);
  return query select d.ngay from dd_diem_danh d
   where d.hoc_sinh_id = p_hoc_sinh and d.lop_id = p_lop_goc and d.trang_thai = 'absent'
     and d.ngay >= (now() at time zone 'Asia/Ho_Chi_Minh')::date - 90
     and not exists (select 1 from dd_hoc_bu b where b.hoc_sinh_id = d.hoc_sinh_id and b.lop_goc_id = d.lop_id and b.bu_cho_ngay = d.ngay)
   order by d.ngay desc;
end $$;

create or replace function public.dd_them_hoc_bu(p_lop uuid, p_ngay date, p_hoc_sinh uuid, p_lop_goc uuid, p_bu_cho date default null, p_ghi_chu text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare ma uuid;
begin
  perform public.dd_bat_buoc_duoc_day(p_lop);
  if p_ngay > (now() at time zone 'Asia/Ho_Chi_Minh')::date then raise exception 'ngay_chua_toi'; end if;
  if not exists (select 1 from dd_lop where id = p_lop and trang_thai = 'active' and xoa_luc is null) then raise exception 'lop_da_khoa'; end if;
  if not exists (select 1 from dd_hs_lop where hoc_sinh_id = p_hoc_sinh and lop_id = p_lop_goc) then raise exception 'em_khong_thuoc_lop'; end if;
  if exists (select 1 from dd_hs_lop where hoc_sinh_id = p_hoc_sinh and lop_id = p_lop) then raise exception 'em_da_co_trong_lop'; end if;
  if p_bu_cho is not null and not exists (
       select 1 from dd_diem_danh where hoc_sinh_id = p_hoc_sinh and lop_id = p_lop_goc and ngay = p_bu_cho and trang_thai = 'absent') then
    raise exception 'khong_co_buoi_vang';
  end if;
  insert into dd_hoc_bu (hoc_sinh_id, lop_goc_id, lop_id, ngay, bu_cho_ngay, ghi_chu, nguoi_ghi)
  values (p_hoc_sinh, p_lop_goc, p_lop, p_ngay, p_bu_cho, nullif(btrim(p_ghi_chu), ''), auth.uid())
  returning id into ma;
  return ma;
end $$;

create or replace function public.dd_bo_hoc_bu(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare l uuid := (select lop_id from dd_hoc_bu where id = p_id);
begin
  perform public.dd_bat_buoc_duoc_day(l);
  delete from dd_hoc_bu where id = p_id;
end $$;

-- bảng điểm danh cả tháng của lớp. loai: 'hoc' = buổi của lớp · 'bu' = em của lớp này đi học bù ở lop_khac.
-- Em chưa có buổi nào vẫn có 1 dòng ngay = null.
create or replace function public.dd_diem_danh_thang(p_lop uuid, p_thang text)
returns table (hoc_sinh_id uuid, ten text, ngay date, trang_thai text, loai text, lop_khac text, bu_cho_ngay date)
language plpgsql stable security definer set search_path = public as $$
declare tu date := (p_thang || '-01')::date; den date := (tu + interval '1 month')::date;
begin
  perform public.dd_bat_buoc_duoc_day(p_lop);
  return query
    select s.id, s.ten, d.ngay, d.trang_thai, 'hoc'::text, null::text, null::date
      from dd_hs_lop sl join dd_hoc_sinh s on s.id = sl.hoc_sinh_id
      left join dd_diem_danh d on d.hoc_sinh_id = s.id and d.lop_id = p_lop and d.ngay >= tu and d.ngay < den
     where sl.lop_id = p_lop and s.xoa_luc is null
    union all
    select s.id, s.ten, b.ngay, 'present'::text, 'bu'::text, l.ten, b.bu_cho_ngay
      from dd_hoc_bu b join dd_hoc_sinh s on s.id = b.hoc_sinh_id join dd_lop l on l.id = b.lop_id
     where b.lop_goc_id = p_lop and b.ngay >= tu and b.ngay < den;
end $$;

-- ───────── 5. Hàm chỉ giáo viên (nhiều bước, phải cùng thành công hoặc cùng huỷ) ─────────
create or replace function public.dd_bat_buoc_giao_vien() returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.is_teacher(), false) then raise exception 'chi_giao_vien' using errcode = '42501'; end if;
end $$;

-- Thêm / sửa 1 em cùng các lớp của em. p = {id?, ten, user_id, dien_thoai, dt_phu_huynh, ghi_chu,
--   lop: [{lop_id, la_chinh, thu_phi, ngay_hoc, vao_lop?}]}. Lớp giữ lại thì giữ ngày vào lớp cũ (khoản nợ tính từ ngày này).
-- p_chuyen_lich_su = true và lớp chính thay đổi → chuyển cả điểm danh, học phí của lớp chính cũ sang lớp chính mới (như app cũ).
create or replace function public.dd_luu_hoc_sinh(p jsonb, p_chuyen_lich_su boolean default false) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  ma uuid := (p->>'id')::uuid;
  chinh_cu uuid; chinh_moi uuid;
begin
  perform public.dd_bat_buoc_giao_vien();
  if ma is null then
    insert into dd_hoc_sinh (ten) values (btrim(p->>'ten')) returning id into ma;
  end if;
  update dd_hoc_sinh set ten = btrim(p->>'ten'), user_id = (p->>'user_id')::uuid, dien_thoai = nullif(btrim(p->>'dien_thoai'), ''),
         dt_phu_huynh = nullif(btrim(p->>'dt_phu_huynh'), ''), ghi_chu = nullif(btrim(p->>'ghi_chu'), '')
   where id = ma;
  if not found then raise exception 'khong_thay_em'; end if;

  select lop_id into chinh_cu from dd_hs_lop where hoc_sinh_id = ma and la_chinh;
  select x.lop_id into chinh_moi from jsonb_to_recordset(p->'lop') x(lop_id uuid, la_chinh boolean) where x.la_chinh limit 1;

  create temp table if not exists tam_vao_lop (lop_id uuid, vao_lop date) on commit drop;
  delete from tam_vao_lop;
  insert into tam_vao_lop select l.lop_id, l.vao_lop from dd_hs_lop l where l.hoc_sinh_id = ma;
  delete from dd_hs_lop where hoc_sinh_id = ma;
  insert into dd_hs_lop (hoc_sinh_id, lop_id, la_chinh, thu_phi, vao_lop, ngay_hoc)
    select ma, x.lop_id, coalesce(x.la_chinh, false), coalesce(x.la_chinh, false) or coalesce(x.thu_phi, false),
           coalesce(x.vao_lop, c.vao_lop, (now() at time zone 'Asia/Ho_Chi_Minh')::date),
           case when jsonb_typeof(x.ngay_hoc) = 'array' and jsonb_array_length(x.ngay_hoc) > 0
                then array(select v::int from jsonb_array_elements_text(x.ngay_hoc) v order by 1) end
      from jsonb_to_recordset(p->'lop') x(lop_id uuid, la_chinh boolean, thu_phi boolean, vao_lop date, ngay_hoc jsonb)
      left join tam_vao_lop c on c.lop_id = x.lop_id;

  if p_chuyen_lich_su and chinh_cu is not null and chinh_moi is not null and chinh_cu <> chinh_moi then
    update dd_diem_danh set lop_id = chinh_moi where hoc_sinh_id = ma and lop_id = chinh_cu;
    update dd_hoc_phi set lop_id = chinh_moi where hoc_sinh_id = ma and lop_id = chinh_cu;
    delete from dd_hoc_bu where hoc_sinh_id = ma and lop_goc_id = chinh_cu and lop_id = chinh_moi;  -- đã thành buổi của lớp mình
    update dd_hoc_bu set lop_goc_id = chinh_moi where hoc_sinh_id = ma and lop_goc_id = chinh_cu;
  end if;
  return ma;
end $$;

-- em nghỉ hẳn: ẩn khỏi mọi danh sách, giữ lịch sử điểm danh và học phí
create or replace function public.dd_xoa_hoc_sinh(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.dd_bat_buoc_giao_vien();
  update dd_hoc_sinh set xoa_luc = now() where id = p_id;
  delete from dd_hs_lop where hoc_sinh_id = p_id;
end $$;

-- xoá lớp: ẩn lớp, gỡ các em khỏi lớp, giữ lịch sử
create or replace function public.dd_xoa_lop(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.dd_bat_buoc_giao_vien();
  update dd_lop set xoa_luc = now() where id = p_id;
  delete from dd_hs_lop where lop_id = p_id;
end $$;

-- chuyển nhiều em sang lớp khác, giữ lịch sử ở lớp cũ. Giữ dấu thu phí (app cũ làm mất dấu này nên em không bị thu nữa).
create or replace function public.dd_chuyen_lop(p_tu uuid, p_den uuid, p_ids uuid[]) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform public.dd_bat_buoc_giao_vien();
  if p_tu = p_den or not exists (select 1 from dd_lop where id = p_den and trang_thai = 'active' and xoa_luc is null) then raise exception 'lop_dich_khong_hop_le'; end if;
  -- em đã có trong lớp đích: giữ dòng ở lớp đích, nhận thêm dấu lớp chính / thu phí từ dòng cũ
  create temp table if not exists tam_chuyen (hoc_sinh_id uuid, la_chinh boolean, thu_phi boolean) on commit drop;
  delete from tam_chuyen;
  with d as (delete from dd_hs_lop where lop_id = p_tu and hoc_sinh_id = any (p_ids) returning hoc_sinh_id, la_chinh, thu_phi)
  insert into tam_chuyen select * from d;
  insert into dd_hs_lop (hoc_sinh_id, lop_id, la_chinh, thu_phi) select hoc_sinh_id, p_den, la_chinh, thu_phi from tam_chuyen
  on conflict (hoc_sinh_id, lop_id) do update set la_chinh = dd_hs_lop.la_chinh or excluded.la_chinh, thu_phi = dd_hs_lop.thu_phi or excluded.thu_phi;
  get diagnostics n = row_count;
  return n;
end $$;

-- thêm / sửa trợ giảng + lớp được giao. p = {id?, ten, user_id, dien_thoai, ghi_chu, lop: [{lop_id, don_gia}]}
create or replace function public.dd_luu_tro_giang(p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare ma uuid := (p->>'id')::uuid;
begin
  perform public.dd_bat_buoc_giao_vien();
  if ma is null then insert into dd_tro_giang (ten) values (btrim(p->>'ten')) returning id into ma; end if;
  update dd_tro_giang set ten = btrim(p->>'ten'), user_id = (p->>'user_id')::uuid,
         dien_thoai = nullif(btrim(p->>'dien_thoai'), ''), ghi_chu = nullif(btrim(p->>'ghi_chu'), '') where id = ma;
  if not found then raise exception 'khong_thay_tro_giang'; end if;
  delete from dd_tg_lop where tro_giang_id = ma;
  insert into dd_tg_lop (tro_giang_id, lop_id, don_gia)
    select ma, x.lop_id, coalesce(x.don_gia, 100000) from jsonb_to_recordset(p->'lop') x(lop_id uuid, don_gia numeric);
  return ma;
end $$;

-- ───────── 6. Quyền gọi hàm ─────────
do $$
declare f record;
begin
  for f in select p.oid::regprocedure ten from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'dd\_%' loop
    execute format('revoke all on function %s from public, anonymous', f.ten);
    execute format('grant execute on function %s to authenticated', f.ten);
  end loop;
end $$;
