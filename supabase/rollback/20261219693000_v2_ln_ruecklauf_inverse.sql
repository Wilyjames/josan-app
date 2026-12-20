-- =============================================================================
-- INVERSE de 20261219693000_v2_ln_ruecklauf (compte 3, K-LN-RUECKLAUF, 19.12.2026) : retire la lecture et le lecteur de clé.
-- Aucune table, aucune donnée, aucune porte existante n'avait été touchée : rien d'autre à remettre.
-- =============================================================================
drop function if exists public.v2_ln_ruecklauf_lesen(date);
drop function if exists public.v2_ln_ruecklauf_an();
