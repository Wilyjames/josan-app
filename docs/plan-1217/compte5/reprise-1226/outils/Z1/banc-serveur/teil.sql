\pset format unaligned
\pset tuples_only on
create or replace function pg_temp.z(q text, n int default 6) returns numeric language plpgsql as $$ declare t timestamptz; m numeric[]:='{}'; begin for i in 1..n loop t:=clock_timestamp(); begin execute q; exception when others then return -1; end; m:=m||(extract(epoch from clock_timestamp()-t)*1000)::numeric; end loop; return round((select percentile_cont(0.5) within group(order by v) from unnest(m[2:]) v)::numeric,2); end $$;
grant all on schema pg_temp to public;
begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole=:'d' or (:'d'='mitarbeiter' and role='mitarbeiter') limit 1),'role','authenticated')::text,true) \g /dev/null
create temp table k as select key, octet_length(value) l, app_state_lesbar(key) lb, app_state_eigen_spec_von(app_state_grundschluessel(key)) is not null spec from app_state where key ~ '^(state|app):' and octet_length(value)>1000;
select :'d', key, l, 'eigen', pg_temp.z(format('select app_state_eigen_lesen(%L)',key)), 'tuer', pg_temp.z(format('select count(value) from kv_tabellen_lesen(array[%L])',key)), length(app_state_eigen_lesen(key)->>'value'), left(app_state_eigen_spec_von(app_state_grundschluessel(key))::text,160) from k where not lb order by 5 desc limit 14;
rollback;
