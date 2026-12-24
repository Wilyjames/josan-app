-- =============================================================================
-- 20261224010000 · Z1 (24.12.2026, compte 4, audit du serveur V5) : L'OUVERTURE PREND LA COPIE DES SEMAINES PAR SA CLÉ.
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224006900. Aucune clé.
--
-- CONSTAT (production, 24.12., lecture n° 13) : la part « wochen » fait 0,6 s des 1,0 s de l'ouverture ; le plan rangé n'en prend que 0,09.
--   Le reste est la copie ancienne (app_state, plan:week:…) : « key = any (select …) » n'est pas une recherche par clé. La base lisait tout app_state et
--   demandait le droit de lire pour CHAQUE ligne avant de garder les semaines voulues.
-- CORRECTIF : la même liste, faite d'abord (array(select …)) : recherche par la clé, le droit n'est demandé que pour ces lignes.
-- MESURE (PostgreSQL 17) : 53 → 0,8 ms pour cette demande.
-- CE QUI NE CHANGE PAS : les lignes rendues, leur contenu, les droits (la RLS d'app_state juge chaque ligne rendue), la signature. Un seul passage change.
-- ROLLBACK : supabase/rollback/20261224010000_oeffnung_wochen_index_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/oeffnung-wochen-pglite.test.js
-- =============================================================================
do $z1$
declare
  v_oid oid := to_regprocedure('public.oeffnung_buendel_lesen(jsonb)');
  v_def text;
  v_1 text := $z1a$where s.key = any (select 'plan:week:' || x from unnest(k) x)) t)) into erg;$z1a$;
  n_1 text := $z1b$where s.key = any (array(select 'plan:week:' || x from unnest(k) x))) t)) into erg;   -- 20261224010000 : par la clé$z1b$;
begin
  if v_oid is null then raise warning 'Z1 20261224010000 : oeffnung_buendel_lesen fehlt'; return; end if;
  v_def := pg_catalog.pg_get_functiondef(v_oid);
  if position(n_1 in v_def) > 0 then return; end if;
  if length(v_def) - length(replace(v_def, v_1, '')) <> length(v_1) then
    raise warning 'Z1 20261224010000 : oeffnung_buendel_lesen n''est pas le corps attendu, laissée telle quelle'; return;
  end if;
  execute replace(v_def, v_1, n_1);
end
$z1$;
