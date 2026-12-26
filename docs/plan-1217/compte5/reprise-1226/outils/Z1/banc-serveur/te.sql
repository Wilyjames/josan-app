\pset format unaligned
\pset tuples_only on
set track_functions='all';
select pg_stat_force_next_flush() \g /dev/null
begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true) \g /dev/null
\timing on
select length(planspiel_buendel_teile_1224_lesen('[{"f":"zwilling_katalog_lesen","a":{},"h":[]},{"f":"zwilling_autonomie_lesen","a":{},"h":[]}]')::text);
select length(planspiel_buendel_teile_1224_lesen('[{"f":"zwilling_katalog_lesen","a":{},"h":[]},{"f":"zwilling_autonomie_lesen","a":{},"h":[]}]')::text);
select length(planspiel_buendel_teile_1224_lesen(jsonb_build_array(jsonb_build_object('f','zwilling_katalog_lesen','a','{}'::jsonb,'h',(select jsonb_agg(x->'h') from json_array_elements(planspiel_buendel_teile_1224_lesen('[{"f":"zwilling_katalog_lesen","a":{},"h":[]}]')->0->'t') x where x->'h' is not null))))::text);
\timing off
select string_agg(funcname||' '||calls||'x '||round(self_time::numeric,1),' | ') from (select * from pg_stat_xact_user_functions order by self_time desc limit 12) x;
rollback;
