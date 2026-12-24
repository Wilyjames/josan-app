-- Inverse de 20261224003900_v2_praeferenzen_1224.sql : retire exactement ce que l'aller a créé (les Vorlieben saisies partent avec la table).
drop function if exists public.v2_praeferenz_loeschen(bigint);
drop function if exists public.v2_praeferenz_setzen(text, text, text, text);
drop function if exists public.v2_praeferenzen_lesen();
drop function if exists public.v2_praeferenzen_an();
drop table if exists public.v2_praeferenzen;   -- l'index v2_praeferenzen_eindeutig part avec la table
