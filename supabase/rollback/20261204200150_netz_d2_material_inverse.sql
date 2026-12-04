-- =============================================================================
-- INVERSE de 20261204200150_netz_d2_material.sql — M10 lots T4b + T5b, 04.12.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose. Éteindre d'abord les deux clés
-- (material:miete_ende_server_1204, material:bestand_niedrig_server_1204) : la fonction edge n'appelle plus le groupe.
-- Une fonction de groupe absente est ignorée par la fonction edge (comme hier). Aucune donnée touchée ; aucun DELETE.
-- =============================================================================
drop function if exists public.tagesbericht_netz_ereignisse_material();
