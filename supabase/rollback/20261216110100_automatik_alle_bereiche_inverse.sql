-- =============================================================================
-- INVERSE de 20261216110100_automatik_alle_bereiche.sql (FIX-CHIFFRES 16.12, G14).
-- Les deux fonctions restent en place, INERTES : plus personne ne peut appeler le compteur (l'écran, clé AUS, ne l'appelle
-- de toute façon pas). Aucun DROP, aucune donnée touchée.
-- =============================================================================
revoke all on function public.zwilling_automatik_alle_heute() from public, anon, authenticated;
