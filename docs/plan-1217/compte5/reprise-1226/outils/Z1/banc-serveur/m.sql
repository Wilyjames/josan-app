begin; set local track_functions='none'; select set_config('request.jwt.claims',:'c',true) \g /dev/null
set local role authenticated;
select count(*) from app_state where key like 'x%' \g /dev/null
\timing on
select count(*) from app_state;
select count(*) from app_state;
select count(*) from app_state where key='state:msgs';
select count(*) from app_state where key='state:fuhrpark';
\timing off
reset role;set local track_functions='all';set local role authenticated;
select count(*) from app_state;
reset role;
select funcname,calls,round(total_time::numeric,1) t,round(self_time::numeric,1) s from pg_stat_xact_user_functions order by self_time desc limit 30;
rollback;
