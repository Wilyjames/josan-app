-- =============================================================================
-- INVERSE de 20261214170000_autopilot_ressourcen_1214 (Z1 / AUTO-RES, 14.12.2026). JAMAIS JOUÉ D'OFFICE.
-- Retire les fonctions neuves (aucun corps existant n'avait été redéfini : rien à rendre). La table
-- ressourcen_autopilot_1214_aktionen et ses lignes sont GARDÉES (aucun effacement), sa classe aussi ; sans fonction,
-- personne n'y entre (RLS sans policy, tout révoqué pour public/anon/authenticated).
-- Refuse (55000) tant qu'une des deux clés est encore « an ».
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'autopilot:ressourcen_1214' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'autopilot:ressourcen_1214 est encore an : l''éteindre avant l''inverse' using errcode = '55000';
  end if;
end
$inv$;
drop function if exists public.ressourcen_autopilot_1214_heute();
drop function if exists public.ressourcen_autopilot_1214_hinfaellig(uuid, text);
drop function if exists public.ressourcen_autopilot_1214_widersprechen(uuid, text);
drop function if exists public.ressourcen_autopilot_1214_ausgefuehrt(uuid);
drop function if exists public.ressourcen_autopilot_1214_schliessen(uuid, text, text);
drop function if exists public.ressourcen_autopilot_1214_beanspruchen(text, text, text, int, text, text, text);
drop function if exists public.ressourcen_autopilot_1214_darf(text);
drop function if exists public.ressourcen_autopilot_1214_an();
