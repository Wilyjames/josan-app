-- =============================================================================
-- M9 01.12.2026 · POLICIES INITPLAN (décision M3, train64) — LA FONCTION STABLE
-- JUGÉE UNE FOIS PAR REQUÊTE, PLUS UNE FOIS PAR LIGNE (3 policies).
-- =============================================================================
-- CONSTAT (rouges-base-5, banc s-index-03) : 20261111425100 a enveloppé les 22
--  policies qui appelaient une fonction STABLE sans argument de ligne À NU.
--  Trois policies posées APRÈS elle ont réintroduit la forme nue :
--   - client_fehler_zaehler_buero_lesen (20261130040000) : authorize('config.write') ;
--   - kbs_select (20261127140000) : authorize(…) ×2 et kraftstoff_beleg_stv_eigene_ids() ;
--   - kba_select (20261128180000) : authorize(…) ×2 et kraftstoff_beleg_abl_eigene_ids().
--  PostgreSQL rappelle alors la fonction pour CHAQUE ligne lue.
-- CE QUE FAIT LA MIGRATION : ALTER POLICY, même prédicat, chaque appel sans
--  argument de ligne placé dans un sous-select scalaire « (select f()) » (InitPlan,
--  une fois par requête). Les fonctions pures à argument de ligne
--  (kraftstoff_beleg_*_ist_eigen(mitarbeiter_id, …), IMMUTABLE) restent telles quelles.
--  Rôles, commande, nom : inchangés (ALTER POLICY ne change que USING).
-- CE QUI NE CHANGE PAS : aucun droit donné ni retiré, aucune fonction, aucune
--  donnée, aucune clé. Banc de parité : mêmes lignes vues, par compte et par table.
-- REJOUABLE : les trois ALTER posent le même texte.
-- POSE : catalogue seul, pas de réécriture de table.
-- RETOUR : supabase/rollback/20261201003800_policies_initplan_1201_inverse.sql
--  (jamais joué d'office).
-- =============================================================================

alter policy client_fehler_zaehler_buero_lesen on public.client_fehler_zaehler
  using ((select public.authorize('config.write')));

alter policy kbs_select on public.kraftstoff_beleg_stellvertretend
  using ((select public.authorize('kraftstoff.bearbeiten')) or (select public.authorize('sonder.vollzugriff'))
         or public.kraftstoff_beleg_stv_ist_eigen(mitarbeiter_id, (select public.kraftstoff_beleg_stv_eigene_ids())));

alter policy kba_select on public.kraftstoff_beleg_ablehnung
  using ((select public.authorize('kraftstoff.bearbeiten')) or (select public.authorize('sonder.vollzugriff'))
         or public.kraftstoff_beleg_abl_ist_eigen(mitarbeiter_id, (select public.kraftstoff_beleg_abl_eigene_ids())));
