-- Sondes 20261113432990 v2 (E7 W1D.1, chevauchement Büro, PAIE, train 39) — A.mig, 13.11.2026. Lecture seule, une fois, par M4 à la pose.
-- md5(prosrc) APRÈS : app_state_buero_ueberlappung 3d79cb9e, buero_minuten 5188530c.
select 'GARDES_432990' as sonde,
  to_regprocedure('public.app_state_buero_ueberlappung()') is null and to_regprocedure('public.buero_minuten(text)') is null as fonctions_absentes,
  not exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_19b_app_state_buero_ueberlappung') as declencheur_absent,
  coalesce((select value ->> 'lohn:buero_ueberlappung_server' from public.app_config where key = 'read_from'), '') <> 'an' as interrupteur_pas_an,
  not exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432990') as v432990_absente;
select 'APRES_432990' as sonde,
  (select md5(prosrc) = '3d79cb9e89ecf729e8946b187c383716' from pg_proc where oid = to_regprocedure('public.app_state_buero_ueberlappung()')) and (select md5(prosrc) = '5188530c993b0c3e43d3cb13d9f26cfb' from pg_proc where oid = to_regprocedure('public.buero_minuten(text)')) as corps_v2,
  coalesce((select prosecdef from pg_proc where oid = to_regprocedure('public.app_state_buero_ueberlappung()')), false) as security_definer,
  to_regprocedure('public.app_state_buero_ueberlappung()') is not null and to_regprocedure('public.buero_minuten(text)') is not null
    and not has_function_privilege('anon', to_regprocedure('public.app_state_buero_ueberlappung()'), 'execute') and not has_function_privilege('authenticated', to_regprocedure('public.app_state_buero_ueberlappung()'), 'execute')
    and not has_function_privilege('anon', to_regprocedure('public.buero_minuten(text)'), 'execute') and not has_function_privilege('authenticated', to_regprocedure('public.buero_minuten(text)'), 'execute') as fonctions_fermees,
  exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_19b_app_state_buero_ueberlappung' and tgenabled = 'O' and tgfoid = to_regprocedure('public.app_state_buero_ueberlappung()')) as declencheur_actif,
  coalesce((select value ->> 'lohn:buero_ueberlappung_server' from public.app_config where key = 'read_from'), '') <> 'an' as reste_aus,
  exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432990') as v432990_posee;
