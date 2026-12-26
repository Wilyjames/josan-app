\pset tuples_only on
\pset format unaligned
begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true) \g /dev/null
\timing on
select md5(netz_eskalation_lesen()::text);
select length(netz_zwilling_verlauf(30)::text);
\timing off
commit;
