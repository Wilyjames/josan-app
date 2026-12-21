-- =============================================================================
-- INVERSE de 20261210100000_klassen_nachtrag_1207_1208.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- Retire les trois lignes de catalogue. Effet : werksreset() refuse de nouveau (tables non classées) — l'état d'avant.
-- =============================================================================
delete from public.tabellen_klassen
 where tabelle in ('netz_schritt_teile_erledigt', 'netz_vorgang_eindeutig_journal', 'netz_frist_mindest_journal');
