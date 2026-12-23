-- =============================================================================
-- INVERSE de 20261222188000_planspiel_kom_lesen_1223 : retire la seule fonction neuve (lecture). Aucune donnée n'est touchée.
-- Sans elle, le Bauer « kom » échoue et la page dit « nicht gelesen ». Idempotent.
-- =============================================================================
drop function if exists public.planspiel_kom_lesen();
