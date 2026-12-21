-- =============================================================================
-- M9 (30.11.2026) · C41 — LE JOB DE LA RELANCE « PSA erhalten — bitte unterschreiben » (20261130170200).
-- =============================================================================
-- Le tick public.psa_ausgabe_erinnern_ticken(now()) une fois par jour, à 06:23 UTC (07:23 Berlin l'hiver,
--  08:23 l'été) : le jour de Berlin est calculé par la fonction, une heure de plus ou de moins n'y change rien.
-- SOUS AUS (read_from["psa:ausgabe_signatur_1130"] absente ou ≠ "an", le défaut) la commande ne fait RIEN :
--  le tick rend {"lauf":"aus"} sans rien lire ni écrire. Poser le job n'allume donc rien ; l'allumage reste le geste
--  de la clé (fiche docs/schalter/psa-ausgabe-signatur-1130.md).
-- IDEMPOTENT : le job du même nom est d'abord retiré (s'il existe), puis posé ; un rejeu donne le même job, un seul.
-- GARDE : sans l'extension pg_cron (PGlite, base locale), rien n'est posé, un avis le dit.
-- Aucune table, aucune fonction, aucun droit.
-- ROLLBACK : supabase/rollback/20261130170210_psa_ausgabe_cron_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'psa-ausgabe-erinnern') then
      perform cron.unschedule('psa-ausgabe-erinnern');
    end if;
    perform cron.schedule('psa-ausgabe-erinnern', '23 6 * * *',
      $job$ select public.psa_ausgabe_erinnern_ticken(now()) $job$);
  else
    raise notice 'pg_cron absent — job "psa-ausgabe-erinnern" à planifier au staging/prod.';
  end if;
end $$;
