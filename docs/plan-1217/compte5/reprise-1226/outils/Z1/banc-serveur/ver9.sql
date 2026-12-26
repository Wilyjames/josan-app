select id from profiles where drole='chefin' limit 1 \gset
select set_config('request.jwt.claims',json_build_object('sub',:'id','role','authenticated')::text,false) \g /dev/null
create temp table p as select plan_wochen_lesen(array(select tag from z1_p)) j;
\timing on
\echo A canonique, comparaison de texte seule
select count(*), count(*) filter (where s.value = p.t) from (select e.key, (select '{' || string_agg(to_jsonb(x.key)::text || ': ' || x.value::text, ', ' order by octet_length(x.key), x.key collate "C") || '}' from json_each(e.value->'woche') x) t from p, json_each(p.j) e where json_typeof(e.value->'woche')='object' offset 0) p join app_state s on s.key='plan:week:'||p.key;
select count(*), count(*) filter (where s.value = p.t) from (select e.key, (select '{' || string_agg(to_jsonb(x.key)::text || ': ' || x.value::text, ', ' order by octet_length(x.key), x.key collate "C") || '}' from json_each(e.value->'woche') x) t from p, json_each(p.j) e where json_typeof(e.value->'woche')='object' offset 0) p join app_state s on s.key='plan:week:'||p.key;
\echo B avec jsonb pour le reste
select count(*), count(*) filter (where case when s.value = p.t then true else s.value::jsonb=p.t::jsonb end) from (select e.key, (select '{' || string_agg(to_jsonb(x.key)::text || ': ' || x.value::text, ', ' order by octet_length(x.key), x.key collate "C") || '}' from json_each(e.value->'woche') x) t from p, json_each(p.j) e where json_typeof(e.value->'woche')='object' offset 0) p join app_state s on s.key='plan:week:'||p.key;
\echo C detoast seul ; D agregation actuelle
select sum(length(value)) from app_state where key like 'plan:week:%';
select length(json_agg(t)::text) from (select key,value,version,updated_at from app_state where key like 'plan:week:%') t;
\echo E json_each seul
select count(*), sum(length(e.value->>'woche')) from p, json_each(p.j) e;
