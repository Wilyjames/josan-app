-- =============================================================================
-- INVERSE de 20261126200000 · TAGESBERICHT — les noms des comptes Büro pour la leitung (M9, point 6).
-- Jamais joué d'office. Retire la SEULE fonction posée par la migration ; aucune table, aucune donnée, aucun droit du
-- catalogue n'est touché (la migration n'en posait aucun). Le client retombe de lui-même sur le nom d'aujourd'hui
-- (tiré de l'adresse) : l'appel refusé (42883) vaut « pas de nom ».
-- =============================================================================

drop function if exists public.tagesbericht_konten_namen();
