\set ON_ERROR_STOP 1
begin;
select md5(prosrc) a_proj from pg_proc where proname='app_state_ma_projektion';
select md5(prosrc) a_verb from pg_proc where proname='app_state_ma_verborgen';
\i m432200.sql
select md5(prosrc) p_proj, position('unterkunft_probleme' in prosrc)>0 g_proj from pg_proc where proname='app_state_ma_projektion';
select md5(prosrc) p_verb, position('unterkunft_probleme' in prosrc)>0 g_verb from pg_proc where proname='app_state_ma_verborgen';
select * from app_state_lesematrix where grundschluessel='state:unterkunft_probleme';
\i m432200.sql
select md5(prosrc) p2_proj from pg_proc where proname='app_state_ma_projektion';
rollback;
