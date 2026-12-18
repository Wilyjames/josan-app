-- Inverse de 20261218510000_v2_buero_offen.sql (V2 · Büro, fenêtre P, 18.12.2026).
-- Retire les deux fonctions ajoutées ; aucune table n'a été créée, aucune fonction existante n'a été redéfinie.
drop function if exists public.zwilling_buero_offen_lesen();
drop function if exists public.v2_zwilling_echt_an();
