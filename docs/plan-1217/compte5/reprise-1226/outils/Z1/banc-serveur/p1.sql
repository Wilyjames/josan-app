\pset format unaligned
\pset tuples_only on
set track_functions='all';
select pg_stat_force_next_flush() \g /dev/null
begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true) \g /dev/null
select length(planspiel_buendel_lesen_1223(:'r'::jsonb)::text);
select length(planspiel_buendel_lesen_1223(:'r'::jsonb)::text);
select funcname||' '||calls||'x '||round(self_time::numeric,1)||'/'||round(total_time::numeric,1) from (select * from pg_stat_xact_user_functions order by self_time desc limit 16) x;
rollback;
