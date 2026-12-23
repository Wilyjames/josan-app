-- =============================================================================
-- 20261223626000 · SRV2-SCHNELL (23.12.2026, compte 4, ordre du Chef C.2) — SIX PETITES FONCTIONS DU PILOTE GARDENT LEUR PLAN.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN NIVEAU, AUCUN DROIT NE CHANGE : le texte de chaque fonction est repris MOT POUR MOT.
--
-- CONSTAT (PostgreSQL 17.6, monde inventé) : netz_automatik_heute appelle 1 100 fois quatre fonctions « language sql » du pilote (niveau d'un bereich, projets) :
--   0,03 à 0,27 ms à chaque fois, surtout pour refaire le plan. Même chose pour la clé perf:netz_wort_memo_1221 (netz_eskalation_lesen, 252 fois)
--   et pour l'empreinte des absences.
-- CORRECTIF : la méthode de 20261223621000 : elles passent en plpgsql avec leur texte d'hier, le plan est gardé.
-- CE QUI NE CHANGE PAS : signature, type, volatilité, SECURITY DEFINER, search_path vide, droits, aucune donnée.
-- GARDE : un corps inattendu (md5) est laissé tel quel, avec un avertissement.
-- ROLLBACK : supabase/rollback/20261223626000_autopilot_plan_behalten_1223_inverse.sql
-- BANC : src/__tests__/srv2-schnell-1223/schutz-faecher-pglite.test.js
-- =============================================================================
do $srv2$
declare
  f record;
  v_def text;
  v_kopf text;
  v_n int := 0;
begin
  for f in
    select w.name, w.md5, p.oid, p.prosrc, l.lanname, p.proretset
      from (values
    ('public.abwesenheit_stempel_1222()', '206c01090bd1feaf4f0711013449dfbb'),
    ('public.autopilot_bereich(text)', '6b55611df90e8854e76db800f8af2018'),
    ('public.autopilot_stufe(text)', '113edc35fc46d3c949eef5d38152ac36'),
    ('public.perf_netz_wort_memo_1221_an()', '1fc31083b203326b5c765c984cd6d97d'),
    ('public.zwilling_autopilot_projekte(text)', 'a2d85ba71eed136c24651864effe607c'),
    ('public.zwilling_selbst_wert(text)', '8f6a01c26776ed368d9234e472a22d29')) w(name, md5)
      left join pg_catalog.pg_proc p on p.oid = to_regprocedure(w.name)
      left join pg_catalog.pg_language l on l.oid = p.prolang
     order by w.name
  loop
    if position('SRV2 20261223626000' in coalesce(f.prosrc, '')) > 0 then continue; end if;   -- déjà posée
    if f.oid is null or f.lanname <> 'sql' or md5(replace(f.prosrc, E'\r', '')) <> f.md5 then
      raise warning 'SRV2 20261223626000 : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.name, md5(f.prosrc);
      continue;
    end if;
    v_def := pg_catalog.pg_get_functiondef(f.oid);
    v_kopf := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute replace(v_kopf, E'\n LANGUAGE sql\n', E'\n LANGUAGE plpgsql\n') || E'\nAS ' || quote_literal(
      E'#variable_conflict use_column\nbegin ' || case when f.proretset then 'return query' else 'return (' end || ' /* SRV2 20261223626000 : le texte d''hier, mot pour mot */'
      || regexp_replace(f.prosrc, ';\s*$', '') || E'\n/* SRV2 ende */' || case when f.proretset then '' else ' )' end || E';\nend;');
    v_n := v_n + 1;
  end loop;
  raise notice 'SRV2 20261223626000 : % fonctions gardent leur plan', v_n;
end
$srv2$;
