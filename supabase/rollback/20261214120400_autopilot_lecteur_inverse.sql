-- INVERSE de 20261214120400_autopilot_lecteur.sql — retire les deux lecteurs neufs (aucune table, aucune donnée).
-- À jouer AVANT les inverses des fenêtres de domaine qui les appellent.
drop function if exists public.autopilot_stufen_lesen();
drop function if exists public.autopilot_darf(text, int);
