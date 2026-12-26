\pset format unaligned
\pset tuples_only on
load 'auto_explain'; set auto_explain.log_min_duration=0; set auto_explain.log_nested_statements=on; set auto_explain.log_analyze=on; set auto_explain.log_timing=off; set client_min_messages=log; set auto_explain.log_level=log;
begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole=:'d' limit 1),'role','authenticated')::text,true) \g /dev/null
select length(app_state_eigen_lesen(:'k')::text);
rollback;
