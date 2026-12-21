-- =========================================================
-- network-qstats.sql — how often each question is answered right (written test builder, teacher #/test)
--   net_attempts kind 'check' : the textbook's check questions on the lesson page / swipe lesson
--                                (qid = 'c:<lesson>.<n>', word = 'ls<lesson>', the first answer of each student)
--   net_qstats()              : for the teacher's own classes, per question: answers and right answers
--                                (students' own rows are not shown; only counts)
-- Run after network.sql … network-battle.sql. Safe to run again.
-- =========================================================
alter table public.net_attempts drop constraint if exists net_attempts_kind_check;
alter table public.net_attempts add constraint net_attempts_kind_check check (kind in ('task', 'quiz', 'review', 'quick', 'battle', 'check'));

create or replace function public.net_qstats()
returns table (qid text, n bigint, ok bigint)
language sql stable security definer set search_path = public as $$
  select a.qid, count(*) as n, count(*) filter (where a.ok) as ok
  from public.net_attempts a
  where public.net_is_teacher_of(a.class_id)
  group by a.qid
$$;
revoke all on function public.net_qstats() from public;
grant execute on function public.net_qstats() to authenticated;
