-- =========================================================
-- Network Words — クイズバトル（チーム戦・個人戦・ボス戦）
--
-- network.sql → network-progress.sql → network-quick-extend.sql → network-access.sql のあとに、
-- Supabase の「SQL Editor」で全部貼り付けて「Run」してください。何度実行しても安全です。
--
--   net_classes.battle : 先生が始めたバトル（形式・範囲・時間・チーム分け・ボス・結果）
--   net_attempts       : バトルの答えは kind = 'battle'、seed = バトルの番号、pos = 何問目、
--                        ms = 問題が出てから答えるまでの時間（スピードボーナスと記録）
-- 途中経過（順位・ボスの体力）は Realtime の broadcast で先生の画面から生徒に送ります（保存はしません）。
-- =========================================================

alter table public.net_classes add column if not exists battle jsonb;
alter table public.net_classes drop constraint if exists net_classes_battle_check;
alter table public.net_classes add constraint net_classes_battle_check check (battle is null or jsonb_typeof(battle) = 'object');

alter table public.net_attempts drop constraint if exists net_attempts_kind_check;
alter table public.net_attempts add constraint net_attempts_kind_check check (kind in ('task', 'quiz', 'review', 'quick', 'battle'));
alter table public.net_attempts drop constraint if exists net_attempts_pos_check;
alter table public.net_attempts add constraint net_attempts_pos_check check (pos between 0 and 5000);
alter table public.net_attempts add column if not exists ms integer;
alter table public.net_attempts drop constraint if exists net_attempts_ms_check;
alter table public.net_attempts add constraint net_attempts_ms_check check (ms is null or ms between 0 and 3600000);
create index if not exists net_attempts_battle on public.net_attempts (class_id, seed) where kind = 'battle';

-- the last battles of the class (for even teams and the boss's strength from the students' records), 2026-12-14
alter table public.net_classes add column if not exists battle_log jsonb;
alter table public.net_classes drop constraint if exists net_classes_battle_log_check;
alter table public.net_classes add constraint net_classes_battle_log_check check (battle_log is null or jsonb_typeof(battle_log) = 'array');
