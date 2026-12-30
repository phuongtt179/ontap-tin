-- Dựng tối thiểu những gì Neon có sẵn (auth.uid, vai trò, profiles) để thử tệp sql/ trên Postgres cục bộ.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
  if not exists (select 1 from pg_roles where rolname = 'anonymous') then create role anonymous; end if;
end $$;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('thu.uid', true), '')::uuid $$;
grant usage on schema auth, public to authenticated, anonymous;
create table public.profiles (
  id uuid primary key, full_name text, role text, created_at timestamptz default now(), username text, is_approved boolean default true,
  is_active boolean default true, notes_warning text, sticker_count int default 0, sticker_total int default 0, streak_days int default 0,
  last_active_date date, streak_max int default 0);
create function public.current_user_role() returns text language sql stable security definer set search_path = public as
  $$ select role from public.profiles where id = auth.uid() $$;
create function public.is_teacher() returns boolean language sql stable security definer set search_path = public as
  $$ select exists (select 1 from profiles where id = auth.uid() and role = 'teacher') $$;
create function public.protect_profile_columns() returns trigger language plpgsql as $$ begin return new; end $$;
create trigger profiles_protect_columns before update on public.profiles for each row execute function public.protect_profile_columns();
alter table public.profiles enable row level security;
create policy doc on public.profiles for select to authenticated using (true);
create policy sua on public.profiles for update to authenticated using (id = auth.uid() or public.current_user_role() in ('teacher', 'assistant'));
alter default privileges in schema public grant all on tables to authenticated, anonymous;
grant all on public.profiles to authenticated, anonymous;
