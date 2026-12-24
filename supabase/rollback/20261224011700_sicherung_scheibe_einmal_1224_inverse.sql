-- INVERSE de 20261224011700_sicherung_scheibe_einmal_1224 : la tranche redevient celle de 20261224005900, à la lettre (la liste des morceaux calculée deux fois). Droits inchangés. Rejouable.
create or replace function public.sicherung_export_scheibe(p_tabelle text, p_nach tid, p_grenze int)
returns table (zeilen text, n int, bytes bigint, letzter tid, fertig boolean)
language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $$
declare c tid; x text; teile text[] := '{}'; b bigint := 0; v_rel oid;
begin
  select e.rel into v_rel from public.sicherung_export_stuecke() e where e.stueck = p_tabelle or e.tabelle = p_tabelle
   order by (e.stueck = p_tabelle) desc limit 1;
  if p_tabelle is null or v_rel is null then
    raise exception 'T18: Tabelle nicht im Export' using errcode = '42501';
  end if;
  if p_nach is null or p_grenze is null or p_grenze < 1 then
    raise exception 'T18: Scheibe ungültig (nach, grenze)' using errcode = '22023';
  end if;
  if (select count(*) from public.sicherung_export_stuecke() e where e.tabelle = p_tabelle) > 1 then
    raise exception 'T18: % hat mehrere Stücke, jedes einzeln lesen', p_tabelle using errcode = '22023';
  end if;
  letzter := p_nach; fertig := true;
  for c in execute format('select t.ctid from %s t where t.ctid > $1 order by t.ctid', v_rel::regclass) using p_nach loop
    execute format('select to_jsonb(t)::text from %s t where t.ctid = $1', v_rel::regclass) into x using c;
    if cardinality(teile) > 0 and b + octet_length(x) + 1 > p_grenze then
      fertig := false;
      exit;
    end if;
    teile := teile || x;
    b := b + octet_length(x) + case when cardinality(teile) > 1 then 1 else 0 end;
    letzter := c;
  end loop;
  zeilen := array_to_string(teile, chr(10)); n := cardinality(teile); bytes := b;
  return next;
end $$;
