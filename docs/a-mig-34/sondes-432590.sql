-- =============================================================================
-- sondes-432590.sql v1 — A.mig, 14.11.2026 (md5 sans chr(13)). t03 v2 (state:unterkunft_probleme), 20261113432590,
-- m1/ba-18-t03-v2-1113 @71c384c88f, md5 fichier 7834f9f36873d44a752d0f02b59442c6 (= OUI A.mig 15:15Z). FILE-39 (TOUR M4 03:33Z, déc. 1).
-- POSE HORS ORDRE déclarée : 432590 < 432600 (posée au 38) et < 433070 (posée 03:24Z). Objets partagés :
--   app_state_ma_projektion (greffe au motif « else null end; », comme 432600 : le motif reste UNIQUE après 432600 → mesuré 1) ;
--   app_state_ma_verborgen (greffe en tête de liste). Aucune définition commune avec 433070/433080/433090.
-- LECTURE SEULE. Staging puis prod, M4 seul. Testées sur copie locale de la prod APRÈS le 38 (c46 + FILE-38 v2 + 433070) :
--   pose ×2 sans erreur, état identique.
-- =============================================================================
-- GARDES (attendu copie prod : t|t|1|t|1|t|0|0|c0370324ade9509a00d998bb52870053|206e030b56c2eaffa05378ce6f363284)
--   BLOQUANT : pas_encore_posee, h432600_posee, motif_projektion = 1, projektion_sans_uk, motif_verborgen = 1, sicht_absente.
--   ligne_app_state / lignes_registres ≠ 0 : NON bloquant (tout est « on conflict »), mais me le dire.
--   md5_projektion / md5_verborgen différents : NON bloquant si les motifs valent 1 (greffes autogardées), mais me le dire.
select 'GARDES_432590' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432590') = 0 as pas_encore_posee,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432600') = 1 as h432600_posee,
  (select (length(d) - length(replace(d, E'    else null end;', ''))) / length(E'    else null end;') from (select pg_get_functiondef(to_regprocedure('public.app_state_ma_projektion(text,text,jsonb)')) d) x) as motif_projektion,
  (select position('''uk_probleme''' in pg_get_functiondef(to_regprocedure('public.app_state_ma_projektion(text,text,jsonb)'))) = 0) as projektion_sans_uk,
  (select (length(d) - length(replace(d, 'v_gk in (''state:chatindex'',', ''))) / length('v_gk in (''state:chatindex'',') from (select pg_get_functiondef(to_regprocedure('public.app_state_ma_verborgen(text)')) d) x) as motif_verborgen,
  to_regprocedure('public.app_state_ma_uk_probleme_sicht(jsonb,text,text)') is null as sicht_absente,
  (select count(*) from public.app_state where key = 'state:unterkunft_probleme') as ligne_app_state,
  (select count(*) from public.app_state_lesematrix where grundschluessel = 'state:unterkunft_probleme')
  + (select count(*) from public.app_state_eigen_spec where grundschluessel = 'state:unterkunft_probleme')
  + (select count(*) from public.app_state_ma_leseliste where muster = 'state:unterkunft_probleme')
  + (select count(*) from public.app_state_ma_schreibregel where muster = 'state:unterkunft_probleme')
  + (select count(*) from public.app_state_schreibmatrix where grundschluessel = 'state:unterkunft_probleme') as lignes_registres,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.app_state_ma_projektion(text,text,jsonb)')) as md5_projektion,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.app_state_ma_verborgen(text)')) as md5_verborgen;
-- APRÈS (attendu : 9fc5b87626704b7dc5414095c84a599b|f|f|t|t|schreiben.unterkunft/true|{"ma": {"projektor": "uk_probleme", "verbergen": true}}|teil|unterkunft|c7c4f18392d855e1d9200f21f3304a78|{"probleme": []}|e7878d70e5035cbca85715ffbd6ded01|778c3d40ac00dd9a4b9c24ae7ffa5d61)
--   md5_projektion / md5_verborgen APRÈS = ceux de la copie prod si les GARDES avaient c0370324 / 206e030b.
--   ligne : {"probleme": []} seulement si elle n'existait pas (sinon inchangée).
select 'APRES_432590' as sonde,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.app_state_ma_uk_probleme_sicht(jsonb,text,text)')) as md5_sicht,
  has_function_privilege('anon', to_regprocedure('public.app_state_ma_uk_probleme_sicht(jsonb,text,text)'), 'execute') as anon_sicht,
  has_function_privilege('authenticated', to_regprocedure('public.app_state_ma_uk_probleme_sicht(jsonb,text,text)'), 'execute') as auth_sicht,
  (select position('''uk_probleme''' in pg_get_functiondef(to_regprocedure('public.app_state_ma_projektion(text,text,jsonb)'))) > 0) as greffe_projektion,
  (select position('''state:unterkunft_probleme''' in pg_get_functiondef(to_regprocedure('public.app_state_ma_verborgen(text)'))) > 0) as greffe_verborgen,
  (select permission || '/' || scharf from public.app_state_lesematrix where grundschluessel = 'state:unterkunft_probleme') as lesematrix,
  (select spec::text from public.app_state_eigen_spec where grundschluessel = 'state:unterkunft_probleme') as spec,
  (select regel from public.app_state_ma_leseliste where muster = 'state:unterkunft_probleme') as leseliste,
  (select bereich from public.app_state_schreibmatrix where grundschluessel = 'state:unterkunft_probleme') as schreibmatrix,
  (select md5(regel::text) from public.app_state_ma_schreibregel where muster = 'state:unterkunft_probleme') as md5_schreibregel,
  (select value::text from public.app_state where key = 'state:unterkunft_probleme') as ligne,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.app_state_ma_projektion(text,text,jsonb)')) as md5_projektion,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.app_state_ma_verborgen(text)')) as md5_verborgen;
