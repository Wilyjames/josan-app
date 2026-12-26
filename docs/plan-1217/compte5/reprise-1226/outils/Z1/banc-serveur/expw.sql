begin; select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000045057","role":"authenticated"}',true) \g /dev/null
load 'auto_explain'; set local auto_explain.log_min_duration=5; set local auto_explain.log_nested_statements=on; set local auto_explain.log_analyze=on; set local client_min_messages=log;
select length(plan_wochen_lesen_1222(array(select tag from plan_wochen order by id limit :n))::text);
rollback;
