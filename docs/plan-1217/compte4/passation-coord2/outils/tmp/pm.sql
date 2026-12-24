create temp table if not exists zz_out(n text, ms int, info text); truncate zz_out; grant all on zz_out to authenticated;
do $$ declare u uuid; t0 timestamptz; r jsonb; fr jsonb; w text; k int; begin
 select a.id into u from auth.users a join public.profiles p on p.id=a.id where p.rolle='einsatzleiter' limit 1;
 foreach k in array array[100,400,1000] loop
  select jsonb_agg(jsonb_build_object('maId',m.id,'datum',to_char(d,'YYYY-MM-DD'))) into fr from (select m.id, d from (select distinct ma_id::text as id from public.schicht_zeilen where ma_id is not null limit 80) m cross join generate_series(current_date, current_date+27, interval '1 day') d limit k) m;
  perform set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated','aud','authenticated')::text, true);
  set local role authenticated; t0 := clock_timestamp();
  begin r := public.planbar_medizinisch(fr); w := 'Antworten '||jsonb_array_length(r); exception when others then w := left(sqlerrm,110); end;
  reset role; insert into zz_out values(k||' Fragen', (extract(epoch from clock_timestamp()-t0)*1000)::int, w);
 end loop; end $$; select * from zz_out;
