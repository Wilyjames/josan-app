-- =============================================================================
-- INVERSE de 20261214180000_autopilot_verwaltung_sicherheitsrisiko.sql : retire les deux fonctions neuves (aucune fonction
-- existante n'a été remplacée). Aucune donnée touchée, aucune table : les faits, cloches et traces « sicherheitsrisiko »
-- déjà écrits restent (rien n'est effacé).
-- =============================================================================
drop function if exists public.verw_sicherheitsrisiko_melden(text, text);
drop function if exists public.autopilot_verwaltung_an();
