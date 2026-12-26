\pset format unaligned
\pset tuples_only on
begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true) \g /dev/null
select planspiel_buendel_teile_1224_lesen('[{"f":"zwilling_katalog_lesen","a":{},"h":[]},{"f":"zwilling_autonomie_lesen","a":{},"h":[]}]')::text a \gset
select jsonb_agg(jsonb_build_object('f', w.f, 'a','{}'::jsonb,'h',(select jsonb_agg(x->'h') from json_array_elements((:'a')::json->w.i->'t') x where x->'h' is not null)))::text r from (values (0,'zwilling_katalog_lesen'),(1,'zwilling_autonomie_lesen')) w(i,f) \gset
select md5((:'a')::text), length(:'r');
\timing on
select length(planspiel_buendel_teile_1224_lesen(:'r')::text), md5(planspiel_buendel_teile_1224_lesen(:'r')::text);
select length(planspiel_buendel_teile_1224_lesen(:'r')::text);
select length(planspiel_buendel_teile_1224_lesen(:'r')::text);
rollback;
