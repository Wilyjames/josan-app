do $x$ declare r record; a boolean; z text := ''; begin
 for r in select p.id, p.role, coalesce(p.drole,'-') d from public.profiles p where p.aktiv is not false and ((p.role='mitarbeiter' and p.drole is null) or p.drole in ('chefin','einsatzleiter')) order by p.role, p.drole nulls first, p.id limit 40 loop
  if position(r.role||'/'||r.d in z) > 0 then continue; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', r.id, 'role','authenticated')::text, true);
  set local role authenticated; select public.plan_da() into a; reset role;
  z := z || r.role||'/'||r.d||'='||coalesce(a::text,'null')||' ';
 end loop; perform set_config('josan.z', z, false); end $x$;
select current_setting('josan.z') as plan_da;
