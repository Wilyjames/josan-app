begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true) \g /dev/null
\timing on
select octet_length(plan_wochen_lesen(array(select tag from plan_wochen))::text);
rollback;
