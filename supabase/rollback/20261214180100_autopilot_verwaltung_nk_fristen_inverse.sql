-- =============================================================================
-- INVERSE de 20261214180100_autopilot_verwaltung_nk_fristen.sql : retire la fonction de calcul neuve (aucune fonction
-- existante n'a été remplacée, aucun job planifié, aucune donnée écrite : rien d'autre à défaire).
-- =============================================================================
drop function if exists public.verw_nk_offene_schritte(timestamptz);
