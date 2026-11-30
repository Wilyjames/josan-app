-- =============================================================================
-- INVERSE de 20261130160100_fuhrpark_fuehrerschein_server_tick.sql — audit L6, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose. À jouer AVANT l'inverse de
-- 20261130160000 (la règle ① lit public._fz_fs_karte).
-- Les cloches déjà posées restent (ce sont celles du navigateur, même id) ; aucun DELETE.
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'fuhrpark-fristen') then
    perform cron.unschedule('fuhrpark-fristen');
  end if;
end $$;
drop function if exists public.fuhrpark_fristen_ticken(timestamptz, boolean);
drop function if exists public._fz_fs_soll(jsonb, jsonb, timestamptz);
