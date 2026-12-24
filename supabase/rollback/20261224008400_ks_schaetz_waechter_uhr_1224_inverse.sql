-- =============================================================================
-- INVERSE de 20261224008400_ks_schaetz_waechter_uhr_1224.sql — K7, 24.12.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- REFUSE (55000) tant que read_from["kraftstoff:alarm_server"] = "an" : éteindre d'abord.
-- Retire le job pg_cron, les quatre fonctions et les deux tables de l'horloge (aucune donnée métier). Rejouable.
-- Sans ks_schaetz_server_laeuft(), l'écran reprend la cloche.
-- =============================================================================
do $$
begin
  if coalesce((select value ->> 'kraftstoff:alarm_server' from public.app_config where key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261224008400 refusé : kraftstoff:alarm_server est an' using errcode = '55000';
  end if;
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'ks-schaetz-waechter') then
    perform cron.unschedule('ks-schaetz-waechter');
  end if;
end $$;
drop function if exists public.ks_schaetz_waechter_ticken();
drop function if exists public.ks_schaetz_waechter_tor(text, text);
drop function if exists public.ks_schaetz_waechter_melden(boolean, text);
drop function if exists public.ks_schaetz_server_laeuft();
drop table if exists public.ks_schaetz_waechter_uhr;
drop table if exists public.ks_schaetz_waechter_verbraucht;
delete from public.tabellen_klassen where tabelle in ('ks_schaetz_waechter_uhr', 'ks_schaetz_waechter_verbraucht');
