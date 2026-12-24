do $x$
declare r record; v text := ''; j jsonb; t0 timestamptz; ms int; h date := (now() at time zone 'Europe/Berlin')::date;
begin
  for r in select 'mitarbeiter' as wer, (select p.id from public.profiles p where coalesce(p.aktiv, true) and p.drole is null order by p.id limit 1) as id
     union all select coalesce(p.drole,'-'), min(p.id::text)::uuid from public.profiles p where coalesce(p.aktiv, true) and p.drole in ('chefin','lohn','qm','einsatzleiter') group by 1
  loop
    perform set_config('request.jwt.claims', json_build_object('sub', r.id, 'role', 'authenticated')::text, true);
    begin t0 := clock_timestamp(); j := to_jsonb(public.tagesbericht_vertretungsplan(h - 7, h + 28)); ms := extract(epoch from clock_timestamp() - t0) * 1000; v := v || r.wer || ' vertretungsplan ' || md5(j::text) || ' ' || length(j::text) || ' ' || ms || 'ms; ';
    exception when others then v := v || r.wer || ' vertretungsplan FEHLER ' || sqlstate || '; '; end;
    begin t0 := clock_timestamp(); j := to_jsonb(public.zwilling_autonomie_lesen()); ms := extract(epoch from clock_timestamp() - t0) * 1000; v := v || r.wer || ' autonomie ' || md5(j::text) || ' ' || length(j::text) || ' ' || ms || 'ms; ';
    exception when others then v := v || r.wer || ' autonomie FEHLER ' || sqlstate || '; '; end;
  end loop;
  perform set_config('josan.probe', v, true);
end $x$;
select current_setting('josan.probe') as p
