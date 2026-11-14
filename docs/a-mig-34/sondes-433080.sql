-- =============================================================================
-- sondes-433080.sql v2 — A.mig, 14.11.2026 (md5 sans chr(13), comme 433070 v2 ; 433080 recrée le corps en entier). D8 étape 3 ③, 20261113433080 (a/d8-1114, md5 fichier d3cd426e). APRÈS 433070.
-- LECTURE SEULE. Staging puis prod, M4 seul. Testées sur copie locale PG16 de la prod (c46 + 433070 → + 433080).
-- =============================================================================
-- GARDES (attendu : t|t|t|t — sinon ON NE POSE PAS)
select 'GARDES_433080' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113433070') = 1 as h433070_posee,
  to_regprocedure('public.d8_ohne_zuweisungen()') is not null                                       as interrupteur_la,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.push_nicht_stoeren_lage(uuid[])')) = '9af09ae082f652581a57554de7484291' as corps_prod,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113433080') = 0 as pas_encore_posee;
-- APRÈS (attendu : 5b3102a1f0369c08c72ac3131060e667|t|f|f|t)
select 'APRES_433080' as sonde,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.push_nicht_stoeren_lage(uuid[])')) as md5_corps,
  (select prosecdef and provolatile = 's' and proconfig @> array['search_path=""'] from pg_proc where oid = to_regprocedure('public.push_nicht_stoeren_lage(uuid[])')) as definer_stable_path,
  has_function_privilege('anon', to_regprocedure('public.push_nicht_stoeren_lage(uuid[])'), 'execute')          as anon_exec,
  has_function_privilege('authenticated', to_regprocedure('public.push_nicht_stoeren_lage(uuid[])'), 'execute') as auth_exec,
  coalesce((select c.value ->> 'd8:ohne_zuweisungen' from public.app_config c where c.key = 'read_from'), 'absente') = 'absente' as reste_aus;
-- Les droits AVANT doivent être les mêmes qu'APRÈS (create or replace les garde) : comparer anon_exec / auth_exec avant la pose.
