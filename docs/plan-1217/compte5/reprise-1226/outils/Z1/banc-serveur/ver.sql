\pset format unaligned
\pset tuples_only on
set track_functions='none';
\timing on
begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true) \g /dev/null
select length(netz_zwilling_verlauf(30)::text);
commit;
begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true) \g /dev/null
select length(netz_zwilling_verlauf(30)::text);
commit;
begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true) \g /dev/null
select length(netz_zwilling_verlauf_roh(30,null)::text);
select md5(netz_zwilling_verlauf_roh(30,null)::text);
commit;
\timing off
set track_functions='all';
begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true) \g /dev/null
select length(netz_zwilling_verlauf(30)::text);
select funcname||' '||calls||'x '||round(self_time::numeric,1)||'/'||round(total_time::numeric,1) from (select * from pg_stat_xact_user_functions order by self_time desc limit 16) x;
rollback;
