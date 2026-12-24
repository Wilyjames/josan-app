do $x$
declare r record; v text := ''; j jsonb;
begin
  for r in select 'mitarbeiter' as wer, (select p.id from public.profiles p where coalesce(p.aktiv, true) and p.drole is null order by p.id limit 1) as id
     union all select coalesce(p.drole,'-'), min(p.id::text)::uuid from public.profiles p where coalesce(p.aktiv, true) and p.drole in ('chefin','lohn','qm','verwaltung') group by 1
  loop
    perform set_config('request.jwt.claims', json_build_object('sub', r.id, 'role', 'authenticated')::text, true);
    begin j := public.zwilling_eine_hand_lesen(); v := v || r.wer || ' eine_hand ' || md5(j::text) || ' ' || length(j::text) || '; ';
    exception when others then v := v || r.wer || ' eine_hand FEHLER ' || sqlstate || '; '; end;
    begin j := to_jsonb(public.zwilling_auftraege_lesen(null)); v := v || r.wer || ' auftraege ' || md5(j::text) || ' ' || length(j::text) || '; ';
    exception when others then v := v || r.wer || ' auftraege FEHLER ' || sqlstate || '; '; end;
  end loop;
  perform set_config('josan.probe', v, true);
end $x$;
select current_setting('josan.probe') as p
