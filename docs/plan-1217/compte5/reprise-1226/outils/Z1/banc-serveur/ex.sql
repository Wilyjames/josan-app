begin; select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000045059","role":"authenticated"}',true) \g /dev/null
load 'auto_explain'; set local auto_explain.log_min_duration=20; set local auto_explain.log_nested_statements=on; set local auto_explain.log_analyze=on; set local auto_explain.log_buffers=on; set local client_min_messages=log;
set local role authenticated;
select count(*) from (select t.* from verlauf_seite_brut(p_von:=now()-interval '14 days',p_limit:=500) t offset 0) x;
rollback;
