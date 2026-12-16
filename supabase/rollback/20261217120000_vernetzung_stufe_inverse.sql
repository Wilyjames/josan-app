-- Inverse de 20261217120000_vernetzung_stufe.sql (VERNETZUNG V1) : retire les deux fonctions, rien d'autre (aucune table, aucune donnée).
drop function if exists public.vernetzung_stufe(text, text, text, text, text, int);
drop function if exists public.vernetzung_netz_zu_stufe(int);
