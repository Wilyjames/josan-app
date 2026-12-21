-- =============================================================================
-- INVERSE de 20261130101000_l1_abgelehnt_ohne_ersatz.sql — M3 lot L1 vague 2, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- Retrait IMMÉDIAT sans rien jouer : laisser (ou remettre) la clé read_from absente —
--   update public.app_config set value = value - 'bestaetigung:abgelehnt_ohne_ersatz_1130' where key = 'read_from';
--   le tick rend alors « aus » (ni pose, ni retrait).
-- Retrait COMPLET : le job puis les deux fonctions. Aucune autre fonction n'est touchée.
-- Les cloches déjà posées restent (jamais de DELETE) ; pour les retirer de la cloche :
--   update public.notifications set zurueckgezogen_am = now()
--    where zurueckgezogen_am is null and typ in ('schicht_abgelehnt_ohne_ersatz', 'schicht_ohne_ersatz_eskalation');
-- Rejouable.
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'l1-abgelehnt-ohne-ersatz') then
    perform cron.unschedule('l1-abgelehnt-ohne-ersatz');
  end if;
end $$;
drop function if exists public.l1_abgelehnt_ohne_ersatz_ticken(timestamptz);
drop function if exists public.l1_abgelehnt_ohne_ersatz(timestamptz, jsonb);
