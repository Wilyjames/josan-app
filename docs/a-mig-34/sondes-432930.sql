-- Sondes 20261113432930 (D4 rueckzahlung-garde, train 39) — A.mig, 13.11.2026. Lecture seule, une fois, par M4 à la pose.
-- md5(prosrc) kraftstoff_rueckzahlung_genehmigt_pruefen APRÈS : 0d4cc21d.
select 'GARDES_432930' as sonde,
  to_regprocedure('public.app_state_schalter_an(text)') is not null as schalter_an_la,
  to_regprocedure('public.kraftstoff_rueckzahlung_genehmigt_pruefen()') is null as fonction_absente,
  not exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_12_fuelreq_rueckzahlung_genehmigt') as declencheur_absent,
  coalesce((select value ->> 'kraftstoff:rueckzahlung_nur_genehmigt' from public.app_config where key = 'read_from'), '') <> 'an' as interrupteur_pas_an,
  not exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432930') as v432930_absente;
select 'APRES_432930' as sonde,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.kraftstoff_rueckzahlung_genehmigt_pruefen()')) = '0d4cc21dbd10df680e94c78623ce5cb6' as corps_est_432930,
  coalesce((select prosecdef from pg_proc where oid = to_regprocedure('public.kraftstoff_rueckzahlung_genehmigt_pruefen()')), false) as security_definer,
  to_regprocedure('public.kraftstoff_rueckzahlung_genehmigt_pruefen()') is not null
    and not has_function_privilege('anon', 'public.kraftstoff_rueckzahlung_genehmigt_pruefen()', 'execute')
    and not has_function_privilege('authenticated', 'public.kraftstoff_rueckzahlung_genehmigt_pruefen()', 'execute') as fonction_fermee,
  exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_12_fuelreq_rueckzahlung_genehmigt'
            and tgenabled = 'O' and tgfoid = to_regprocedure('public.kraftstoff_rueckzahlung_genehmigt_pruefen()')) as declencheur_actif,
  coalesce((select value ->> 'kraftstoff:rueckzahlung_nur_genehmigt' from public.app_config where key = 'read_from'), '') <> 'an' as reste_aus,
  exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432930') as v432930_posee;
