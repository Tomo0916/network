-- =========================================================
-- Network Words — アクセス履歴（クラス機能の追加）
--
-- network.sql → network-progress.sql → network-quick-extend.sql のあとに、
-- Supabase の「SQL Editor」で全部貼り付けて「Run」してください。何度実行しても安全です。
--
--   net_members.last_seen_at : 生徒が最後にアプリを開いた時刻
--   net_access               : 日ごとの記録（その日はじめて開いた時刻・最後の時刻・開いた回数）
-- 生徒のアプリは、開いたとき・画面に戻ったときに net_touch() を呼びます（数分に1回まで）。
-- 先生の画面では、しばらくアクセスのない生徒が一覧の下にまとまります。
-- =========================================================

alter table public.net_members add column if not exists last_seen_at timestamptz;

create table if not exists public.net_access (
  class_id uuid not null,
  user_id  uuid not null,
  day      date not null,                       -- 日本時間の日付
  first_at timestamptz not null default now(),
  last_at  timestamptz not null default now(),
  hits     integer not null default 1,          -- 開いた回数（30分以上あけて開くと1回）
  primary key (class_id, user_id, day),
  foreign key (class_id, user_id) references public.net_members (class_id, user_id) on delete cascade on update cascade
);
create index if not exists net_access_class_day on public.net_access (class_id, day);

alter table public.net_access enable row level security;
drop policy if exists net_access_select on public.net_access;
create policy net_access_select on public.net_access for select to authenticated
  using (user_id = auth.uid() or public.net_is_teacher_of(class_id));
revoke all on public.net_access from public, anon, authenticated;
grant select on public.net_access to authenticated;     -- 書き込みは net_touch() だけ

-- 生徒が「今アプリを開いている」と記録する
create or replace function public.net_touch(p_class uuid) returns void
  language plpgsql security definer set search_path = public as
$$
declare
  d date := (now() at time zone 'Asia/Tokyo')::date;
begin
  if auth.uid() is null or not public.net_is_member_of(p_class) then return; end if;
  update public.net_members set last_seen_at = now() where class_id = p_class and user_id = auth.uid();
  insert into public.net_access as a (class_id, user_id, day) values (p_class, auth.uid(), d)
  on conflict (class_id, user_id, day) do update
    set hits = a.hits + case when a.last_at < now() - interval '30 minutes' then 1 else 0 end,
        last_at = now();
end
$$;
revoke all on function public.net_touch(uuid) from public, anon;
grant execute on function public.net_touch(uuid) to authenticated;

-- これまでの解答から、最後に使った時刻と日ごとの記録をうめておく（はじめて実行したときだけ意味がある）
update public.net_members m set last_seen_at = x.t
  from (select class_id, user_id, max(created_at) t from public.net_attempts group by 1, 2) x
  where m.class_id = x.class_id and m.user_id = x.user_id and (m.last_seen_at is null or m.last_seen_at < x.t);
insert into public.net_access (class_id, user_id, day, first_at, last_at, hits)
  select a.class_id, a.user_id, (a.created_at at time zone 'Asia/Tokyo')::date, min(a.created_at), max(a.created_at), 1
  from public.net_attempts a join public.net_members m on m.class_id = a.class_id and m.user_id = a.user_id
  group by 1, 2, 3
on conflict (class_id, user_id, day) do nothing;
