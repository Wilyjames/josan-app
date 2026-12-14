-- =============================================================================
-- 20261214120200 · Z1 AUTO-1214 (14.12.2026) — L'AUTONOMIE DU ZWILLING, ACTION PAR ACTION (point 4, concept §14).
-- =============================================================================
-- Sous la clé maîtresse zwilling:autopilot_1214 (20261214120000) ; AUS = le corps d'hier (20261213090000) à l'octet.
-- CE QUE POSE CETTE MIGRATION (additive ; aucune table, aucune donnée, aucun droit nouveau) :
--  ① public.zwilling_autopilot_frei(text) — une ligne du catalogue que l'autopilote rend autonome : art « aktion », hors
--     module lohn, sans ancre de paie (lohn_ist_abweichung, monat_nicht_abschliessbar, lohn_abrechnung_ungesehen,
--     abwesenheit_offen — la liste de zwilling_autonomie_grenze), et PAS une ligne de la propriétaire (herkunft
--     « inhaberin » = eig dans KATALOG-1213 : on ne la change pas sans elle ; elle garde le niveau qu'elle a posé).
--  ② public.zwilling_autonomie_stufe(text) — le corps d'hier, et sous la clé, pour une ligne ① : au moins 4 (« exécute seul
--     dans des limites fixées », §14) ; un niveau déjà plus haut (5) est gardé. Le plafond Geld (3) ne bride plus ces lignes
--     sous la clé (ordre du 14.12 : tout sauf la paie). zwilling_eine_hand_netz lit ce niveau : le Netz agit seul pour elles.
--  zwilling_autonomie_grenze n'est PAS touchée : les gestes de réglage (setzen, Stufe 5) gardent leurs bornes d'hier.
-- Paie : module lohn = 1, ancres de paie = 2, comme hier, toujours. Aucun DELETE.
-- INVERSE : supabase/rollback/20261214120200_autopilot_autonomie_inverse.sql (corps de 20261213090000 à l'octet).
-- =============================================================================

create or replace function public.zwilling_autopilot_frei(p_id text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select k.art = 'aktion' and k.modul <> 'lohn' and k.herkunft <> 'inhaberin'
                      and not exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                                       and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen'))
                     from public.zwilling_katalog k where k.id = p_id), false);
$$;
revoke all on function public.zwilling_autopilot_frei(text) from public, anon, authenticated;
grant execute on function public.zwilling_autopilot_frei(text) to service_role;

create or replace function public.zwilling_autonomie_stufe(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case when public.zwilling_autopilot_tx() and public.zwilling_autopilot_frei(p_id)   -- AUTO-1214 (14.12) : sous la clé maîtresse (hier : —)
    then greatest(4, least(coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = p_id),
                                    (select case when k.art = 'aktion' then 2 else 1 end from public.zwilling_katalog k where k.id = p_id)),
                           public.zwilling_autonomie_grenze(p_id)))
    else least(coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = p_id),
                        (select case when k.art = 'aktion' then 2 else 1 end from public.zwilling_katalog k where k.id = p_id)),
               public.zwilling_autonomie_grenze(p_id)) end;
$$;
revoke all on function public.zwilling_autonomie_stufe(text) from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_stufe(text) to service_role;
