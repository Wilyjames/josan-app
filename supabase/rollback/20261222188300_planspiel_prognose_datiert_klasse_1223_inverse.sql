-- =============================================================================
-- INVERSE de 20261222188300_planspiel_prognose_datiert_klasse_1223 — JAMAIS JOUÉ D'OFFICE.
-- Retire du catalogue cette seule ligne ; la table et ses prévisions restent. Après lui, la sortie d'usine refuse de nouveau
-- (23514), comme avant 20261222188300.
-- =============================================================================
delete from public.tabellen_klassen where tabelle = 'planspiel_prognose_datiert' and klasse = 'system';
