-- INVERSE de 20261224022700 : le lien problème → groupe disparaît, les groupes et leurs messages restent dans Team.
drop function if exists public.zwilling_gespraech_loesung(text[], text, text);
drop function if exists public.zwilling_gespraech_oeffnen(text, text, text[]);
delete from public.tabellen_klassen where tabelle = 'zwilling_gespraeche';
drop table if exists public.zwilling_gespraeche;
