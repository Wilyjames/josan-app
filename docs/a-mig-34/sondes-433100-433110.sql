-- =============================================================================
-- sondes-433100-433110.sql v1 — A.mig, 14.11.2026 (md5 sans chr(13)). D8 décision 4 (M4 …cxft) :
--   20261113433100 buero_tag_nicht_doppelt sur schicht_zeilen (md5 fichier 1ad72a56)
--   20261113433110 ArbZG serveur sur schicht_zeilen (md5 fichier e15581e5) — a/d8-1114 @0c43792ded.
-- Ordre : APRÈS 433070 (garde d'ordre dans les deux fichiers). 433100 puis 433110 (indépendantes entre elles).
-- LECTURE SEULE. Staging puis prod, M4 seul. Testées sur copie locale de la prod après n°9 (c46 + FILE-38 v2 + 433070 + 432680).
-- =============================================================================
-- GARDES (attendu : t|f|f|t|t|t|3d81ce2c4b456f241ad51969a8229553|f70b6369be52ddfb0ed50b09d3636237|c911ca363d70857f5a581489e45ae073|aus|absente|absente)
--   BLOQUANT : h433070_posee, pas encore posées, interrupteurs absents, porte absente, les 3 md5 de départ,
--              planung:arbzg_streng ≠ an (décision propriétaire : il reste aus).
select 'GARDES_433100_433110' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113433070') = 1 as h433070_posee,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113433100') = 1 as h433100_deja,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113433110') = 1 as h433110_deja,
  to_regprocedure('public.d8_buero_zeilen()') is null and to_regprocedure('public.d8_arbzg_zeilen()') is null as interrupteurs_absents,
  to_regprocedure('public.arbzg_zeile_tor()') is null as porte_fn_absente,
  not exists (select 1 from pg_trigger where tgname = 'arbzg_zeile_tor') as porte_trigger_absent,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.buero_tag_nicht_doppelt()')) as md5_buero,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.arbzg_tag_befund(uuid,date)')) as md5_befund,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.arbzg_schicht_tor()')) as md5_schicht_tor,
  coalesce((select c.value ->> 'planung:arbzg_streng' from public.app_config c where c.key = 'read_from'), 'aus') as arbzg_streng,
  coalesce((select c.value ->> 'd8:buero_zeilen' from public.app_config c where c.key = 'read_from'), 'absente') as cle_buero,
  coalesce((select c.value ->> 'd8:arbzg_zeilen' from public.app_config c where c.key = 'read_from'), 'absente') as cle_arbzg;
-- APRÈS (attendu : f486937fee04e13545a59ae56388e0d5|56be27bd29b6e0db6e54e2fb5aff3188|472e560eb4c0a8de437591f1b3883287|89712106627202d2991dbb284d0111b6|7a3ef49f6bdec62bf19ccca15eba01f7|1251f023b55664f840e8af00d80fb0a1|t|f|f|f|f|f|f|f|t)
select 'APRES_433100_433110' as sonde,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.buero_tag_nicht_doppelt()')) as md5_buero,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.d8_buero_zeilen()')) as md5_int_buero,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.arbzg_tag_befund(uuid,date)')) as md5_befund,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.arbzg_schicht_tor()')) as md5_schicht_tor,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.arbzg_zeile_tor()')) as md5_zeile_tor,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.d8_arbzg_zeilen()')) as md5_int_arbzg,
  (select count(*) = 1 from pg_trigger t where t.tgname = 'arbzg_zeile_tor' and t.tgrelid = 'public.schicht_zeilen'::regclass
     and t.tgenabled = 'O' and t.tgdeferrable and t.tginitdeferred and t.tgfoid = to_regprocedure('public.arbzg_zeile_tor()')) as porte_ok,
  has_function_privilege('anon', to_regprocedure('public.d8_buero_zeilen()'), 'execute') as anon_int_buero,
  has_function_privilege('authenticated', to_regprocedure('public.d8_buero_zeilen()'), 'execute') as auth_int_buero,
  has_function_privilege('anon', to_regprocedure('public.d8_arbzg_zeilen()'), 'execute') as anon_int_arbzg,
  has_function_privilege('authenticated', to_regprocedure('public.d8_arbzg_zeilen()'), 'execute') as auth_int_arbzg,
  has_function_privilege('anon', to_regprocedure('public.arbzg_zeile_tor()'), 'execute') as anon_porte,
  has_function_privilege('authenticated', to_regprocedure('public.arbzg_zeile_tor()'), 'execute') as auth_porte,
  has_function_privilege('service_role', to_regprocedure('public.arbzg_zeile_tor()'), 'execute') as service_porte,
  coalesce((select c.value ->> 'd8:buero_zeilen' from public.app_config c where c.key = 'read_from'), 'absente') = 'absente'
  and coalesce((select c.value ->> 'd8:arbzg_zeilen' from public.app_config c where c.key = 'read_from'), 'absente') = 'absente' as restent_aus;
-- Droits de buero_tag_nicht_doppelt / arbzg_tag_befund / arbzg_schicht_tor : create or replace les garde (comparer avant/après si doute).
