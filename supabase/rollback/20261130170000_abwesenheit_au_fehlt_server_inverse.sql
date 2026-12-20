-- =============================================================================
-- INVERSE de 20261130170000_abwesenheit_au_fehlt_server.sql — M9, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- La migration n'a posé que deux fonctions NEUVES (aucune redéfinie, aucune table, aucun droit sur une table) :
-- l'inverse les retire, avec le job pg_cron s'il a été posé par la coordination.
-- Les cloches au_fehlt déjà posées restent (elles disent un fait : l'AU manque) ; le navigateur reprend seul
-- la pose et la sortie (AbwesenheitWaechter.jsx), comme avant la migration.
-- Rejouable.
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'au-fehlt-server') then
    perform cron.unschedule('au-fehlt-server');
  end if;
end $$;
drop function if exists public.au_fehlt_server_ticken(timestamptz, boolean);
drop function if exists public._au_fehlt_soll(jsonb, jsonb, timestamptz);
