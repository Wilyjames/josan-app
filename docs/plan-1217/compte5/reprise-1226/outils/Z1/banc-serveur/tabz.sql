create or replace function pg_temp.zeit(ks text[], n int) returns table(was text, ms numeric, q text, len int) language plpgsql as $$
declare k text; t timestamptz; i int; r record; m numeric[]; begin
 foreach k in array ks||array['ALLE','KV'] loop m:='{}';
  for i in 1..n loop t:=clock_timestamp();
   if k='KV' then select 'app_state' quelle, sum(octet_length(x.value)) l into r from kv_zeilen_lesen(ks) x;
   else select string_agg(x.quelle||coalesce(':'||x.abweichung,''),',') quelle, sum(octet_length(x.value)) l into r from kv_tabellen_lesen(case when k='ALLE' then ks else array[k] end) x; end if;
   m:=m||(extract(epoch from clock_timestamp()-t)*1000)::numeric; end loop;
  was:=k; ms:=round((select percentile_cont(0.5) within group(order by v) from unnest(m[2:]) v)::numeric,2); q:=left(r.quelle,60); len:=r.l; return next; end loop; end $$;
begin; select set_config('request.jwt.claims',json_build_object('sub',(select id from profiles where drole='chefin' limit 1),'role','authenticated')::text,true); set local role authenticated;
select * from pg_temp.zeit(array['state:msgs','state:zeitbefunde','state:fuelreq','state:antraege','state:conf','state:dispomsgs','state:ln','state:qualis','state:wa','state:ist'],9);
commit;
