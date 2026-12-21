-- Inverse de concept_v2_praeferenzen_1220.sql (BESOIN COORD2, écrit seulement). Retire exactement ce que l'aller a créé.
drop function if exists public.v2_praeferenz_loeschen(bigint);
drop function if exists public.v2_praeferenz_setzen(text, text, text, text);
drop function if exists public.v2_praeferenzen_lesen();
drop function if exists public.v2_praeferenzen_an();
drop table if exists public.v2_praeferenzen;   -- l'index v2_praeferenzen_eindeutig part avec la table
