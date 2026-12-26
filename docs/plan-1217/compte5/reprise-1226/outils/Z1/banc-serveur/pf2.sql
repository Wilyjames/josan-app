\pset format unaligned
\pset tuples_only on
do $$ declare r jsonb; v jsonb; q text; x text; t timestamptz; sp jsonb;
begin
 select value::jsonb into v from app_state where key='state:antraege'; sp:=app_state_eigen_spec_von('state:antraege');
 for r in select e from jsonb_array_elements(sp->'ohne') e loop
  r:=r||'{"lesen":true}';
  if app_state_eigen_lesen_mergebar(r->'pfade',r) then
   t:=clock_timestamp(); q:='select '||app_state_eigen_lesen_sql(r->'pfade','$1',r,1);
   raise notice 'bau % ms, länge %, pfade %', extract(epoch from clock_timestamp()-t)*1000, length(q), jsonb_array_length(r->'pfade');
   for x in execute 'explain (analyze,timing off,costs off,summary) '||q using v,'{abc}'::text[],r loop if x ~ 'Time' then raise notice '%',x; end if; end loop;
  else raise notice 'nicht mergebar % %', r->'pfade',r->'recht'; end if;
 end loop; end $$;
