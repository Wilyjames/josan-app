-- =============================================================================
-- 20261216100900 · FIX-VITESSE 16.12 (audit 3, A3 ; point 6 de la mission, côté SQL) — LES LECTEURS ET ÉCRIVAINS DES
-- DOKUMENTE TRIENT EN MÉMOIRE. ÉCRITE SEULEMENT : c'est REPRISE qui l'applique (avec le contrôle de paie).
-- Fiche : docs/schalter/dokumente-work-mem-1216.md · Rapport : docs/fix-1216/rapports/FIX-VITESSE.md (point 6).
--
-- CONSTAT (audit 3, pg_stat_statements prod sur 54 jours ; NON relu ici : aucun accès base dans la session FIX-VITESSE) :
--   dokument_version_archivieren 3 524 ms en moyenne (7 994 au pire), dokumente_ketten_der_ids 1 265 (7 954),
--   dokument_lesen 1 010, dokumente_zeilen_setzen 693, dokument_setzen 613, dokumente_ketten_lesen 617,
--   dokumente_ma_koepfe_lesen 500 ; ensemble ≈ 25 Go de fichiers temporaires (tris et agrégats jsonb au-delà de
--   work_mem = 7 Mo). Le plan (EXPLAIN sans ANALYZE, en staging) reste À LIRE avant toute réécriture : nicht gelesen.
-- CE QUE POSE CETTE MIGRATION : work_mem = 16 Mo pour CES SEPT fonctions seulement (ALTER FUNCTION … SET), comme le
--   propose l'audit. Rien d'autre : aucune ligne lue ou écrite, aucun résultat changé (work_mem ne décide que si un tri
--   tient en mémoire ou déborde sur disque), aucune clé possible (un SET de fonction ne se conditionne pas) — d'où
--   l'inverse ci-dessous. Coût au pire : 16 Mo par nœud de tri par appel en cours (au lieu de 7).
-- ATTENTION : un `create or replace function` ultérieur de l'une d'elles sans clause `set work_mem` RETIRE ce réglage
--   (PostgreSQL remplace la configuration de la fonction) : le reposer dans la nouvelle définition.
-- ROLLBACK : supabase/rollback/20261216100900_dokumente_work_mem_inverse.sql (RESET work_mem, mêmes fonctions).
-- BANC : src/__tests__/fix-vitesse-1216/dokumente-work-mem-pglite.test.js
-- Aucune table de paie lue ni touchée.
-- =============================================================================

alter function public.dokument_version_archivieren(text, text, bigint) set work_mem = '16MB';
alter function public.dokumente_ketten_der_ids(text[]) set work_mem = '16MB';
alter function public.dokumente_ma_koepfe_lesen() set work_mem = '16MB';
alter function public.dokumente_ketten_lesen(text[]) set work_mem = '16MB';
alter function public.dokument_setzen(text, text, bigint) set work_mem = '16MB';
alter function public.dokumente_zeilen_setzen(text, jsonb) set work_mem = '16MB';
alter function public.dokument_lesen(text, boolean) set work_mem = '16MB';
