-- INVERSE de 20261214120200_autopilot_autonomie.sql — zwilling_autonomie_stufe de 20261213090000 à l'octet.
-- zwilling_autopilot_frei et zwilling_autopilot_projekte restent (inertes : plus aucun corps ne les appelle). Aucune ligne effacée.
create or replace function public.zwilling_autonomie_stufe(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select least(coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = p_id),
                        (select case when k.art = 'aktion' then 2 else 1 end from public.zwilling_katalog k where k.id = p_id)),
               public.zwilling_autonomie_grenze(p_id));
$$;
revoke all on function public.zwilling_autonomie_stufe(text) from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_stufe(text) to service_role;
