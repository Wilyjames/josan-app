create temp table if not exists smoke_out(n text, ok boolean, ms int, info text); grant all on smoke_out to authenticated;
do $$ declare u uuid; r jsonb; t0 timestamptz; fn text;
begin
  select x into u from (select id x from auth.users) a where 'chefin' = any(public.zwilling_konto_profile(a.x)) limit 1;
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role','authenticated')::text, true);
  perform set_config('role','authenticated', true);
  foreach fn in array array['zwilling_regler_lesen','zwilling_selbststaendigkeit_lesen','netz_automatik_heute','meine_vertretung_rechte'] loop
    begin t0 := clock_timestamp(); execute format('select to_jsonb(public.%I())', fn) into r;
      insert into smoke_out values (fn, true, extract(milliseconds from clock_timestamp()-t0)::int, left(coalesce(r::text,'null'),80));
    exception when others then insert into smoke_out values (fn, false, 0, left(sqlerrm,150)); end;
  end loop;
  perform set_config('role','postgres', true);
end $$;
select * from smoke_out;
