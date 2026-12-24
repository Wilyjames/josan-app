-- =============================================================================
-- 20261224013250 · JUMEAU-3 (24.12.2026) — LA CORBEILLE DE L'UNTERKUNFT PEUT
-- S'ÉCRIRE, PAR QUI ÉCRIT L'UNTERKUNFT.
--
-- Le client range une maison supprimée dans state:unterkunft_papierkorb (clé
-- unterkunft:papierkorb_1224). Une clé absente de la matrice d'écriture est refusée
-- à tous : la suppression elle-même échouerait. Même Bereich que state:unterkunft.
-- La lecture est déjà réglée par le motif « state:unterkunft* » (bureau ; jamais le
-- Mitarbeiter). Aucune donnée de la maison touchée. Rejouable.
-- À POSER AVANT d'allumer la clé. Retour : supabase/rollback/…_inverse.sql.
-- =============================================================================
insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:unterkunft_papierkorb', 'unterkunft')
on conflict do nothing;
