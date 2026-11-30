-- =============================================================================
-- INVERSE de 20261130170100_abwesenheit_au_fehlt_cron.sql — M9, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- La migration n'a posé que le job pg_cron « au-fehlt-server » : l'inverse le retire, lui seul.
-- La fonction public.au_fehlt_server_ticken (20261130170000) reste ; les cloches au_fehlt déjà posées restent
-- (elles disent un fait : l'AU manque) ; le navigateur reprend seul la pose et la sortie (AbwesenheitWaechter.jsx).
-- Sans pg_cron, ou sans le job : rien. Rejouable.
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'au-fehlt-server') then
    perform cron.unschedule('au-fehlt-server');
  end if;
end $$;
