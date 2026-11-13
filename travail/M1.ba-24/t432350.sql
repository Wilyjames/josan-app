\set ON_ERROR_STOP 1
-- Pose d'essai (begin/rollback) de 20261113432350 (fileindex Dispo), APRÈS 431440 — M1.ba-24, format des t*.sql d'A.mig.
-- psql -d <base> -f t432350.sql depuis un dossier qui contient m431440.sql et m432350.sql.
begin;
select 'AV', proname, md5(prosrc), prosrc like E'%\r%' from pg_proc where proname in ('app_state_lesbar','app_state_schreibbar','app_state_ma_projektion') order by 2;
\i m431440.sql
select 'AV431440', md5(prosrc) from pg_proc where oid = 'public.app_state_lesbar(text)'::regprocedure;   -- attendu 4da4a53efbac1b38b5efa89357b648a8
\i m432350.sql
select 'AP', proname, md5(prosrc), position('20261113432350' in prosrc) > 0 from pg_proc where proname in ('app_state_lesbar','app_state_schreibbar','app_state_ma_projektion') order by 2;
select 'FN', p.oid::regprocedure, prosecdef, provolatile, proacl from pg_proc p where proname like 'app_state_fileindex_dispo%' order by 2;
select 'SPEC', spec from public.app_state_eigen_spec where grundschluessel = 'state:fileindex';
select 'TRG', count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal;
\i m432350.sql
select 'AP2', proname, md5(prosrc) from pg_proc where proname in ('app_state_lesbar','app_state_schreibbar','app_state_ma_projektion') order by 2;
select 'SPEC2', spec from public.app_state_eigen_spec where grundschluessel = 'state:fileindex';
-- anon → 42501 (appel réel)
set role anon;
do $$ begin perform public.app_state_fileindex_dispo_an(); raise exception 'ANON A PU APPELER'; exception when insufficient_privilege then raise notice 'anon fileindex_dispo_an : 42501'; end $$;
do $$ begin perform public.app_state_fileindex_dispo_urteil('state:fileindex'); raise exception 'ANON A PU APPELER'; exception when insufficient_privilege then raise notice 'anon fileindex_dispo_urteil : 42501'; end $$;
do $$ begin perform public.app_state_fileindex_dispo_schreib_urteil('state:fileindex'); raise exception 'ANON A PU APPELER'; exception when insufficient_privilege then raise notice 'anon fileindex_dispo_schreib_urteil : 42501'; end $$;
do $$ begin perform public.app_state_fileindex_dispo_sicht('state:fileindex', '[]'::jsonb); raise exception 'ANON A PU APPELER'; exception when insufficient_privilege then raise notice 'anon fileindex_dispo_sicht : 42501'; end $$;
reset role;
rollback;
