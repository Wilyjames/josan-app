create or replace function public.v2_erinnerungen_zurueckgezogen(p_von date, p_bis date)
returns table(tag text, typ text, anzahl integer)
language plpgsql stable security definer set search_path to ''
as $function$
begin
  if not public.hat_recht('ansicht.plan') then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 62 then raise exception 'Zeitraum ungültig' using errcode = '22023'; end if;
  return query
    select to_char((n.zurueckgezogen_am at time zone 'Europe/Berlin')::date, 'YYYY-MM-DD') as tag,
           n.typ::text as typ, count(*)::integer as anzahl
      from public.notifications n
     where n.zurueckgezogen_am is not null
       and (n.zurueckgezogen_am at time zone 'Europe/Berlin')::date between p_von and p_bis
       and coalesce(n.typ,'') !~* '(lohn|abwesen|krank|urlaub|gesund)'
     group by 1, 2
     order by 1, 2;
end;
$function$;
revoke all on function public.v2_erinnerungen_zurueckgezogen(date, date) from public, anon;
grant execute on function public.v2_erinnerungen_zurueckgezogen(date, date) to authenticated;
