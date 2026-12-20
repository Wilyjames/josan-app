-- =============================================================================
-- INVERSE de 20261204200130_material_miete_ende_server.sql — M10 lot T5b, 04.12.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose. Éteindre d'abord la clé
-- (read_from - 'material:miete_ende_server_1204') : plus aucune cloche « Mietmaterial », plus aucun fait material:miete_ende.
-- À jouer APRÈS l'inverse de 20261204200150 si celle-ci est posée (le groupe D2 material lit cette règle).
-- Les cloches mat_miete_ende déjà posées restent ; aucun DELETE.
-- =============================================================================
-- M10-A1 intégration 4 (relecture A15, constat 1) : REFUSE (55000) tant qu'une clé du lot est AN (brief §1) — éteindre d'abord.
do $inv_garde$
begin
  if coalesce((select c.value ->> 'material:miete_ende_server_1204' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261204200130 refusé : material:miete_ende_server_1204 est an — éteindre la clé d''abord' using errcode = '55000';
  end if;
end
$inv_garde$;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then   -- un if imbriqué : cron.job n'est lu qu'avec pg_cron
    if exists (select 1 from cron.job where jobname = 'material-miete-ende') then perform cron.unschedule('material-miete-ende'); end if;
  end if;
end $$;
drop function if exists public.material_miete_ende_ticken(timestamptz, boolean);
drop function if exists public._mat_miete_soll(jsonb, timestamptz);
