-- =============================================================================
-- 20261216300000_signale_v2_inverse — SIGNALE 16.12 : retire tout ce que 20261216300000_signale_v2 a posé. GÉNÉRÉ (scripts/signale-1216/migration-schreiben.mjs).
-- Remet d'abord les tâches d'avant si elles avaient été fondues (signale_v2_cron_zurueck), puis retire le reste.
-- Les cloches déjà écrites restent (leur daten.signal_kanal est sans effet sans le déclencheur) ; les Sammelmeldungen
-- « signal_sammlung » déjà posées restent lisibles.
-- =============================================================================
do $$ begin
  if to_regprocedure('public.signale_v2_cron_zurueck()') is not null then perform public.signale_v2_cron_zurueck(); end if;
end $$;
do $$ begin
  if exists (select 1 from cron.job where jobname = 'signale-v2-digest') then perform cron.unschedule('signale-v2-digest'); end if;
end $$;
drop trigger if exists trg_01_signale_v2 on public.notifications;
drop function if exists public.signale_v2_vor_einfuegen();
drop function if exists public.signale_v2_digest_zustellen();
drop function if exists public.signale_v2_cron_anwenden();
drop function if exists public.signale_v2_cron_zurueck();
drop function if exists public.signale_v2_stufe(text, timestamptz, timestamptz);
drop table if exists public.signale_v2_cron_vorher;
drop table if exists public.signale_v2_cron_takt;
drop table if exists public.signale_v2_cron_fusion;
drop table if exists public.signale_v2_plan;
drop function if exists public.signale_v2_an();
