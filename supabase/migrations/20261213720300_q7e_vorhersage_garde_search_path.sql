-- =============================================================================
-- Z1 Q7e (13.12.2026) : search_path VIDE pour la garde SECURITY DEFINER de F5b (z1/f5b-module-1213 @ 09a4071913,
-- 20261213710000) : public.app_state_zwilling_vorhersage_garde() était posée en « set search_path = public, pg_temp ».
-- Son corps nomme déjà chaque objet par son schéma (public.app_state_zwilling_vorhersage_wochen, et pg_catalog pour
-- current_setting, jsonb_array_elements…) : seul le search_path change ; corps, déclencheur et droits restent.
-- Numéro postérieur à 710000 (plage t6 720000–720900). Conditionnel : rien si la fonction est absente.
-- Aucune donnée lue ni écrite, aucune clé allumée, rien d'effacé.
-- ROLLBACK : supabase/rollback/20261213720300_q7e_vorhersage_garde_search_path_inverse.sql.
-- BANC : src/__tests__/q7-securite-1213/q7c-branches-1213-pglite.test.js ① ; le banc de F5b repasse avec ce fichier.
-- =============================================================================
do $q7e$
begin
  if to_regprocedure('public.app_state_zwilling_vorhersage_garde()') is not null then
    alter function public.app_state_zwilling_vorhersage_garde() set search_path = '';
  end if;
end
$q7e$;
