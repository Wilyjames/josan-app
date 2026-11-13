-- =============================================================================
-- sondes-433050.sql — A.mig, 13.11.2026. E7 K3 meine_dokumente, 20261113433050
-- (m1/e7-qcm-1113 @0037156bbe, md5 fichier d3f9e2711fe77cdcf1b668a705b690f4). LECTURE SEULE. Staging puis prod.
-- Testées sur copie locale PG16 de la prod (c46) : AVANT = c46, APRÈS = c46 + 433050 (posée 2 fois : rejouable).
-- =============================================================================
-- GARDES (attendu : t|t|t|t|t|t — sinon ON NE POSE PAS)
select 'GARDES_433050' as sonde,
  to_regprocedure('public.meine_dokumente()') is null                                  as fonction_absente,
  to_regprocedure('public.app_state_ma_sitzung()') is not null                         as ma_sitzung_la,
  (select pg_get_function_result(oid) = 'text[]' from pg_proc where oid = to_regprocedure('public.app_state_eigene_ids()')) as eigene_ids_text_arr,
  (select format_type(atttypid, atttypmod) = 'text' from pg_attribute where attrelid = 'public.app_state'::regclass and attname = 'value') as value_text,
  to_regprocedure('auth.uid()') is not null                                            as auth_uid_la,
  coalesce((select c.value ->> 'ma:meine_dokumente' from public.app_config c where c.key = 'read_from'), 'absente') <> 'an' as interrupteur_pas_an;

-- APRÈS (attendu : t|6c02b9451c70e62d48289a74b368336f|t|t|f|t|f|t)
select 'APRES_433050' as sonde,
  to_regprocedure('public.meine_dokumente()') is not null                                as fonction_la,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.meine_dokumente()')) as md5_corps,
  (select prosecdef and proconfig @> array['search_path=public, pg_temp'] from pg_proc where oid = to_regprocedure('public.meine_dokumente()')) as definer_path,
  (select provolatile = 's' from pg_proc where oid = to_regprocedure('public.meine_dokumente()')) as stable,
  has_function_privilege('anon', to_regprocedure('public.meine_dokumente()'), 'execute')           as anon_execute,
  has_function_privilege('authenticated', to_regprocedure('public.meine_dokumente()'), 'execute')  as auth_execute,
  exists (select 1 from pg_proc p cross join lateral aclexplode(p.proacl) a
           where p.oid = to_regprocedure('public.meine_dokumente()') and a.grantee = 0)            as public_execute,
  coalesce((select c.value ->> 'ma:meine_dokumente' from public.app_config c where c.key = 'read_from'), 'absente') <> 'an' as reste_aus;
-- Banc anon (staging seulement, session SQL de l'outil) : set role anon; select * from public.meine_dokumente(); → 42501 attendu ; reset role;
-- AUS : en session SQL (pas de JWT), select count(*) from public.meine_dokumente() → 0.
