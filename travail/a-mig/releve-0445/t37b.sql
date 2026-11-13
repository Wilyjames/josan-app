\set ON_ERROR_STOP 1
begin;
\i m432220b.sql
select 'TRG', pg_get_triggerdef(oid) from pg_trigger where tgname in ('arbzg_zuweisung_tor','arbzg_schicht_tor') order by tgname;
select 'ACL', prosecdef, proconfig, proacl from pg_proc where proname='arbzg_tag_befund';
\i m432220b.sql
select 'TP_AV', bereich collate "C", md5(regel::text) from app_state_teilrecht where grundschluessel='state:dokumente' order by 2;
\i m432300.sql
select 'TP_AP', bereich collate "C", md5(regel::text), recht from app_state_teilrecht where grundschluessel='state:dokumente' order by 2;
\i m432300.sql
select 'N', count(*) from app_state_teilrecht where grundschluessel='state:dokumente';
\i m402170.sql
select 'T24', p.oid::regprocedure, prosecdef, proconfig, proacl from pg_proc p where proname='notification_upsert_gruppe';
rollback;
