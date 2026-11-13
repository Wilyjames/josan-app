-- Sondes 20261113432920 (D3 koord T1, train 39) — A.mig, 13.11.2026. Lecture seule, une fois, par M4 à la pose.
-- md5(prosrc) c15_e18_garde : AVANT = 20261031160200 (9de3403b), APRÈS = 432920 (a74582b1) ; koord_aufgaben_garde_an : c7294dc6.
select 'GARDES_432920' as sonde,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.c15_e18_garde()')) = '9de3403b17c58133d1317ebba924ff50' as corps_est_160200,
  to_regprocedure('public.koord_aufgaben_garde_an()') is null as drapeau_absent,
  coalesce((select value ->> 'koordination:aufgaben_garde' from public.app_config where key = 'read_from'), '') <> 'an' as interrupteur_pas_an,
  not exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432920') as v432920_absente;
select 'APRES_432920' as sonde,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.c15_e18_garde()')) = 'a74582b1f67b3433b6527ac3129dbb0e' as corps_est_432920,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.koord_aufgaben_garde_an()')) = 'c7294dc665e1c4b2445e44ad6a12bb1d' as drapeau_corps,
  coalesce((select prosecdef from pg_proc where oid = to_regprocedure('public.c15_e18_garde()')), false)
    and coalesce((select prosecdef from pg_proc where oid = to_regprocedure('public.koord_aufgaben_garde_an()')), false) as security_definer,
  to_regprocedure('public.koord_aufgaben_garde_an()') is not null
    and not has_function_privilege('anon', 'public.koord_aufgaben_garde_an()', 'execute')
    and not has_function_privilege('authenticated', 'public.koord_aufgaben_garde_an()', 'execute') as drapeau_ferme,
  coalesce((select value ->> 'koordination:aufgaben_garde' from public.app_config where key = 'read_from'), '') <> 'an' as reste_aus,
  exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432920') as v432920_posee;
