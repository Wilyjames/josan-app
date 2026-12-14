-- =============================================================================
-- INVERSE de 20261214160100_geld_autopilot_lot2.sql (AUTO-GELD, 14.12.2026) — n'efface aucune donnée.
-- Retire le job pg_cron « geld-lexoffice-auto-abgleich » et les fonctions neuves. La table geld_autopilot_vormerkung
-- RESTE avec ses lignes ; la contrainte élargie de geld_autopilot_verlauf.art reste (des lignes du Verlauf portent déjà
-- les gestes neufs : la resserrer exigerait un effacement). Les Vorschläge déjà pris restent pris (comme un clic d'hier) ;
-- les autres reviennent au clic. Aucun DELETE.
-- ORDRE : celui-ci AVANT l'inverse du lot 1 (20261214160000_geld_autopilot_lexoffice_inverse.sql).
-- =============================================================================
do $job$
begin
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from cron.job where jobname = 'geld-lexoffice-auto-abgleich') then
    perform cron.unschedule('geld-lexoffice-auto-abgleich');
  elsif to_regclass('cron.job') is not null and exists (select 1 from cron.job where jobname = 'geld-lexoffice-auto-abgleich') then
    raise notice 'cron.unschedule absent — job "geld-lexoffice-auto-abgleich" à retirer à la main au staging/prod.';
  end if;
end
$job$;
drop function if exists public.geld_lexoffice_auto_abgleichen(timestamptz);
drop function if exists public.geld_autopilot_erledigt(text, text);
drop function if exists public.geld_autopilot_zuordnung_glocke(timestamptz);
drop function if exists public.geld_autopilot_vormerken(text, text[]);
drop function if exists public.geld_autopilot_recht(text);
