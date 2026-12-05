-- =============================================================================
-- INVERSE de 20261204200100_fuhrpark_tuev_60_server.sql — M10 lot T4a, 04.12.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose. Éteindre d'abord la clé
-- (read_from - 'fuhrpark:tuev_60_server_1204') : le navigateur reprend le palier 60 tout de suite.
-- Les cloches déjà posées restent (ce sont celles du navigateur, même id ; il les retire lui-même quand
-- le palier passe) ; aucun DELETE.
-- =============================================================================
-- M10-A1 intégration 4 (relecture A15, constat 1) : REFUSE (55000) tant qu'une clé du lot est AN (brief §1) — éteindre d'abord.
do $inv_garde$
begin
  if coalesce((select c.value ->> 'fuhrpark:tuev_60_server_1204' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261204200100 refusé : fuhrpark:tuev_60_server_1204 est an — éteindre la clé d''abord' using errcode = '55000';
  end if;
end
$inv_garde$;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then   -- un if imbriqué : cron.job n'est lu qu'avec pg_cron
    if exists (select 1 from cron.job where jobname = 'fuhrpark-tuev-60') then perform cron.unschedule('fuhrpark-tuev-60'); end if;
  end if;
end $$;
drop function if exists public.fuhrpark_tuev60_ticken(timestamptz, boolean);
drop function if exists public._fz_tuev60_soll(jsonb, timestamptz);
