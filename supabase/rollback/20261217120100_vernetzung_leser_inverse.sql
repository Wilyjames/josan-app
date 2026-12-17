-- Inverse de 20261217120100_vernetzung_leser.sql (VERNETZUNG V2) : remet les deux lecteurs à leur corps d'aujourd'hui, puis retire
-- vernetzung_leser_an. Aucune table, aucune donnée.
create or replace function public.zwilling_autonomie_darf(p_id text, p_noetig int)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.zwilling_regler_an() and p_noetig between 1 and 4 and coalesce(public.zwilling_autonomie_stufe(p_id), 0) >= p_noetig;
$$;
revoke all on function public.zwilling_autonomie_darf(text, int) from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_darf(text, int) to service_role;

create or replace function public.autopilot_darf(p_domaene text, p_noetig int)
returns boolean language sql stable security definer set search_path = '' as $$
  select case when p_noetig is null or p_noetig < 1 or p_noetig > 5 or public.autopilot_bereich(p_domaene) is null then false
    else coalesce((select (c.value ->> 'zwilling:autopilot_1214') = 'an'
                      and (p_domaene = 'netz' or (c.value ->> ('autopilot:' || p_domaene || '_1214')) = 'an')
                     from public.app_config c where c.key = 'read_from'), false)
         and coalesce(public.autopilot_stufe(p_domaene), 0) >= p_noetig end;
$$;
revoke all on function public.autopilot_darf(text, int) from public, anon, authenticated;
grant execute on function public.autopilot_darf(text, int) to service_role;

drop function if exists public.vernetzung_leser_an();
