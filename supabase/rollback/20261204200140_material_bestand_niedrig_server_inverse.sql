-- =============================================================================
-- INVERSE de 20261204200140_material_bestand_niedrig_server.sql — M10 lot T4b, 04.12.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose. Éteindre d'abord la clé
-- (read_from - 'material:bestand_niedrig_server_1204') : MaterialWaechter reprend émission ET retrait tout de suite.
-- À jouer APRÈS l'inverse de 20261204200150 si celle-ci est posée (le groupe D2 material lit cette règle).
-- Les cloches déjà posées restent (même id que celles du navigateur, qui les reprend) ; aucun DELETE.
-- =============================================================================
-- M10-A1 intégration 4 (relecture A15, constat 1) : REFUSE (55000) tant qu'une clé du lot est AN (brief §1) — éteindre d'abord.
do $inv_garde$
begin
  if coalesce((select c.value ->> 'material:bestand_niedrig_server_1204' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261204200140 refusé : material:bestand_niedrig_server_1204 est an — éteindre la clé d''abord' using errcode = '55000';
  end if;
end
$inv_garde$;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then   -- un if imbriqué : cron.job n'est lu qu'avec pg_cron
    if exists (select 1 from cron.job where jobname = 'material-bestand') then perform cron.unschedule('material-bestand'); end if;
  end if;
end $$;
drop function if exists public.material_bestand_ticken(timestamptz);
drop function if exists public._mat_bestand_soll(jsonb);
drop function if exists public._mat_js_zahl(jsonb);
