-- =============================================================================
-- 20261111419120 · REVUE papierkorb (11.11.2026, M1.r27) — PK-13, lenteur.
--
-- AVANT : la policy `papierkorb_lesen` (20261031123500) vaut
--   `using (public.papierkorb_darf_lesen(domaene))`. La fonction est SECURITY
--   DEFINER : Postgres ne l'inline pas, elle est appelée À CHAQUE LIGNE, et
--   chaque appel refait 1 à 3 `authorize()`. Mesure PGlite (4000 lignes, 5
--   tours, médiane) : administrateur, 200 lignes 17,9 ms, 4000 lignes 301 ms ;
--   verwaltung (dokumente seul), 200 lignes 105,7 ms, 800 lignes 405,5 ms.
-- APRÈS : la même règle, écrite pour que chaque `authorize()` soit un InitPlan
--   (évalué UNE fois par requête) et que la ligne ne paie plus qu'une
--   comparaison de texte. Même mesure : 2,6 / 21,8 ms ; 2,1 / 5,1 ms.
--
-- La règle ne change pas d'un mot : sonder.vollzugriff lit tout ; sinon
-- seulement « dokumente », avec sonder.papierkorb_lesen ET schreiben.dateien
-- (= papierkorb_darf_lesen, 20261031097010, qui reste et sert ailleurs).
-- Le banc rev-papierkorb-1111/pk13-papierkorb-lesen-einmal-pglite compare,
-- pour les 16 rôles et chaque domaine, la policy à papierkorb_darf_lesen :
-- si l'une bouge sans l'autre, il rougit.
--
-- Aucune donnée touchée, aucun droit changé. Idempotente.
-- RETOUR ARRIÈRE : recréer la policy avec
--   `using (public.papierkorb_darf_lesen(domaene))`.
-- =============================================================================

drop policy if exists papierkorb_lesen on public.papierkorb;
create policy papierkorb_lesen on public.papierkorb for select to authenticated
  using (
    (select public.authorize('sonder.vollzugriff'))
    or (domaene = 'dokumente'
        and (select public.authorize('sonder.papierkorb_lesen'))
        and (select public.authorize('schreiben.dateien')))
  );
