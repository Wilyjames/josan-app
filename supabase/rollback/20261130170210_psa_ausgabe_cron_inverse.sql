-- =============================================================================
-- INVERSE de 20261130170210_psa_ausgabe_cron.sql — M9, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- Retire le job pg_cron « psa-ausgabe-erinnern » s'il existe ; sans pg_cron, rien. Rien d'autre.
-- Rejouable.
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'psa-ausgabe-erinnern') then
    perform cron.unschedule('psa-ausgabe-erinnern');
  end if;
end $$;
