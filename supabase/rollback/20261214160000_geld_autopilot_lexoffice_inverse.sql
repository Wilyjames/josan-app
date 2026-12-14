-- =============================================================================
-- INVERSE de 20261214160000_geld_autopilot_lexoffice.sql (AUTO-GELD, 14.12.2026) — n'efface aucune donnée.
-- Retire le job pg_cron « geld-lexoffice-auto-freigabe » et les fonctions neuves. Les tables geld_autopilot_verlauf et
-- geld_lexoffice_einspruch RESTENT avec leurs lignes (trace) ; aucun DELETE. Les unités déjà libérées restent libérées
-- (exactement comme une Freigabe humaine d'hier) ; les autres reviennent au clic « An Lexoffice freigeben ».
-- =============================================================================
do $job$
begin
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from cron.job where jobname = 'geld-lexoffice-auto-freigabe') then
    perform cron.unschedule('geld-lexoffice-auto-freigabe');
  elsif to_regclass('cron.job') is not null and exists (select 1 from cron.job where jobname = 'geld-lexoffice-auto-freigabe') then
    raise notice 'cron.unschedule absent — job "geld-lexoffice-auto-freigabe" à retirer à la main au staging/prod.';
  end if;
end
$job$;
drop function if exists public.geld_autopilot_heute();
drop function if exists public.geld_lexoffice_einspruch_setzen(text, text, boolean);
drop function if exists public.geld_lexoffice_auto_freigeben(timestamptz);
drop function if exists public.geld_lexoffice_auto_reif(public.kraftstoff_lexoffice_belege);
drop function if exists public.geld_autopilot_einspruch_stunden();
drop function if exists public.geld_autopilot_an();
