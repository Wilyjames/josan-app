-- =============================================================================
-- sondes-433090.sql v2 — A.mig, 14.11.2026 (md5 sans chr(13)). D8 étape 6, 20261113433090 v2 (a/d8-1114 @a383298640, md5 fichier f5db2c7c ; garde v2 : écritures induites passent).
-- Indépendante de 433070/433080 (aucune définition partagée) ; ordre conseillé : APRÈS elles.
-- LECTURE SEULE. Staging puis prod, M4 seul. Testées sur copie locale PG16 de la prod (c46 + 433070 + 433090).
-- =============================================================================
-- GARDES (attendu : t|t|t|t|t|N — N = lignes de zuweisungen : prod 0, staging 1 ; sinon ON NE POSE PAS)
select 'GARDES_433090' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113433090') = 0 as pas_encore_posee,
  to_regprocedure('public.d8_zuweisungen_zu()') is null                                        as interrupteur_absent,
  to_regprocedure('public.d8_zuweisungen_zu_garde()') is null                                  as garde_absente,
  not exists (select 1 from pg_trigger where tgname = 'trg_000_d8_zu')                          as trigger_absent,
  coalesce((select c.value ->> 'd8:zuweisungen_zu' from public.app_config c where c.key = 'read_from'), 'absente') = 'absente' as cle_absente,
  (select count(*) from public.zuweisungen)                                                     as lignes_zuweisungen;
-- APRÈS (attendu : 8e9551e13126f07fbeebe3b697882062|e3b47498c100a1cbb8b388c405572417|t|f|f|f|f|f|t|N — N inchangé)
select 'APRES_433090' as sonde,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.d8_zuweisungen_zu()'))       as md5_interrupteur,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.d8_zuweisungen_zu_garde()')) as md5_garde,
  (select count(*) = 1 from pg_trigger t where t.tgname = 'trg_000_d8_zu' and t.tgrelid = 'public.zuweisungen'::regclass and t.tgenabled = 'O'
     and t.tgtype = 31 and t.tgfoid = to_regprocedure('public.d8_zuweisungen_zu_garde()'))                                as trigger_ok,
  has_function_privilege('anon', to_regprocedure('public.d8_zuweisungen_zu()'), 'execute')                                as anon_interrupteur,
  has_function_privilege('authenticated', to_regprocedure('public.d8_zuweisungen_zu()'), 'execute')                       as auth_interrupteur,
  has_function_privilege('anon', to_regprocedure('public.d8_zuweisungen_zu_garde()'), 'execute')                          as anon_garde,
  has_function_privilege('authenticated', to_regprocedure('public.d8_zuweisungen_zu_garde()'), 'execute')                 as auth_garde,
  has_function_privilege('service_role', to_regprocedure('public.d8_zuweisungen_zu_garde()'), 'execute')                  as service_garde,
  coalesce((select c.value ->> 'd8:zuweisungen_zu' from public.app_config c where c.key = 'read_from'), 'absente') = 'absente' as reste_aus,
  (select count(*) from public.zuweisungen)                                                                               as lignes_zuweisungen;
