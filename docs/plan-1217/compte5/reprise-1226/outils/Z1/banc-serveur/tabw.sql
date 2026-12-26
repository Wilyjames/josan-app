begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true); set local role authenticated;
\timing on
\o /dev/null
\set k 'array[''state:msgs'',''state:zeitbefunde'',''state:fuelreq'',''state:antraege'',''state:conf'',''state:dispomsgs'',''state:ln'',''state:qualis'']'
select octet_length(coalesce(json_agg(x),'[]')::varchar) from (select * from kv_tabellen_lesen(:k)) x;
select octet_length(coalesce(json_agg(x),'[]')::varchar) from (select * from kv_tabellen_lesen(:k)) x;
select count(value) from (select * from kv_tabellen_lesen(:k)) x;
select octet_length(coalesce(json_agg(x),'[]')::varchar) from (select * from kv_zeilen_lesen(:k)) x;
select octet_length(coalesce(json_agg(x),'[]')::varchar) from (select * from kv_zeilen_lesen(:k)) x;
select count(value) from (select * from kv_zeilen_lesen(:k)) x;
select octet_length(coalesce(json_agg(x),'[]')::varchar) from (select key,value,version from app_state where key=any(:k)) x;
select sum(length(value||'')) from app_state where key=any(:k);
