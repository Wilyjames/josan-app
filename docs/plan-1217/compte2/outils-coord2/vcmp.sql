create temp table if not exists v_out(k text, fn text, ms int, h text); grant all on v_out to authenticated;
do $$ declare u uuid; r jsonb; t0 timestamptz; fn text; i int;
begin
  select x into u from (select id x from auth.users) a where 'chefin' = any(public.zwilling_konto_profile(a.x)) limit 1;
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role','authenticated')::text, true);
  perform set_config('role','authenticated', true);
  for i in 1..3 loop
  foreach fn in array array['zwilling_selbststaendigkeit_lesen','zwilling_autonomie_einheitlich'] loop
    t0 := clock_timestamp(); execute format('select to_jsonb(public.%I())', fn) into r;
    insert into v_out values (coalesce((select value->>'perf:zwilling_satz_1221' from public.app_config where key='read_from'),'aus'), fn, extract(milliseconds from clock_timestamp()-t0)::int, md5(r::text));
  end loop; end loop;
end $$;
select k, fn, min(ms) ms_min, max(ms) ms_max, string_agg(distinct h, ',') h from v_out group by 1,2 order by 2,1;
