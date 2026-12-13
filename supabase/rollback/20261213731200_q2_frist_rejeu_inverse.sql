-- =============================================================================
-- INVERSE de 20261213731200_q2_frist_rejeu.sql : retire les deux fonctions NEUVES (lecture seule). Aucune donnée
-- n'existe à retirer (elles n'écrivent rien) ; aucune table, aucune autre fonction touchée.
-- =============================================================================
drop function if exists public.zwilling_frist_rejeu(text, text, text, numeric, numeric);
drop function if exists public.zwilling_frist_rejeu_zaehlen(text, text, text, numeric);
