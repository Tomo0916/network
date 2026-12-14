-- =========================================================
-- クラスコードを全アプリ共通に（SQL Practice・Network Words・データサイエンスのキッチンカー）
--
-- 同じクラス（例：バイオ）は、どのアプリでも同じクラスコードで入れるようにします。
--   - 先生はクラスを作るとき・あとから、ほかのアプリのクラスと同じコードを選べる（自分で入力も可）
--   - コードを変えても、前のコード（old_codes）・前のQRやURLで入れる
--   - 別の先生のクラスと同じコードにはできない。同じアプリの中で2つのクラスが同じコードにもならない
--   - 新しく作るコードは、どのアプリでもまだ使われていないものにする
-- network.sql などのあとに、Supabase の「SQL Editor」で Run。何度実行しても安全です。
-- （SQL Practice 側の classes の分は sql-practice の supabase/schema.sql にもあります）
-- =========================================================

alter table public.net_classes add column if not exists old_codes text[] not null default '{}';
alter table public.net_classes drop constraint if exists net_classes_code_check;
alter table public.net_classes add constraint net_classes_code_check check (code ~ '^[A-Z0-9]{4,12}$');

-- ---------- every class code of every app (only the apps whose tables exist) ----------
create or replace function public.all_class_codes()
  returns table (app text, id uuid, teacher_id uuid, code text, name text, old boolean)
  language plpgsql stable security definer set search_path = public as
$$
declare q text := ''; t record;
begin
  for t in select * from (values ('sql', 'classes'), ('net', 'net_classes'), ('kc', 'kc_classes'), ('apt', 'apt_classes')) v(app, tbl) loop
    if to_regclass('public.' || t.tbl) is null then continue; end if;
    q := q || case when q = '' then '' else ' union all ' end
      || format('select %L::text, c.id, c.teacher_id, c.code, c.name, false from public.%I c', t.app, t.tbl);
    if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = t.tbl and column_name = 'old_codes') then
      q := q || format(' union all select %L::text, c.id, c.teacher_id, x, c.name, true from public.%I c, unnest(c.old_codes) x', t.app, t.tbl);
    end if;
  end loop;
  return query execute q;
end
$$;
revoke all on function public.all_class_codes() from public, anon, authenticated;

-- the teacher's codes (now in use), each with its classes in every app: [{ code, classes: [{ app, name }] }]
create or replace function public.my_class_codes() returns jsonb
  language sql stable security definer set search_path = public as
$$
  select coalesce(jsonb_agg(jsonb_build_object('code', x.code, 'classes', x.cls) order by x.code), '[]'::jsonb)
  from (select a.code, jsonb_agg(jsonb_build_object('app', a.app, 'name', a.name) order by a.app, a.name) cls
        from public.all_class_codes() a where a.teacher_id = auth.uid() and not a.old and public.is_teacher() group by a.code) x
$$;
revoke all on function public.my_class_codes() from public, anon;
grant execute on function public.my_class_codes() to authenticated;

-- may this teacher give class p_class of app p_app the code v? (no other teacher's code; no other class of the same app)
create or replace function public.class_code_ok(p_app text, p_class uuid, v text) returns boolean
  language sql stable security definer set search_path = public as
$$
  select v ~ '^[A-Z0-9]{4,12}$' and not exists (select 1 from public.all_class_codes() a
    where a.code = v and (a.teacher_id <> auth.uid() or (a.app = p_app and a.id is distinct from p_class)))
$$;
revoke all on function public.class_code_ok(text, uuid, text) from public, anon, authenticated;

-- a new code that no app uses yet
create or replace function public.new_class_code() returns text
  language plpgsql volatile security definer set search_path = public as
$$
declare alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; v text;
begin
  loop
    v := '';
    for i in 1..6 loop v := v || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1); end loop;
    exit when not exists (select 1 from public.all_class_codes() a where a.code = v);
  end loop;
  return v;
end
$$;
revoke all on function public.new_class_code() from public, anon, authenticated;

-- ---------- Network Words ----------
drop function if exists public.net_create_class(text);
create or replace function public.net_create_class(p_name text, p_code text default null)
  returns public.net_classes language plpgsql security definer set search_path = public as
$$
declare v text := upper(btrim(coalesce(p_code, ''))); c public.net_classes;
begin
  if not public.is_teacher() then raise exception 'not_teacher' using errcode = '42501'; end if;
  if v = '' then v := public.new_class_code();
  elsif v !~ '^[A-Z0-9]{4,12}$' then raise exception 'bad_code' using errcode = '22023';
  elsif not public.class_code_ok('net', null, v) then raise exception 'code_taken' using errcode = '23505'; end if;
  insert into public.net_classes (code, name, teacher_id) values (v, left(btrim(p_name), 80), auth.uid()) returning * into c;
  return c;
end
$$;
grant execute on function public.net_create_class(text, text) to authenticated;

create or replace function public.net_class_set_code(p_class uuid, p_code text)
  returns public.net_classes language plpgsql security definer set search_path = public as
$$
declare c public.net_classes; v text := upper(btrim(coalesce(p_code, '')));
begin
  if not public.net_is_teacher_of(p_class) then raise exception 'not_teacher' using errcode = '42501'; end if;
  if v !~ '^[A-Z0-9]{4,12}$' then raise exception 'bad_code' using errcode = '22023'; end if;
  select * into c from public.net_classes where id = p_class;
  if v = c.code then return c; end if;
  if not public.class_code_ok('net', p_class, v) then raise exception 'code_taken' using errcode = '23505'; end if;
  update public.net_classes set old_codes = array_append(array_remove(old_codes, v), code), code = v where id = p_class returning * into c;
  return c;
end
$$;
grant execute on function public.net_class_set_code(uuid, text) to authenticated;

-- a class by its code (or an old code)
create or replace function public.net_class_by_code(p_code text) returns public.net_classes
  language sql stable security definer set search_path = public as
$$
  select * from public.net_classes where code = upper(btrim(p_code)) or upper(btrim(p_code)) = any(old_codes)
  order by (code = upper(btrim(p_code))) desc, created_at desc limit 1
$$;
revoke all on function public.net_class_by_code(text) from public, anon, authenticated;

create or replace function public.net_join_class(p_code text, p_nickname text, p_pin text)
  returns public.net_classes language plpgsql security definer set search_path = public as
$$
declare c public.net_classes;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if coalesce(p_pin, '') !~ '^[0-9]{4}$' then raise exception 'bad_pin' using errcode = '22023'; end if;
  c := public.net_class_by_code(p_code);
  if c.id is null then raise exception 'class_not_found' using errcode = 'P0002'; end if;
  if not c.open and not public.net_is_member_of(c.id) then raise exception 'class_closed' using errcode = 'P0001'; end if;
  insert into public.net_members (class_id, user_id, nickname)
    values (c.id, auth.uid(), left(btrim(p_nickname), 30))
    on conflict (class_id, user_id) do update set nickname = excluded.nickname;
  perform public.net_save_pin(c.id, auth.uid(), p_pin);
  return c;
end
$$;

create or replace function public.net_resume_member(p_code text, p_nickname text, p_pin text)
  returns jsonb language plpgsql security definer set search_path = public, extensions as
$$
declare c public.net_classes; m record; found_name boolean := false; had_pin boolean := false; left_tries integer := 5;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  c := public.net_class_by_code(p_code);
  if c.id is null then return jsonb_build_object('ok', false, 'error', 'class_not_found'); end if;
  for m in select mb.user_id, mp.pin_hash, mp.fails, mp.locked_until from public.net_members mb
           left join public.net_member_pins mp on mp.class_id = mb.class_id and mp.user_id = mb.user_id
           where mb.class_id = c.id and mb.user_id <> auth.uid() and lower(btrim(mb.nickname)) = lower(btrim(p_nickname)) loop
    found_name := true;
    if m.pin_hash is null then continue; end if;
    had_pin := true;
    if m.locked_until is not null and m.locked_until > now() then
      return jsonb_build_object('ok', false, 'error', 'pin_locked', 'minutes', ceil(extract(epoch from m.locked_until - now()) / 60));
    end if;
    if coalesce(p_pin, '') ~ '^[0-9]{4}$' and crypt(p_pin, m.pin_hash) = m.pin_hash then
      delete from public.net_members where class_id = c.id and user_id = auth.uid();
      update public.net_attempts set user_id = auth.uid() where class_id = c.id and user_id = m.user_id;
      update public.net_members set user_id = auth.uid() where class_id = c.id and user_id = m.user_id;
      update public.net_member_pins set fails = 0, locked_until = null where class_id = c.id and user_id = auth.uid();
      return jsonb_build_object('ok', true, 'class', to_jsonb(c));
    end if;
    update public.net_member_pins set fails = fails + 1, locked_until = case when fails + 1 >= 5 then now() + interval '10 minutes' end
      where class_id = c.id and user_id = m.user_id returning greatest(0, 5 - fails) into left_tries;
    if left_tries = 0 then return jsonb_build_object('ok', false, 'error', 'pin_locked', 'minutes', 10); end if;
    return jsonb_build_object('ok', false, 'error', 'pin_wrong', 'left', left_tries);
  end loop;
  return jsonb_build_object('ok', false, 'error', case when not found_name then 'not_found' when not had_pin then 'no_pin' else 'pin_wrong' end);
end
$$;
