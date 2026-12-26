begin; select set_config('request.jwt.claims','{"role":"service_role"}',true);
-- tailles proches de la production ; écrit par app_state, les miroirs suivent
\set ON_ERROR_STOP on
create or replace function pg_temp.tx(i int, n int) returns text language sql as $$ select string_agg(md5((i*1000+g)::text),' ') from generate_series(1,greatest(1,n/33)) g $$;
create or replace function pg_temp.setz(k text, v jsonb) returns void language plpgsql as $$ declare x bigint; begin select version into x from app_state where key=k; if found then update app_state set value=v::text, version=version+1 where key=k; else insert into app_state(key,value,version) values(k,v::text,1); end if; end $$;
select pg_temp.setz('state:msgs',(select jsonb_agg(jsonb_build_object('id','m-'||i,'von','ma-'||(i%60),'an','dispo','text',pg_temp.tx(i,330),'ts','2026-10-27T08:00:00Z')) from generate_series(1,3600) i));
select pg_temp.setz('state:zeitbefunde',(select jsonb_object_agg('b-'||i,jsonb_build_object('id','b-'||i,'art','x','grund',pg_temp.tx(i,200),'n',i,'liste',jsonb_build_array(1,2,i))) from generate_series(1,1500) i));
select pg_temp.setz('state:fuelreq',(select jsonb_build_object('anfragen',(select jsonb_agg(jsonb_build_object('id','a-'||i,'maId','ma-'||(i%60),'text',pg_temp.tx(i,200),'betrag',i)) from generate_series(1,700) i),'transaktionen',(select jsonb_agg(jsonb_build_object('id','t-'||i,'text',pg_temp.tx(i,200),'betrag',i)) from generate_series(1,700) i),'belege','[]'::jsonb,'konten',(select jsonb_object_agg('ma-'||i,jsonb_build_object('stand',i)) from generate_series(1,60) i),'verbrauchRegeln','{"a":1}'::jsonb)));
select pg_temp.setz('state:antraege',(select jsonb_agg(jsonb_build_object('id','an-'||i,'maId','ma-'||(i%60),'art','urlaub','text',pg_temp.tx(i,300),'von','2026-10-27','bis','2026-10-28')) from generate_series(1,500) i));
select pg_temp.setz('state:conf',(select jsonb_object_agg('2026-W'||i||'#ma-'||j,jsonb_build_object('am','2026-10-27T08:00:00Z','s','ja')) from generate_series(1,50) i, generate_series(1,40) j));
select pg_temp.setz('state:dispomsgs',(select jsonb_agg(jsonb_build_object('id','d-'||i,'von','dispo','an','ma-'||(i%60),'text',pg_temp.tx(i,300),'ts','2026-10-27T08:00:00Z')) from generate_series(1,300) i));
select pg_temp.setz('state:ln',(select jsonb_object_agg('ln-'||i,jsonb_build_object('id','ln-'||i,'text',pg_temp.tx(i,400),'summe',i)) from generate_series(1,300) i));
select pg_temp.setz('state:qualis',(select jsonb_object_agg('ma-'||i,jsonb_build_array('a','b',pg_temp.tx(i,60))) from generate_series(1,125) i));
commit; vacuum analyze;
