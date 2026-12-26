select count(*) from pg_proc where prosrc like '%read_from%';
select pg_column_size(value) disk, pg_column_compression(value) komp, length(value::text) text, attstorage, attcompression from app_config, pg_attribute where key='read_from' and attrelid='app_config'::regclass and attname='value';
create temp table t_e(v jsonb storage external); insert into t_e select value||'{}' from app_config where key='read_from';
create temp table t_l(v jsonb compression lz4);  insert into t_l select value||'{}' from app_config where key='read_from';
create temp table t_p(v jsonb compression pglz);  insert into t_p select value||'{}' from app_config where key='read_from';
select pg_column_size(v), pg_column_compression(v) from t_l union all select pg_column_size(v), pg_column_compression(v) from t_e;
do $$ declare t0 timestamptz; x text; n int:=5000; q text; begin
 foreach q in array array['app_config','t_p','t_l','t_e'] loop for r in 1..2 loop t0:=clock_timestamp();
 for i in 1..n loop execute format('select %s from %s %s', case when q='app_config' then 'value->>''zz''' else 'v->>''zz''' end, q, case when q='app_config' then 'where key=''read_from''' else '' end) into x; end loop;
 raise notice '% % µs', q, round((extract(epoch from clock_timestamp()-t0)*1e6/n)::numeric,1); end loop; end loop;
 t0:=clock_timestamp(); for i in 1..n loop execute 'select key from app_config where key=''read_from''' into x; end loop; raise notice 'ohne wert % µs', round((extract(epoch from clock_timestamp()-t0)*1e6/n)::numeric,1);
end $$;
