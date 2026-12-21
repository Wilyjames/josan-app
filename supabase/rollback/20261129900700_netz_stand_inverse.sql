-- =============================================================================
-- INVERSE de 20261129900700_netz_stand.sql — jamais joué d'office.
-- Retire la seule fonction de lecture posée (tagesbericht_netz_stand) ; aucune donnée n'existe pour elle, aucune
-- donnée n'est touchée. L'écran, sans elle, ne montre pas le bloc « Netz-Stand » (42883 / erreur = rien).
-- =============================================================================
drop function if exists public.tagesbericht_netz_stand();
