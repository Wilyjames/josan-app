-- =============================================================================
-- INVERSE de 20261223030100_v2_erinnerungen_wie_produktion_1224 : le texte de 20261223030000. NE PAS JOUER EN PRODUCTION.
-- =============================================================================
do $tausch$
begin
  if to_regprocedure('public.v2_erinnerungen_zurueckgezogen(date,date)') is not null and pg_get_function_result('public.v2_erinnerungen_zurueckgezogen(date,date)'::regprocedure) not like '%typ text%' then return; end if;
  drop function if exists public.v2_erinnerungen_zurueckgezogen(date,date);   -- d'autres colonnes de résultat : « create or replace » ne le permet pas
  execute $srv2$
create or replace function public.v2_erinnerungen_zurueckgezogen(p_von date, p_bis date)
returns table (tag date, anzahl integer) language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or public.zwilling_regler_leitung(auth.uid()) is null then
    raise exception 'Nur für die Leitung' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 366 then
    raise exception 'Zeitraum ungültig' using errcode = '22023';
  end if;
  return query
    select (n.zurueckgezogen_am at time zone 'Europe/Berlin')::date, count(*)::integer
      from public.notifications n
     where n.zurueckgezogen_am >= (p_von::timestamp at time zone 'Europe/Berlin')
       and n.zurueckgezogen_am < ((p_bis + 1)::timestamp at time zone 'Europe/Berlin')
       and n.typ like '%erinner%' and n.typ !~* '(lohn|gehalt|vorschuss)'
     group by 1 order by 1;
end $$;
revoke all on function public.v2_erinnerungen_zurueckgezogen(date, date) from public, anon;
grant execute on function public.v2_erinnerungen_zurueckgezogen(date, date) to authenticated;
$srv2$;
end
$tausch$;
