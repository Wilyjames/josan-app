-- =============================================================================
-- M9 (01.12.2026) · lexoffice-tankbeleg — LE JOB DU TIC (20261201005100 ⑤).
-- =============================================================================
-- public.kraftstoff_lexoffice_ticken() toutes les 5 minutes. SOUS AUS (read_from["kraftstoff:lexoffice_1201"] absente
--  ou ≠ "an", le défaut) le tic rend « aus » sans rien lire ni écrire : poser le job n'allume rien. Clé AN : rien en
--  file échue → « nichts », aucun appel ; sinon UN appel pg_net à la fonction de bord (adresse dans
--  public.kraftstoff_lexoffice_uhr.edge_url, secret au Vault « lexoffice_tankbeleg_schluessel » ; tous deux posés par la
--  coordination, jamais par une migration).
-- IDEMPOTENT : le job du même nom est d'abord retiré (s'il existe), puis posé ; un rejeu donne un seul job.
-- GARDE : sans l'extension pg_cron (PGlite, base locale), rien n'est posé, un avis le dit.
-- Aucune table, aucune fonction, aucun droit.
-- ROLLBACK : supabase/rollback/20261201005110_kraftstoff_lexoffice_cron_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'kraftstoff-lexoffice') then
      perform cron.unschedule('kraftstoff-lexoffice');
    end if;
    perform cron.schedule('kraftstoff-lexoffice', '*/5 * * * *',
      $job$ select public.kraftstoff_lexoffice_ticken() $job$);
  else
    raise notice 'pg_cron absent — job "kraftstoff-lexoffice" à planifier au staging/prod.';
  end if;
end $$;
