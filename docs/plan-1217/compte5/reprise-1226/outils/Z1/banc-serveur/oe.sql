\pset format unaligned
\pset tuples_only on
\set r `cat /tmp/claude-0/s/687327223214/scratchpad/pg/rufe.json`
set track_functions='all';
select pg_stat_force_next_flush() \g /dev/null
begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole=:'d' limit 1),'role','authenticated')::text,true) \g /dev/null
set local role authenticated;
\timing on
select length(oeffnung_buendel_lesen(:'r'::jsonb)::text);
select length(oeffnung_buendel_lesen(:'r'::jsonb)::text);
select x->>'f', length(oeffnung_buendel_lesen(jsonb_build_array(x))::text), x->'k'->>0 from jsonb_array_elements(:'r'::jsonb) x limit 0;
\timing off
reset role;
select string_agg(funcname||' '||calls||'x '||round(self_time::numeric,1)||'/'||round(total_time::numeric,1),' | ') from (select * from pg_stat_xact_user_functions order by self_time desc limit 22) x;
create temp table tz as select 1; 
do $$ declare x jsonb; t timestamptz; l int; begin for x in select * from jsonb_array_elements(current_setting('z.r')::jsonb) loop t:=clock_timestamp(); l:=length(oeffnung_buendel_lesen(jsonb_build_array(x))::text); raise notice '% % ms % Ko', left(x::text,90), round(extract(epoch from clock_timestamp()-t)*1000,1), l/1024; end loop; exception when undefined_object then null; end $$;
rollback;
