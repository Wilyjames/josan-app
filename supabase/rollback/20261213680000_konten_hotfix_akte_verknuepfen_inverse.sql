-- =============================================================================
-- INVERSE de 20261213680000_konten_hotfix_akte_verknuepfen.sql (Z1 HOTFIX 5, 13.12.2026)
-- Retire les quatre fonctions neuves. N'EFFACE AUCUNE DONNÉE : les comptes reliés ou
-- désactivés par l'écran le restent (chaque geste est au Verlauf, domaine « zugaenge » :
-- konto_mit_akte_verknuepft / zugang_deaktiviert, avec vorher et nachher). Défaire un geste
-- = le geste inverse, pas un effacement. La migration ne touchait aucune ligne existante.
-- Idempotente.
-- =============================================================================
drop function if exists public.konto_zweitkonto_deaktivieren(uuid);
drop function if exists public.konto_akte_verknuepfen(uuid, text);
drop function if exists public.konten_hotfix_garde();
drop function if exists public.konten_hotfix_akte_von(uuid);
