-- =============================================================================
-- INVERSE de 20261214130100_autopilot_planung_tausch.sql (AUTO-PLAN lot 2, 14.12.2026). N'efface aucune ligne :
--  · autopilot_planung_melden(text, text) retirée ;
--  · l'index unique partiel retiré ; les lignes « tausch_umgesetzt » de autopilot_planung_spur sont GARDÉES.
-- Rejouable.
-- =============================================================================
drop function if exists public.autopilot_planung_melden(text, text);
drop index if exists public.autopilot_planung_spur_tausch_einmal;
