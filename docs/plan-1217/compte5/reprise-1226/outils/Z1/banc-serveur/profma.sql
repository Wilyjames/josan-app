select id from profiles where role='mitarbeiter' limit 1 \gset
set track_functions='all';
select set_config('request.jwt.claims',json_build_object('sub',:'id','role','authenticated')::text,false) \g /dev/null
\timing on
\o /dev/null
:ruf
:ruf
\o
\timing off
begin;
\o /dev/null
:ruf
\o
select funcname, calls, round(total_time::numeric,1) tot, round(self_time::numeric,1) self from pg_stat_xact_user_functions order by self_time desc limit 25;
rollback;
