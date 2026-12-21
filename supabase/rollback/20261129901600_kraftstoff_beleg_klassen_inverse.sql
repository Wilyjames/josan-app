-- =============================================================================
-- INVERSE de 20261129901600_kraftstoff_beleg_klassen.sql — JAMAIS JOUÉ D'OFFICE (acte de M3 seulement).
-- Retire du catalogue tabellen_klassen CES DEUX LIGNES SEULEMENT ; les deux tables et leurs données restent telles
-- quelles. Après lui, la sortie d'usine refuse de nouveau (ohne_klasse), comme avant 901600.
-- =============================================================================
delete from public.tabellen_klassen where tabelle in ('kraftstoff_beleg_stellvertretend', 'kraftstoff_beleg_ablehnung');
