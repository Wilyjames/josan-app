-- =============================================================================
-- INVERSE de 20261218500000_v2_ereignisse_r10.sql — n'efface aucune donnée.
-- Retire le job pg_cron « v2-ereignisse-r10 », puis les deux fonctions nées ici. Les faits déjà écrits dans zwilling_fakten
-- restent tels quels (jamais de DELETE) : ils ne sont plus mis à jour.
-- =============================================================================
do $job$
begin
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from cron.job where jobname = 'v2-ereignisse-r10') then
    perform cron.unschedule('v2-ereignisse-r10');
  elsif to_regclass('cron.job') is not null and exists (select 1 from cron.job where jobname = 'v2-ereignisse-r10') then
    raise notice 'cron.unschedule absent — job "v2-ereignisse-r10" à retirer à la main au staging/prod.';
  end if;
end
$job$;
drop function if exists public.v2_ereignisse_r10_ticken(timestamptz);
drop function if exists public.v2_ereignisse_r10_an();
