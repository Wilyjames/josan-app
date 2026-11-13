\set ON_ERROR_STOP 1
begin;
select 'AVANT', pg_get_triggerdef(oid) from pg_trigger where tgname='arbzg_zuweisung_tor';
select 'ACL', md5(prosrc) , prosecdef, proconfig, proacl from pg_proc where proname='arbzg_tag_befund';
\i m432220.sql
select 'APRES', pg_get_triggerdef(oid) from pg_trigger where tgname='arbzg_zuweisung_tor';
select 'ACL', md5(prosrc), prosecdef, proconfig, proacl from pg_proc where proname='arbzg_tag_befund';
rollback;
