-- =============================================================================
-- sondes-433070.sql v2 — A.mig, 14.11.2026 (md5 SANS chr(13) : depuis le 38, schicht_version_sync et presence_genehmigt_pruefen portent des CR en staging et en prod ;
--  433070 RECRÉE les trois corps en entier (create or replace complet, aucune greffe) : les CR disparaissent à la pose). D8 étape 3 ①, 20261113433070 (a/d8-1114, md5 fichier 5e881837).
-- LECTURE SEULE. Staging puis prod, M4 seul. Testées sur copie locale PG16 de la prod (c46) : AVANT = c46, APRÈS = c46 + 433070.
-- =============================================================================
-- GARDES (attendu PROD : 0|t|t|t|t|t|t ; STAGING : 1|t|t|t|t|t|t — la ligne connue du 12.09 ; toute autre valeur : ON NE POSE PAS)
select 'GARDES_433070' as sonde,
  (select count(*) from public.zuweisungen)                                                                              as zuweisungen_n,
  to_regprocedure('public.d8_ohne_zuweisungen()') is null                                                                as interrupteur_absent,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.schicht_version_sync()')) = 'efd4754efcc9c465b464e1dce7c02bc4'           as version_sync_prod,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.schicht_storno_benachrichtigen()')) = 'ab04891e9acb354803d747e1c5046dc3' as storno_prod,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.presence_genehmigt_pruefen()')) = '2d553ed70b54d2eb849f50bec1ec18ec'     as presence_prod,
  coalesce((select c.value ->> 'd8:ohne_zuweisungen' from public.app_config c where c.key = 'read_from'), 'absente') = 'absente'               as cle_absente,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113433070') = 0                    as pas_encore_posee;

-- APRÈS (attendu : t|786de3c50fb9e38366b146e55878df9b|dd644d0495e5773853fe6265e93c058d|880dc4ce99da834db5a95fd87fb04faa|edfea5d05c581a963f76cf405aa35b2f|f|f|f|t|<prod 0, staging 1>)
select 'APRES_433070' as sonde,
  (select prosecdef and proconfig @> array['search_path=public, pg_temp'] from pg_proc where oid = to_regprocedure('public.d8_ohne_zuweisungen()')) as interrupteur_definer,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.d8_ohne_zuweisungen()'))            as md5_interrupteur,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.schicht_version_sync()'))           as md5_version_sync,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.schicht_storno_benachrichtigen()')) as md5_storno,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.presence_genehmigt_pruefen()'))     as md5_presence,
  has_function_privilege('anon', to_regprocedure('public.d8_ohne_zuweisungen()'), 'execute')              as anon_exec,
  has_function_privilege('authenticated', to_regprocedure('public.d8_ohne_zuweisungen()'), 'execute')     as auth_exec,
  exists (select 1 from pg_proc p cross join lateral aclexplode(p.proacl) a where p.oid = to_regprocedure('public.d8_ohne_zuweisungen()') and a.grantee = 0) as public_exec,
  coalesce((select c.value ->> 'd8:ohne_zuweisungen' from public.app_config c where c.key = 'read_from'), 'absente') = 'absente' as reste_aus,
  (select count(*) from public.zuweisungen)                                                                as zuweisungen_n_inchange;

-- STAGING, la ligne connue de zuweisungen : sous AUS rien ne change pour elle ; elle ne compte qu'à l'ALLUMAGE (AN), qui est interdit avant décision.
--  Ne pas la supprimer (aucune suppression, décision du 05.11).
-- CHIFFRES (AVANT = APRÈS : la migration n'ajoute ni ne retire aucun déclencheur)
select 'CHIFFRES_433070' as sonde,
  (select count(*) from pg_trigger where tgrelid = 'public.schichten'::regclass and not tgisinternal) as triggers_schichten,
  (select count(*) from pg_trigger where tgrelid = 'public.presence'::regclass and not tgisinternal)  as triggers_presence;
