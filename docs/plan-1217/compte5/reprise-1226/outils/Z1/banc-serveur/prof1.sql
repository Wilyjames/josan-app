select id from profiles where drole='chefin' limit 1 \gset
set track_functions='all';
select set_config('request.jwt.claims',json_build_object('sub',:'id','role','authenticated')::text,false) \g /dev/null
\o /dev/null
:ruf
:ruf
\o
begin;
:ruf
select funcname, calls, round(total_time::numeric,1) tot, round(self_time::numeric,2) self from pg_stat_xact_user_functions order by self_time desc limit 40;
rollback;
