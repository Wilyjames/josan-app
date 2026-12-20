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

-- M40-P8 (05.12), décision D77 (b) (forme D43 / décision 120) : REFUSE (55000) tant que material_bestand_ticken(timestamptz)
--  ne porte pas le corps posé par 20261204200140 (md5(prosrc) = 941feaa8110d330275720c205f29c491). Un corps postérieur
--  (20261205100000 en prod, plus tard le lot 2 de M12) serait effacé par le drop ci-dessous : jouer d'abord LEURS inverses,
--  du plus récent au plus ancien (100500 → 100300, puis 100000). Fonction absente : rien à protéger, l'inverse passe.
do $g_d77$
begin
  if exists (select 1 from pg_catalog.pg_proc p
              where p.oid = to_regprocedure('public.material_bestand_ticken(timestamptz)')
                and md5(p.prosrc) <> '941feaa8110d330275720c205f29c491') then
    raise exception 'Inverse 20261204200140 refusé : material_bestand_ticken ne porte plus le corps de 20261204200140 — jouer d''abord les inverses des migrations plus récentes (20261205100000 ; plus tard 20261205100500 → 20261205100300)' using errcode = '55000';
  end if;
end
$g_d77$;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then   -- un if imbriqué : cron.job n'est lu qu'avec pg_cron
    if exists (select 1 from cron.job where jobname = 'material-bestand') then perform cron.unschedule('material-bestand'); end if;
  end if;
end $$;
drop function if exists public.material_bestand_ticken(timestamptz);
drop function if exists public._mat_bestand_soll(jsonb);
drop function if exists public._mat_js_zahl(jsonb);
