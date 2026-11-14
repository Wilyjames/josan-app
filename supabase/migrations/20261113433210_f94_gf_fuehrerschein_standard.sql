-- 20261113433210 · A8 Führerschein GF · RENUMÉROTÉE par A.mig (14.11.2026, train 41, décision M4 Q1) : ex-20261111404700 (source @a2559725b7, corps md5 68edeea4).
-- Corps TEL QUEL ci-dessous, seul cet en-tête est ajouté. Le numéro ancien n'a jamais été posé.
-- =============================================================================
-- 20261111404700 · F94 (revue 18 fuhrpark, H3) — « Führerscheine pflegen » :
-- la Geschäftsführung entre dans le STANDARD du catalogue.
--
-- DÉCISION : DECISIONS-1111 n° 30 (11.11.2026) — le droit
-- `sonder.fuehrerschein_pflegen` est AJOUTÉ au profil `geschaeftsfuehrung`.
-- La migration 20261111308000 pose la ligne de `role_permissions`. Il manquait
-- le STANDARD : `rechte_katalog.standard` disait encore (master, fuhrpark).
-- L'écran des droits lit ce standard sur le serveur (RechteMatrix) : la
-- Geschäftsführung y aurait paru « abweichend », et « Standard
-- wiederherstellen » lui aurait repris le droit qu'on venait de lui donner.
--
-- Même forme que 20261031150000 (un standard gagné APRÈS la W4) : `chefin`
-- est ajouté au standard du catalogue, une seule fois. La ligne de
-- `role_permissions` reste à 20261111308000 (wagon rev-fuhrpark) : ce fichier
-- se pose APRÈS elle et ne la répète pas.
-- Aucun autre profil ne change ; rien n'est retiré ; aucune fonction n'est
-- redéfinie. Données seulement : aucun écart de schéma. Idempotente.
--
-- ROLLBACK (seulement sur ordre) :
--   update public.rechte_katalog set standard = array_remove(standard, 'chefin')
--    where recht = 'sonder.fuehrerschein_pflegen';
-- =============================================================================

update public.rechte_katalog
   set standard = standard || array['chefin']::text[]
 where recht = 'sonder.fuehrerschein_pflegen' and not ('chefin' = any (standard));
