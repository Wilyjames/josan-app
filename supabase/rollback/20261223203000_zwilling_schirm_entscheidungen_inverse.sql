-- Retour de 20261223203000 (jamais joué d'office) : fonctions neuves seulement ; aucune ligne effacée.
drop function if exists public.zwilling_schirm_entscheidungen_lesen(text, timestamptz, int);
drop index if exists public.zwilling_entscheidungen_phase_1223_idx;
