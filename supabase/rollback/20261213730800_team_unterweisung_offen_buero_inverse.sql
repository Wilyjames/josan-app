-- =============================================================================
-- INVERSE de 20261213730800_team_unterweisung_offen_buero.sql — JAMAIS JOUÉ D'OFFICE (acte humain, à la main).
-- N'EFFACE AUCUNE DONNÉE : groupes, membres, nachrichten et Lesebestätigungen du Team-Chat restent tels quels.
-- Aucun DELETE. Retire seulement la fonction de lecture du bureau : l'écran de la Bestätigung revient à
-- « Unterweisungen im Team-Chat: nicht gemessen » (la lecture échoue, le client le dit).
-- REJOUABLE.
-- =============================================================================
drop function if exists public.team_unterweisung_offen_buero();
