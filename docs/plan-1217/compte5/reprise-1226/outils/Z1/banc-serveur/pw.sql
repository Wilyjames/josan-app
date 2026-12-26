begin; set local track_functions='none'; select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000045057","role":"authenticated"}',true) \g /dev/null
set local role authenticated;
select md5(plan_wochen_lesen(array(select tag from plan_wochen order by id))::text), length(plan_wochen_lesen(array(select tag from plan_wochen order by id))::text);
\timing on
select length(plan_wochen_lesen(array(select tag from plan_wochen order by id))::text);
select length(plan_wochen_lesen(array(select tag from plan_wochen order by id))::text);
select length(plan_wochen_lesen(array(select tag from plan_wochen order by id limit 6))::text);
select length(plan_wochen_lesen(array(select tag from plan_wochen order by id limit 6))::text);
select length(plan_wochen_lesen(array(select tag from plan_wochen order by id limit 1))::text);
rollback;
