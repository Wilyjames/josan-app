\set ON_ERROR_STOP 1
begin;
select 'AV', proname, md5(prosrc), prosrc like E'%\r%' from pg_proc where proname in ('app_state_lesbar','app_state_lese_rest_urteil') order by 2;
\i m431440.sql
select 'AP', proname, md5(prosrc), position('waise' in prosrc)>0 from pg_proc where proname in ('app_state_lesbar','app_state_lese_rest_urteil') order by 2;
select 'FN', p.oid::regprocedure, prosecdef, proacl from pg_proc p where proname like '%waise%' order by 2;
select 'TRG', tgname from pg_trigger where tgrelid='public.app_state'::regclass and not tgisinternal and tgname like 'trg_97%';
\i m431440.sql
select 'AP2', proname, md5(prosrc) from pg_proc where proname in ('app_state_lesbar','app_state_lese_rest_urteil') order by 2;
select 'APP', count(*) from pg_trigger where tgrelid='public.app_state'::regclass and not tgisinternal;
rollback;
