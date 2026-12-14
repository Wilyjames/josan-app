-- =============================================================================
-- INVERSE de 20261214180200_autopilot_verwaltung_dokument_anfordern.sql : retire la fonction de calcul neuve (aucune
-- fonction existante remplacée, aucun job planifié, aucune donnée écrite : rien d'autre à défaire).
-- =============================================================================
drop function if exists public.verw_dokument_anfordern_soll(timestamptz);
