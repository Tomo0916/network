-- =========================================================
-- network-exam-quick.sql — send a written test (teacher #/test) to the class as a quick test
--   quick.items = [{t, r, q?}] (the test's questions, at most 60), quick.title = the test's title.
--   Everything else is the quick test as before (countdown, time limit, live table, quick_log).
-- Run after network-qstats.sql. Safe to run again.
-- =========================================================
create or replace function public.net_start_quick(p_class uuid, p_quick jsonb, p_min integer)
  returns public.net_classes
  language plpgsql security definer set search_path = public as
$$
declare c public.net_classes; t0 timestamptz := now() + interval '10 seconds'; q jsonb; its jsonb := p_quick->'items';
begin
  if not public.net_is_teacher_of(p_class) then raise exception 'not_teacher' using errcode = '42501'; end if;
  if its is not null and (jsonb_typeof(its) <> 'array' or jsonb_array_length(its) not between 1 and 60 or length(its::text) > 20000) then
    raise exception 'bad_items' using errcode = '22023';
  end if;
  q := jsonb_build_object('id', substr(md5(random()::text || clock_timestamp()::text), 1, 10),
    'range', left(coalesce(p_quick->>'range', 'all'), 30), 'mode', left(coalesce(p_quick->>'mode', 'mix'), 10),
    'n', case when its is not null then jsonb_array_length(its) else greatest(1, least(coalesce((p_quick->>'n')::int, 5), 40)) end,
    'at', t0, 'end', case when coalesce(p_min, 0) > 0 then t0 + make_interval(mins => least(p_min, 60)) end);
  if its is not null then q := q || jsonb_build_object('items', its, 'title', left(coalesce(p_quick->>'title', ''), 80)); end if;
  update public.net_classes set quick = q where id = p_class returning * into c;
  return c;
end
$$;
revoke all on function public.net_start_quick(uuid, jsonb, integer) from public, anon;
grant execute on function public.net_start_quick(uuid, jsonb, integer) to authenticated;
