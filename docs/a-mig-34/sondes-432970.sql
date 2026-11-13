-- Sondes A.mig · 20261113432970 v2 (m1/e7-qcm-1113 @fe1d27b648, md5 fichier 2905ef53dde2c5ea0f11dca6d7419eb6)
-- Lecture seule. Testées sur copie locale PG16 de la prod (c46) : AVANT = c46, APRÈS = c46 + 432970.
-- AVANT attendu : t|t|t|0|f   (rien n'existe, interrupteur absent)
select to_regclass('public.e7_432970_zusatz') is null                         as table_absente,
       to_regprocedure('public.e7_notation_dispo_schalten(boolean)') is null    as fn1_absente,
       to_regprocedure('public.e7_notation_dispo_schalter_folgen()') is null    as fn2_absente,
       (select count(*) from public.tabellen_klassen where tabelle = 'e7_432970_zusatz') as classe_n,
       coalesce((select value ? 'notation:dispo_zusammenfassung' from public.app_config where key = 'read_from'), false) as inter_present;
-- APRÈS attendu (une ligne) : system|t|f|f|19f75eba64df128ca74edb02b1fa2018|1a6b58d4d77228decd50e4c13dfe234e|f|f|f|f|O|f
select (select klasse from public.tabellen_klassen where tabelle = 'e7_432970_zusatz')            as classe,
       (select relrowsecurity from pg_class where oid = to_regclass('public.e7_432970_zusatz'))   as rls,
       has_table_privilege('anon', to_regclass('public.e7_432970_zusatz'), 'select')                          as anon_lit,
       has_table_privilege('authenticated', to_regclass('public.e7_432970_zusatz'), 'select')                 as auth_lit,
       (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.e7_notation_dispo_schalten(boolean)'))  as md5_fn1,
       (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.e7_notation_dispo_schalter_folgen()'))   as md5_fn2,
       has_function_privilege('anon', to_regprocedure('public.e7_notation_dispo_schalten(boolean)'), 'execute')          as anon_fn1,
       has_function_privilege('authenticated', to_regprocedure('public.e7_notation_dispo_schalten(boolean)'), 'execute') as auth_fn1,
       has_function_privilege('anon', to_regprocedure('public.e7_notation_dispo_schalter_folgen()'), 'execute')          as anon_fn2,
       has_function_privilege('authenticated', to_regprocedure('public.e7_notation_dispo_schalter_folgen()'), 'execute') as auth_fn2,
       (select tgenabled from pg_trigger where tgname = 'trg_95_e7_notation_dispo_schalter' and tgrelid = 'public.app_config'::regclass) as trig,
       coalesce((select value ? 'notation:dispo_zusammenfassung' from public.app_config where key = 'read_from'), false) as inter_present;
-- Écart AVANT (une table/fonction existe déjà) → STOP, prévenir A.mig. Écart APRÈS → STOP, ne pas basculer l'interrupteur.
