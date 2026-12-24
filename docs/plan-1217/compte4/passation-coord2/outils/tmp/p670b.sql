do $x$
declare r record; v jsonb := '[]'; j jsonb; w text[]; st text[]; t0 timestamptz; ms1 numeric; ms2 numeric; m1 text; m2 text; m3 text; m4 text; i int := 0; k int; f3 int;
begin
  select array_agg(key order by key) into w from (select key from public.app_state where key like 'plan:week:%' order by right(key,2) desc, substr(key,17,2) desc, key desc limit 26) q;
  select array_agg(key order by key) into st from public.app_state where key like 'state:%' and key <> 'state:dokumente' and length(value::text) < 3000000;
  for r in (select 'ma' wer, id from public.profiles where coalesce(aktiv,true) and drole is null and role='mitarbeiter' order by md5(id::text) limit 10)
     union all (select 'buero' wer, min(id::text)::uuid from public.profiles where coalesce(aktiv,true) and role='disposition' and drole in ('chefin','lohn','lnb','teamleiter') group by drole)
  loop
    i := i + 1;
    perform set_config('request.jwt.claims', json_build_object('sub', r.id, 'role', 'authenticated')::text, true);
    begin t0 := clock_timestamp(); j := public.app_state_eigen_viele_lesen(w); ms1 := round(extract(epoch from clock_timestamp()-t0)*1000); m1 := left(md5(j::text),10);
    exception when others then m1 := 'F'||sqlstate; ms1 := null; end;
    m2 := ''; ms2 := 0; for k in 0..(cardinality(st)-1)/12 loop
      begin t0 := clock_timestamp(); select jsonb_agg(to_jsonb(x) order by x.key) into j from public.kv_tabellen_lesen(st[k*12+1:k*12+12]) x; ms2 := ms2 + round(extract(epoch from clock_timestamp()-t0)*1000); m2 := md5(m2||coalesce(j,'null')::text);
      exception when others then m2 := md5(m2||'F'||sqlstate); end; end loop; m2 := left(m2,10);
    m3 := ''; f3 := 0; for k in 0..(cardinality(st)-1)/12 loop
      begin j := public.app_state_eigen_viele_lesen(st[k*12+1:k*12+12]); m3 := md5(m3||coalesce(j,'null')::text); exception when others then m3 := md5(m3||'F'||sqlstate); f3 := f3+1; end; end loop; m3 := left(m3,10)||'/'||f3;
    begin m4 := left(md5(coalesce(public.app_state_ma_sitzung()::text,'-')||coalesce(public.app_state_eigene_ids()::text,'-')||coalesce(public.app_state_eigener_name(),'-')||coalesce((select a::text from public.app_state_ma_akte() a),'-')),10); exception when others then m4 := 'F'||sqlstate; end;
    v := v || jsonb_build_object('n', i, 'w', r.wer, 'wochen', m1, 'ms', ms1, 'kv', m2, 'ms2', ms2, 'state', m3, 'ich', m4);
  end loop;
  perform set_config('josan.probe', jsonb_build_object('wochen', cardinality(w), 'state', cardinality(st), 'zeilen', v)::text, true);
end $x$;
select current_setting('josan.probe') as p
