create temp table if not exists _g3 (id text, profile int, konten int);
do $x$
declare z jsonb; v_id uuid;
begin
  select id into v_id from public.profiles where drole in ('chefin') and coalesce(aktiv,true) and role='disposition' order by id limit 1;
  perform set_config('request.jwt.claims', json_build_object('sub', v_id, 'role','authenticated')::text, true);
  for z in (select public.zwilling_glocke_ziele(array_agg(id)) from (select distinct a.katalog_id id, (row_number() over (order by a.katalog_id))/150 g from (select distinct katalog_id from public.zwilling_anker where art='glocke' and sicher) a) t group by g) loop
    insert into _g3 select k, jsonb_array_length(v->'profile'), jsonb_array_length(coalesce(v->'konten','[]')) from jsonb_each(z) e(k,v);
  end loop;
end $x$;
select count(*) zeilen, sum(profile) profile, sum(konten) konten, count(*) filter (where konten=0) ohne_konto, count(*) filter (where konten=1) eins, md5(string_agg(id||':'||profile||':'||konten,'|' order by id)) m from _g3;
