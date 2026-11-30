-- =============================================================================
-- INVERSE de 20261130170300_gespraech_termin_ma.sql — M9, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- La migration n'a posé que des objets NEUFS (aucune fonction existante redéfinie, aucun droit sur une table
-- existante) : deux fonctions, une table et sa ligne de tabellen_klassen. L'inverse les retire.
-- ⚠ La table part AVEC ses lignes (les Gesprächstermine posés). Avant de jouer l'inverse, la coordination les
--  relève si elle veut les garder (select * from public.gespraech_termine). Les cloches déjà posées restent
--  (typ gespraech_termin : elles disent un rendez-vous convenu) ; on peut les retirer à la main si le rendez-vous
--  n'a plus cours. Le client retombe de lui-même sur la tâche C43 de L5-v2 (la porte n'existe plus).
-- Rejouable.
-- =============================================================================
drop function if exists public.gespraech_termine_lesen();
drop function if exists public.gespraech_termin_ma_anlegen(text, timestamptz, timestamptz, text);
delete from public.tabellen_klassen where tabelle = 'gespraech_termine';
drop table if exists public.gespraech_termine;
