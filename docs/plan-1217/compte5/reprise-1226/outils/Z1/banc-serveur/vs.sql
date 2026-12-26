begin; set local track_functions='none'; select set_config('request.jwt.claims',:'c',true) \g /dev/null
set local role authenticated;
select count(*), sum(length(t::text)) from verlauf_seite_brut(p_limit:=500) t;
\timing on
select count(*) from (select t.* from verlauf_seite_brut(p_limit:=500) t offset 0) x;
select count(*) from (select t.* from verlauf_seite_brut(p_limit:=500) t offset 0) x;
select count(*) from (select t.* from verlauf_seite_brut(p_von:=now()-interval '14 days',p_limit:=500) t offset 0) x;
\timing off
reset role;set local track_functions='all';set local role authenticated;
select count(*) from (select t.* from verlauf_seite_brut(p_limit:=500) t offset 0) x;
reset role;
select funcname,calls,round(total_time::numeric,1) t,round(self_time::numeric,1) s from pg_stat_xact_user_functions order by self_time desc limit 16;
rollback;
