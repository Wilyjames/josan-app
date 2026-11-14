-- =============================================================================
-- T41 · FZ-03 (M1.a3-sql, couloir SQL du domaine, compte M5) — SANS NUMÉRO :
-- M4 numérote et pose. Reprise de 20261111404700 (F94, jamais posée), décision
-- M4 du 14.11 (…akit) : on suit F94.
-- « Führerscheine pflegen » : la Geschäftsführung (chefin) entre dans le
-- STANDARD du catalogue.
--
-- DÉCISION : DECISIONS-1111 n° 30 (11.11.2026) — `sonder.fuehrerschein_pflegen`
-- est donné au profil geschaeftsfuehrung. La ligne de role_permissions est
-- POSÉE en prod (20261111308000). Il manque le STANDARD : rechte_katalog dit
-- encore (master, fuhrpark). Sans lui, l'écran des droits montre la GF
-- « abweichend », et « Standard wiederherstellen » lui reprend le droit.
--
-- Ajout seul : `chefin` entre au standard, une fois. Aucun autre profil ne
-- change, rien n'est retiré, aucune fonction n'est redéfinie, aucun écart de
-- schéma (données seulement). Rejouable.
-- Client, avec le numéro : src/lib/rechteKatalog.js (standard du droit,
-- 1 ligne remplacée) et scripts/w4/rechte-saat.mjs (STANDARD_NACH_W4, nom du
-- fichier numéroté).
-- Banc : src/__tests__/t41-sql/fz03-rechte-pglite.test.js.
--
-- ROLLBACK (seulement sur ordre) :
--   update public.rechte_katalog set standard = array_remove(standard, 'chefin')
--    where recht = 'sonder.fuehrerschein_pflegen';
-- =============================================================================

update public.rechte_katalog
   set standard = standard || array['chefin']::text[]
 where recht = 'sonder.fuehrerschein_pflegen'
   and not ('chefin' = any (standard));
