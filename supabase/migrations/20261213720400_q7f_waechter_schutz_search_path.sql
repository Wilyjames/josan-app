-- =============================================================================
-- Z1 Q7f (13.12.2026) : search_path VIDE pour la garde SECURITY DEFINER des cloches public.notifications_waechter_schutz(),
-- redéfinie par N1 20261213696100 (z1/n1-reseau-1213 @ 1d44746426) avec le réglage d'origine (20261113433298) :
-- « set search_path = public, pg_temp ». Son corps nomme déjà chaque objet par son schéma (auth.uid(), public.app_config,
-- public.waechter_glocke_recht, public.authorize) : seul le search_path change ; corps, déclencheur, droits restent.
-- Numéro postérieur à 696100 (plage t6 720000–720900). Conditionnel : rien si la fonction est absente.
-- Aucune donnée lue ni écrite, aucune clé allumée, rien d'effacé.
-- ROLLBACK : supabase/rollback/20261213720400_q7f_waechter_schutz_search_path_inverse.sql.
-- BANC : src/__tests__/q7-securite-1213/q7c-branches-1213-pglite.test.js ① ; le banc de N1 (UK-09) repasse avec ce fichier.
-- =============================================================================
do $q7f$
begin
  if to_regprocedure('public.notifications_waechter_schutz()') is not null then
    alter function public.notifications_waechter_schutz() set search_path = '';
  end if;
end
$q7f$;
