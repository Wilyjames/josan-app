-- Sondes 20261113432960 (smart-ki, ex-420600, train 39) — A.mig, 13.11.2026. Lecture seule, une fois, par M4 à la pose.
-- md5(prosrc) smart_ki_setzen APRÈS : 03bed75f.
select 'GARDES_432960' as sonde,
  to_regprocedure('public.smart_ki_setzen(boolean)') is null as rpc_absente,
  to_regprocedure('public.hat_recht_fuer(uuid,text)') is not null and to_regprocedure('public.log_event(text,text,uuid,jsonb,text)') is not null as dependances_la,
  coalesce((select value ->> 'smart.ki_knopf' from public.app_config where key = 'read_from'), '') <> 'ein' as knopf_pas_ein,
  not exists (select 1 from supabase_migrations.schema_migrations where version in ('20261113432960', '20261112420600')) as jamais_posee;
select 'AVANT_432960_DROIT' as sonde,
  (select count(*) from public.rechte_katalog where recht = 'sonder.josan_ki') as katalog,
  (select count(*) from public.role_permissions where permission = 'sonder.josan_ki') as rollen;
select 'APRES_432960' as sonde,
  (select md5(prosrc) = '03bed75f8ec9f2e8eaf5ff015bf09895' from pg_proc where oid = to_regprocedure('public.smart_ki_setzen(boolean)')) as corps_est_432960,
  coalesce((select prosecdef from pg_proc where oid = to_regprocedure('public.smart_ki_setzen(boolean)')), false) as security_definer,
  to_regprocedure('public.smart_ki_setzen(boolean)') is not null
    and not has_function_privilege('anon', 'public.smart_ki_setzen(boolean)', 'execute')
    and has_function_privilege('authenticated', 'public.smart_ki_setzen(boolean)', 'execute') as droits_rpc,
  exists (select 1 from public.rechte_katalog where recht = 'sonder.josan_ki') as katalog_la,
  coalesce((select value ->> 'smart.ki_knopf' from public.app_config where key = 'read_from'), '') <> 'ein' as reste_aus,
  exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432960') as v432960_posee;
-- APRES_432960_DROIT : katalog = 1 ; rollen = AVANT + 2 (administrator, geschaeftsfuehrung) si katalog valait 0 AVANT, sinon inchangé.
select 'APRES_432960_DROIT' as sonde,
  (select count(*) from public.rechte_katalog where recht = 'sonder.josan_ki') as katalog,
  (select count(*) from public.role_permissions where permission = 'sonder.josan_ki') as rollen;
