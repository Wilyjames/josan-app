-- =============================================================================
-- 20261223621000 · SRV2-SCHNELL (23.12.2026, compte 4, ordre du Chef C.2) — LA DÉCISION « CE COMPTE LIT-IL CETTE CLÉ ? » GARDE SON PLAN.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE : le texte de chaque règle est repris MOT POUR MOT.
--
-- CONSTAT : app_state_lesbar(clé) décide pour CHAQUE clé lue par kv_zeilen_lesen, kv_tabellen_lesen, par la RLS de app_state et par le
--   temps réel. Elle appelle une vingtaine de petites fonctions « language sql ». Postgres (jusqu'à la version 17) analyse et planifie
--   de nouveau une fonction SQL imbriquée à CHAQUE appel : c'est là que part le temps (0,4 à 0,7 ms par clé au banc, 60 clés = 25 ms).
-- CORRECTIF : ① 16 de ces fonctions passent en plpgsql, qui garde le plan pour toute la session. Leur corps devient
--     « begin return ( <le texte d'hier, au caractère> ); end ». Il est pris dans la base elle-même, et seulement si son md5 est celui
--     attendu ; sinon la fonction est laissée telle quelle, avec un avertissement.
--   ② 4 fonctions IMMUTABLE d'une ligne, sans droit propre (ni SECURITY DEFINER, ni table lue), perdent leur « set search_path » : Postgres
--     peut alors les écrire directement dans la requête qui les appelle. Leurs appelantes gardent toutes leur search_path fixe.
-- CE QUI NE CHANGE PAS : signature, type, STABLE, SECURITY DEFINER, search_path de ①, propriétaire, droits d'exécution, aucune donnée.
-- ROLLBACK : supabase/rollback/20261223621000_lesbar_plan_behalten_1223_inverse.sql (rend chaque corps au caractère, md5 vérifié).
-- BANC : src/__tests__/srv2-schnell-1223/lesbar-plan-behalten-pglite.test.js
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
    ('_dispo_dispomsgs_testkonto_zu', 'c151d5bbde5268e229a9ad75b15cf044'),
    ('app_state_datei_waise_an', '742998d90fdf6c6b656fa601ddc4e485'),
    ('app_state_drole', '7563d100e5592cc609c963efbed23f03'),
    ('app_state_eigen_spec_von', '306d5e80641039f36c82cf280a99c8b5'),
    ('app_state_lesbar', '7f51a67bcbc40ebdf5ae85341c5338ed'),
    ('app_state_lese_recht', 'd78df89cf488c852ddfe96ffc6dcf7b5'),
    ('app_state_lese_rest_recht', 'cbd715ab44b17a7e7029dab62cfe4e4d'),
    ('app_state_lese_urteil', '644d52d6a30dad5395cdca7d579ec114'),
    ('app_state_lohn_enger', 'a9de9d632ea0472403b532dd3c276353'),
    ('app_state_ma_lese_urteil', 'b6173f8a24f55bd88de12df5f51116b6'),
    ('c15_tuer_zu', '8c94c49cbb22c12e9a4823c26a4f6fff'),
    ('kv_blob_aus_an', 'ae48a66870862e6024a36128163df3bb'),
    ('kv_spiegel_an', '252c7525e592b7e139c0387462050d89'),
    ('kvl_domaene', 'b5a2ffc3e91ba78dcf7f4f46e4441685'),
    ('lies_zeile_an', '28fffd57f620f650caec61957c491159'),
    ('schreib_zeile_an', '07568c8fb9e3a5383992fc9f09b782bc')) w(name, md5)
      left join pg_catalog.pg_proc p on p.proname = w.name and p.pronamespace = 'public'::regnamespace
      left join pg_catalog.pg_language l on l.oid = p.prolang
     order by w.name
  loop
    if position('SRV2 20261223621000' in coalesce(f.prosrc, '')) > 0 then continue; end if;   -- déjà posée
    if f.oid is null or f.lanname <> 'sql' or f.proretset or md5(replace(f.prosrc, E'\r', '')) <> f.md5 then
      raise warning 'SRV2 20261223621000 : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.name, md5(f.prosrc);
      continue;
    end if;
    v_def := pg_catalog.pg_get_functiondef(f.oid);
    v_kopf := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute replace(v_kopf, E'\n LANGUAGE sql\n', E'\n LANGUAGE plpgsql\n') || E'\nAS ' || quote_literal(
      E'#variable_conflict use_column\nbegin return ( /* SRV2 20261223621000 : le texte d''hier, mot pour mot */'
      || regexp_replace(f.prosrc, ';\s*$', '') || E'\n/* SRV2 ende */ );\nend;');
    v_n := v_n + 1;
  end loop;
  for f in
    select w.name, w.md5, p.oid, p.prosrc, l.lanname, p.prosecdef, p.provolatile
      from (values
    ('app_state_grundschluessel', '8e0fc29cc7ee33781d7a4b0856981298'),
    ('app_state_ist_lohn', 'bafca264c56a8553af9cc1d63dd69539'),
    ('app_state_ist_personal', 'eedcf7e9877b6646d98c21bdddd4e33a'),
    ('c15_e16_schluessel', 'ba01d8b3cb8ab02cc13354c79f9bc3a4')) w(name, md5)
      left join pg_catalog.pg_proc p on p.proname = w.name and p.pronamespace = 'public'::regnamespace
      left join pg_catalog.pg_language l on l.oid = p.prolang
  loop
    if f.oid is null or f.lanname <> 'sql' or f.prosecdef or f.provolatile <> 'i' or md5(replace(f.prosrc, E'\r', '')) <> f.md5 then
      raise warning 'SRV2 20261223621000 : % n''est pas le corps attendu, laissée telle quelle', f.name;
      continue;
    end if;
    execute format('alter function public.%I(text) reset search_path', f.name);
  end loop;
  raise notice 'SRV2 20261223621000 : % fonctions gardent leur plan', v_n;
end
$srv2$;
