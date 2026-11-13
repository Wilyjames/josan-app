-- =============================================================================
-- sondes-432680.sql — A.mig, 13.11.2026. HOTFIX interrupteur Arbeitszeitregelung, 20261113432680
-- (ex 432620 de M4.hotfix-arbzg-schalter : NUMÉRO DÉJÀ PRIS par gf38 ; corps md5 daa37edd, git mv).
-- LECTURE SEULE. Staging puis prod. M4 seul. Indépendante des autres hotfix (aucun objet commun).
-- ATTENDU : GARDES toutes vraies (sinon ON NE POSE PAS) ; APRÈS toutes vraies ; arbzg_streng APRÈS = AVANT.
-- =============================================================================
select 'GARDES_432680' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version in ('20261113432680')) = 0 as pas_encore_posee,
  to_regprocedure('public.arbzg_regelung_setzen(boolean)') is null as rpc_absente,
  not exists (select 1 from public.rechte_katalog where recht = 'sonder.arbzg_regelung') as droit_absent_catalogue,
  (select count(*) from public.role_permissions where permission = 'sonder.arbzg_regelung') = 0 as droit_absent_roles,
  to_regprocedure('public.verlauf_anhaengen(jsonb)') is not null and to_regprocedure('public.hat_recht(text)') is not null as dependances_la;

select 'AVANT_432680' as sonde,
  coalesce((select c.value ->> 'planung:arbzg_streng' from public.app_config c where c.key = 'read_from'), 'absente') as arbzg_streng;

select 'APRES_432680' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432680') = 1 as registre,
  (select md5(prosrc) = 'af8dfecf7b8c4b9221a49f1838cf2152' and prosecdef and proconfig @> array['search_path=public, pg_temp'] from pg_proc where oid = to_regprocedure('public.arbzg_regelung_setzen(boolean)')) as rpc_corps_definer,
  to_regprocedure('public.arbzg_regelung_setzen(boolean)') is not null and not has_function_privilege('anon', to_regprocedure('public.arbzg_regelung_setzen(boolean)'), 'execute')
    and has_function_privilege('authenticated', to_regprocedure('public.arbzg_regelung_setzen(boolean)'), 'execute')
    and not exists (select 1 from pg_proc p cross join lateral aclexplode(p.proacl) a where p.oid = to_regprocedure('public.arbzg_regelung_setzen(boolean)') and a.grantee = 0) as rpc_acl,
  (select standard @> array['chefin','master']::text[] and unentziehbar @> array['master']::text[] from public.rechte_katalog where recht = 'sonder.arbzg_regelung') as droit_catalogue,
  (select count(*) from public.role_permissions where permission = 'sonder.arbzg_regelung' and rolle in ('geschaeftsfuehrung', 'administrator')) = 2 as droit_roles;

select 'APRES_432680_VALEUR' as sonde,
  coalesce((select c.value ->> 'planung:arbzg_streng' from public.app_config c where c.key = 'read_from'), 'absente') as arbzg_streng;
-- ATTENDU : arbzg_streng APRÈS = AVANT (poser ne bascule rien ; « aus » aujourd'hui).

