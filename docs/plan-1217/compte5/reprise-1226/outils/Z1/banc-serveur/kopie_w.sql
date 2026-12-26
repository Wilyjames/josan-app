begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true) \g /dev/null
set local role authenticated;
prepare a(text[]) as select sum(length(s.value)) from public.app_state s where s.key = any (select 'plan:week:' || x from unnest($1) x);
prepare b(text[]) as select sum(length(s.value)) from public.app_state s where s.key = any ($1);
explain (analyze, costs off) execute a(array['07.12-13.12.26','14.12-20.12.26']);
explain (analyze, costs off) execute b(array['plan:week:07.12-13.12.26','plan:week:14.12-20.12.26']);
rollback;
