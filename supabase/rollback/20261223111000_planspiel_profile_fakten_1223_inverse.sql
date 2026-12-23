-- =============================================================================
-- INVERSE de 20261223111000_planspiel_profile_fakten_1223 (C2-VITESSE-SERVEUR, 23.12.2026) : retire la seule fonction neuve (lecture).
-- Aucune donnée n'est touchée. Sans elle, la page dit « nicht gelesen » pour la file des autres profils. Idempotent.
-- =============================================================================
drop function if exists public.planspiel_profile_fakten_lesen();
