-- Sondes 20261113432980 (E7 K27.6b, train 39) — A.mig, 13.11.2026. Lecture seule, une fois, par M4 à la pose.
-- md5(prosrc) app_state_notation_korrektur_recht APRÈS : 68ef9d97.
select 'GARDES_432980' as sonde,
  to_regprocedure('public.app_state_notation_korrektur_recht()') is null as fonction_absente,
  not exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_19_app_state_notation_korrektur') as declencheur_absent,
  to_regprocedure('public.hat_recht(text)') is not null as hat_recht_la,
  coalesce((select value ->> 'notation:note_korrigieren_server' from public.app_config where key = 'read_from'), '') <> 'an' as interrupteur_pas_an,
  not exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432980') as v432980_absente;
-- INFO (pas une garde) : le chemin par lignes de state:notation est-il allumé ? (si 'an', le banc KERN doit exister)
select 'INFO_432980_KERN' as sonde, coalesce((select value ->> 'schreib_zeile.notation' from public.app_config where key = 'read_from'), '-') as schreib_zeile_notation;
select 'APRES_432980' as sonde,
  (select md5(prosrc) = '68ef9d9748c59361d757d75fa2f3a6f0' from pg_proc where oid = to_regprocedure('public.app_state_notation_korrektur_recht()')) as corps_est_432980,
  coalesce((select prosecdef from pg_proc where oid = to_regprocedure('public.app_state_notation_korrektur_recht()')), false) as security_definer,
  to_regprocedure('public.app_state_notation_korrektur_recht()') is not null and not has_function_privilege('anon', to_regprocedure('public.app_state_notation_korrektur_recht()'), 'execute') and not has_function_privilege('authenticated', to_regprocedure('public.app_state_notation_korrektur_recht()'), 'execute') as fonction_fermee,
  exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_19_app_state_notation_korrektur' and tgenabled = 'O' and tgfoid = to_regprocedure('public.app_state_notation_korrektur_recht()')) as declencheur_actif,
  coalesce((select value ->> 'notation:note_korrigieren_server' from public.app_config where key = 'read_from'), '') <> 'an' as reste_aus,
  exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432980') as v432980_posee;
