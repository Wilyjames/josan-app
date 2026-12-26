create or replace function pg_temp.z(q text, n int default 9) returns text language plpgsql as $$ declare t timestamptz; m numeric[]:='{}'; begin for i in 1..n loop t:=clock_timestamp(); execute q; m:=m||(extract(epoch from clock_timestamp()-t)*1000)::numeric; end loop; return round((select percentile_cont(0.5) within group(order by v) from unnest(m[2:]) v)::numeric,2)::text; end $$;
select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,false);
select x.key, (pg_temp.z(format('select count(value) from public.kv_zeilen_lesen(array[%L])',x.key))) ms_zeilen,
 pg_temp.z(format('select sum(length(daten::text)) from public.kv_zeilen where schluessel=%L',x.key)) nur_text,
 pg_temp.z(format('select max(md5(daten::text)) from public.kv_zeilen where schluessel=%L',x.key)) text_md5,
 pg_temp.z(format('select max(value||'''') from public.app_state where key=%L',x.key)) blob,
 (select count(*) from kv_zeilen z where z.schluessel=x.key) n, octet_length(x.value) len, r.quelle, r.grund
 from app_state x, lateral kv_zeilen_lesen(array[x.key]) r where x.key in ('state:dokumente','state:msgs','state:zeitbefunde','state:fuelreq','state:antraege','state:ln','app:stammdaten','state:conf');
