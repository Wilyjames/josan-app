-- =============================================================================
-- INVERSE de 20261214160000_geld_autopilot_lexoffice.sql (AUTO-GELD, 14.12.2026) — n'efface aucune donnée.
-- ORDRE : jouer d'abord l'inverse du lot 2 (20261214160100_geld_autopilot_lot2_inverse.sql), puis celui-ci.
-- Retire le job pg_cron « geld-lexoffice-auto-freigabe », le déclencheur trg_97_geld_lexoffice_frist et les fonctions
-- neuves. Les tables geld_autopilot_verlauf, geld_lexoffice_einspruch, geld_lexoffice_hinweis et geld_lexoffice_frist RESTENT avec leurs lignes (trace) ; aucun DELETE. Les unités déjà libérées restent libérées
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
do $trg$
begin
  if to_regclass('public.kraftstoff_lexoffice_belege') is not null then
    drop trigger if exists trg_97_geld_lexoffice_frist on public.kraftstoff_lexoffice_belege;
  end if;
end
$trg$;
drop function if exists public.geld_lexoffice_frist_folgen();
drop function if exists public.geld_autopilot_heute();
drop function if exists public.geld_lexoffice_einspruch_setzen(text, text, boolean);
drop function if exists public.geld_lexoffice_auto_freigeben(timestamptz);
drop function if exists public.geld_autopilot_glocke(text, text, text, text, timestamptz);
drop function if exists public.geld_autopilot_empfaenger();
drop function if exists public.geld_lexoffice_freigabe_um(public.kraftstoff_lexoffice_belege, timestamptz);
drop function if exists public.geld_lexoffice_auto_reif(public.kraftstoff_lexoffice_belege);
drop function if exists public.geld_lexoffice_gewarnt_am(public.kraftstoff_lexoffice_belege);
drop function if exists public.geld_lexoffice_abdruck(public.kraftstoff_lexoffice_belege);
drop function if exists public.geld_lexoffice_frist_ab(public.kraftstoff_lexoffice_belege);
drop function if exists public.geld_lexoffice_frist_stunden();
drop function if exists public.geld_autopilot_darf(int);
drop function if exists public.geld_autopilot_an();
