-- Inverse de concept_v2_unterkunft_storno_1220.sql (BESOIN COORD2, écrit seulement). Retire exactement ce que l'aller a créé.
drop function if exists public.v2_unterkunft_storno_rest_setzen(text, integer);
drop function if exists public.v2_unterkunft_storno_rest_lesen();
drop function if exists public.v2_unterkunft_storno_rest_an();
drop table if exists public.v2_unterkunft_storno_rest;
