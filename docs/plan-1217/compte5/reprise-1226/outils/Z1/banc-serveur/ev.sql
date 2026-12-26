begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole=:'d' limit 1),'role','authenticated')::text,true); set local role authenticated;
explain (analyze,verbose,costs off) select count(*)::int from (select 1 from public.event_log limit 2001) x;
explain (analyze,verbose,costs off) select count(*)::int from (select 1 from public.event_log limit 2001) x;
commit;
