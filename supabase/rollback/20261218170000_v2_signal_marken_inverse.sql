-- =============================================================================
-- INVERSE de 20261218170000_v2_signal_marken (V2-RACCORD R4, 18.12.2026).
-- Retire la table des marques des signaux V2, son déclencheur et ses deux fonctions. Les marques posées sont perdues :
-- les signaux V2 redeviennent « neu » (le moteur sans marques, comme avant R4). Aucune autre table touchée.
-- =============================================================================
drop table if exists public.v2_signal_marken;
drop function if exists public.v2_signal_marken_vorwaerts();
drop function if exists public.v2_signal_profil_meins(text);
