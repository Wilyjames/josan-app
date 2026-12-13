-- =============================================================================
-- 20261213650000 · Q7b — CONTRE-AUDIT DES MIGRATIONS DU 13.12 : search_path VIDE pour les deux fonctions SECURITY DEFINER
-- de 20261213600400_n1_client_fehler_meldung (Z1, 13.12.2026).
-- Banc : src/__tests__/q7-securite-1213/q7b-migrationen-1213-pglite.test.js. Rapport : docs/z1-rapports/q7-securite-1213.md.
-- Inverse : supabase/rollback/20261213650000_q7b_client_fehler_search_path_inverse.sql (rend « public, pg_temp »).
--
-- client_fehler_zaehlen(jsonb) et client_fehler_meldungen(int) s'exécutent avec les droits de leur propriétaire
-- (security definer) sous « search_path = public, pg_temp ». Leurs corps nomment déjà chaque objet par son schéma
-- (public.client_fehler_zaehler, public.authorize, public.client_fehler_ziel_pruefen, …) : un search_path vide ne change
-- rien à ce qu'elles font, et plus aucun nom non qualifié ne peut être résolu ailleurs (même règle que les fonctions
-- Zwilling du jour, toutes en search_path = ''). Corps, droits (execute : authenticated, service_role), entrée et
-- sortie : inchangés. Aucune clé, aucune donnée touchée.
-- =============================================================================
alter function public.client_fehler_zaehlen(jsonb) set search_path = '';
alter function public.client_fehler_meldungen(int) set search_path = '';
