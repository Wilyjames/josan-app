-- INVERSE de 20261224014900_komm_rueckweg_1224 : les trois portes partent, la table et ses notes restent (rien n'est effacé). Les gestes eux-mêmes
-- continuent par leurs fonctions de toujours ; l'app ne propose alors plus Rückgängig pour eux.
drop function if exists public.komm_zurueck(uuid);
drop function if exists public.komm_gruppe_angelegt(uuid);
drop function if exists public.komm_mit_rueckweg(text, text, text);
