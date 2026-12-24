-- =============================================================================
-- 20261223624000 · SRV2-SCHNELL (23.12.2026, compte 4, ordre du Chef C.2) — LE JOURNAL ET LES PROFILS DU ZWILLING GARDENT LEUR PLAN.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE : le texte de chaque règle est repris MOT POUR MOT.
--
-- CONSTAT (PostgreSQL 17.6, monde inventé) : ① la règle de lecture de event_log juge CHAQUE ligne par verlauf_direkt_verdeckt, qui appelle neuf
--   petites fonctions « language sql » : 0,12 ms par ligne, 2 001 lignes = 238 ms (planspiel_lese_sicht_1223 les compte toutes).
--   ② zwilling_hp_traeger est appelée 15 à 45 fois par presque chaque appel du Zwilling (qui porte quel profil), 0,28 ms à chaque fois.
-- CORRECTIF : la méthode de 20261223621000 : 7 fonctions passent en plpgsql avec leur texte d'hier (le plan est gardé) ; 4 fonctions
--   pures (IMMUTABLE, sans droit propre, sans table) perdent leur « set search_path » pour être écrites en ligne par Postgres.
-- CE QUI NE CHANGE PAS : signature, type, STABLE, SECURITY DEFINER et search_path des fonctions à droit propre, droits, aucune donnée.
-- GARDE : un corps inattendu (md5) est laissé tel quel, avec un avertissement.
-- ROLLBACK : supabase/rollback/20261223624000_verlauf_hp_plan_behalten_1223_inverse.sql
-- BANC : src/__tests__/srv2-schnell-1223/verlauf-hp-plan-pglite.test.js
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
    ('public.verlauf_austritt_satz_maske_an()', '7e6b5c5b13e2ec051b3eaca31d993519'),
    ('public.verlauf_direkt_verdeckt(text,jsonb)', 'cfc163f5dd4675d2bdcb58e91bd2896d 241ed314415ff47f8ba7afe1772f5ab8'),   -- le second : avec le masque « Person » de 20261223520300
    ('public.verlauf_lohnsatz_maske_an()', '566108cb8832023b863526970a4dd544'),
    ('public.zwilling_hp_konten(text)', 'bdb43fc52721cd4f51eb82bf73a2436c'),
    ('public.zwilling_hp_konto_profile(uuid)', 'd9528964557b091a4715203475bdeda1'),
    ('public.zwilling_hp_traeger(text)', '8d65210297cc89c583eb57b69cef5186'),
    ('public.zwilling_konto_profile(uuid)', 'd9314bd164b07bfe3dc295be1570d8e4')) w(name, md5)
      left join pg_catalog.pg_proc p on p.oid = to_regprocedure(w.name)
      left join pg_catalog.pg_language l on l.oid = p.prolang
     order by w.name
  loop
    if position('SRV2 20261223624000' in coalesce(f.prosrc, '')) > 0 then continue; end if;   -- déjà posée
    if f.oid is null or f.lanname <> 'sql' or position(md5(replace(f.prosrc, E'\r', '')) in f.md5) = 0 then
      raise warning 'SRV2 20261223624000 : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.name, md5(f.prosrc);
      continue;
    end if;
    v_def := pg_catalog.pg_get_functiondef(f.oid);
    v_kopf := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute replace(v_kopf, E'\n LANGUAGE sql\n', E'\n LANGUAGE plpgsql\n') || E'\nAS ' || quote_literal(
      E'#variable_conflict use_column\nbegin ' || case when f.proretset then 'return query' else 'return (' end || ' /* SRV2 20261223624000 : le texte d''hier, mot pour mot */'
      || regexp_replace(f.prosrc, ';\s*$', '') || E'\n/* SRV2 ende */' || case when f.proretset then '' else ' )' end || E';\nend;');
    v_n := v_n + 1;
  end loop;
  for f in
    select w.name, w.md5, p.oid, p.prosrc, l.lanname, p.prosecdef, p.provolatile
      from (values
    ('public.verlauf_austritt_satz_zeile(text,jsonb)', '565fc6f59b9135317603bd82a83ab840'),
    ('public.verlauf_korrigierte_aktion(text,jsonb)', '4e431abba948e7cfc202e18f48a2ec6b'),
    ('public.verlauf_lohnsatz_zeile(text,jsonb)', '6d1e2e78a3da84376332949e16da5e59'),
    ('public.verlauf_stundensatz_aktion(text)', 'c80be9083deb41c1b4738aa62cfb0df4')) w(name, md5)
      left join pg_catalog.pg_proc p on p.oid = to_regprocedure(w.name)
      left join pg_catalog.pg_language l on l.oid = p.prolang
  loop
    if f.oid is null or f.lanname <> 'sql' or f.prosecdef or f.provolatile <> 'i' or md5(replace(f.prosrc, E'\r', '')) <> f.md5 then
      raise warning 'SRV2 20261223624000 : % n''est pas le corps attendu, laissée telle quelle', f.name;
      continue;
    end if;
    execute format('alter function %s reset search_path', f.oid::regprocedure);
  end loop;
  raise notice 'SRV2 20261223624000 : % fonctions gardent leur plan', v_n;
end
$srv2$;
