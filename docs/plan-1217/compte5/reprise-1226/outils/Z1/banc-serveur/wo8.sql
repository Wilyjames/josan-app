select id from profiles where drole='chefin' limit 1 \gset
select set_config('request.jwt.claims',json_build_object('sub',:'id','role','authenticated')::text,false) \g /dev/null
\timing on
\echo plan
select octet_length(plan_wochen_lesen(array(select tag from z1_p))::text);
select octet_length(plan_wochen_lesen(array(select tag from z1_p))::text);
\echo buendel
select octet_length(oeffnung_buendel_lesen('[{"f":"wochen","von":"2026-04-27","bis":"2028-02-18"}]')::text);
select octet_length(oeffnung_buendel_lesen('[{"f":"wochen","von":"2026-04-27","bis":"2028-02-18"}]')::text);
\echo json_each ; jsonb ; compare
select count(t) from (select e.key, e.value->>'woche' t from json_each((select plan_wochen_lesen(array(select tag from z1_p)))) e offset 0) p;
select count(t) from (select e.key, (e.value->>'woche')::jsonb t from json_each((select plan_wochen_lesen(array(select tag from z1_p)))) e offset 0) p;
select count(*) from (select e.key, (e.value->>'woche')::jsonb t from json_each((select plan_wochen_lesen(array(select tag from z1_p)))) e offset 0) p join app_state s on s.key='plan:week:'||p.key where s.value::jsonb=p.t;
select sum(octet_length(value)), count(md5(value)) from app_state where key like 'plan:week:%';
