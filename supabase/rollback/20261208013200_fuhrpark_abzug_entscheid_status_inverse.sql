-- =============================================================================
-- INVERSE de 20261208013200_fuhrpark_abzug_entscheid_status.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- Retire la fonction de statut. Aucune table, aucune donnée. 0 DELETE. Idempotent (if exists).
-- Effet côté app : lohnEntscheidung.js reçoit « fonction absente » et rend [] — l'écran du Fuhrpark se comporte
-- comme avant le correctif B1 (statut « vorgeschlagen » affiché, retrait non bloqué par le serveur).
-- =============================================================================
drop function if exists public.fuhrpark_abzug_entscheid_status(text[]);
