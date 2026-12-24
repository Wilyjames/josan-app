-- =============================================================================
-- 20261223669000 · SRV2-SCHNELL (24.12.2026, compte 4) — L'AUTONOMIE NE COMPTE LES 28 JOURS QUE LÀ OÙ IL Y A QUELQUE CHOSE À COMPTER.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE, la réponse est la même à l'octet.
--
-- CONSTAT : zwilling_autonomie_lesen_1222 (clé perf:zwilling_autonomie_lesen_1222) appelle zwilling_autonomie_verlauf pour chacune des 1 535 opérations,
--   alors que presque aucune n'a de mesure dans les 28 derniers jours.
-- CORRECTIF : les opérations mesurées sont lues une fois ; pour les autres, la réponse « rien compté » de la même fonction est calculée une seule fois.
--   La règle elle-même reste dans zwilling_autonomie_verlauf, elle n'est pas recopiée.
-- GARDE : les deux ancres doivent se trouver une fois, sinon avertissement et rien ne change. Rejouable. Droits d'exécution inchangés.
-- INVERSE : supabase/rollback/20261223669000_autonomie_verlauf_nur_gemessene_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/autonomie-nur-gemessene.test.js
-- =============================================================================
do $do$
declare
  v_def text; v_n int; r record;
begin
  if to_regprocedure('public.zwilling_autonomie_lesen_1222()') is null then raise notice '669000 : zwilling_autonomie_lesen_1222 fehlt, nichts zu tun'; return; end if;
  v_def := replace(pg_get_functiondef('public.zwilling_autonomie_lesen_1222()'::regprocedure), E'\r', '');
  if position('gemessen.id' in v_def) > 0 then return; end if;
  for r in select * from (values
    ($q$'verlauf', public.zwilling_autonomie_verlauf(k.id)) order by$q$,
     $q$'verlauf', case when gemessen.id is null then leer.v else public.zwilling_autonomie_verlauf(k.id) end) order by$q$),
    ($q$on s.katalog_id = k.id), '[]'::jsonb)$q$,
     $q$on s.katalog_id = k.id
                  left join (select distinct m.katalog_id id from public.zwilling_autonomie_messung m where m.am >= now() - interval '28 days') gemessen on gemessen.id = k.id
                  cross join (select public.zwilling_autonomie_verlauf(null) v offset 0) leer), '[]'::jsonb)$q$)) w(alt, neu) loop
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise warning '669000 : Anker % mal gefunden (erwartet : 1), zwilling_autonomie_lesen_1222 bleibt, wie es ist', v_n; return; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$do$;
