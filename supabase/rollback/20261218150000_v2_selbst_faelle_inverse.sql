-- =============================================================================
-- INVERSE de 20261218150000_v2_selbst_faelle (V2-SELBST, 18.12.2026).
-- La migration n'ajoute qu'une fonction de lecture (aucune table, aucune donnée) : l'inverse la retire.
-- L'écran retombe sur « nicht gemessen » (le client attrape l'absence de la fonction).
-- =============================================================================
drop function if exists public.v2_selbst_faelle(int);
