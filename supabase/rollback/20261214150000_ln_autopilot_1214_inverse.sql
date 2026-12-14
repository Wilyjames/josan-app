-- =============================================================================
-- INVERSE de 20261214150000_ln_autopilot_1214.sql — Z1 / AUTO-LN, 14.12.2026. JAMAIS JOUÉ D'OFFICE.
-- Ferme les portes du LN-Autopilot (plus aucun rôle n'exécute les fonctions neuves). N'EFFACE RIEN : la table
-- ln_autopilot_vorgaenge, ses lignes, les traces du Verlauf et les cloches restent telles quelles (lisibles par le service).
-- Refusé tant que la clé du domaine est AN.
-- =============================================================================
do $inv_garde$
begin
  if coalesce((select c.value ->> 'autopilot:ln_1214' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261214150000 refusé : autopilot:ln_1214 est an — éteindre la clé d''abord' using errcode = '55000';
  end if;
end
$inv_garde$;
revoke all on function public.ln_autopilot_vormerken(text, text, text, text, jsonb) from public, anon, authenticated, service_role;
revoke all on function public.ln_autopilot_ausgefuehrt(bigint, jsonb) from public, anon, authenticated, service_role;
revoke all on function public.ln_autopilot_entfallen(bigint, text) from public, anon, authenticated, service_role;
revoke all on function public.ln_autopilot_einspruch(bigint, text) from public, anon, authenticated, service_role;
revoke all on function public.ln_autopilot_heute(text) from public, anon, authenticated, service_role;
revoke all on function public.ln_autopilot_1214_an() from public, anon, authenticated, service_role;
