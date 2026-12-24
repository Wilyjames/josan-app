create temp table if not exists _g (p text, konten int, ziele int, typ text);
do $x$
declare r record; z jsonb; v_id uuid;
begin
  select id into v_id from public.profiles where drole in ('chefin','master') and coalesce(aktiv,true) and role='disposition' order by drole limit 1;
  perform set_config('request.jwt.claims', json_build_object('sub', v_id, 'role','authenticated')::text, true);
  for r in (select distinct profil p from public.zwilling_vertretung union select unnest(array['master','chefin','einsatzleiter','lohn'])) loop
    z := public.zwilling_glocke_ziele(array[r.p]);
    insert into _g select r.p, (select count(*) from public.profiles x where x.drole=r.p and coalesce(x.aktiv,true) and x.role='disposition'),
      case jsonb_typeof(z) when 'array' then jsonb_array_length(z) when 'object' then (select count(*) from jsonb_object_keys(z)) end, jsonb_typeof(z);
  end loop;
end $x$;
select jsonb_agg(p||':'||konten||'>'||coalesce(ziele::text,'-')||case typ when 'object' then 'o' else '' end order by p) from _g;
