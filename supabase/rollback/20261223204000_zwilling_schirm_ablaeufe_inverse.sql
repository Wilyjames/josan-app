-- Retour de 20261223204000 (jamais joué d'office) : fonctions neuves seulement ; aucune ligne effacée.
drop function if exists public.zwilling_schirm_ablaeufe_lesen(text);
drop function if exists public.zwilling_schirm_netz_offen(text);
drop function if exists public.zwilling_schirm_auftraege_je_ablauf(text);
drop function if exists public.zwilling_schirm_laufend(text);
drop index if exists public.zwilling_auftraege_ablauf_1223_idx;
