-- Inverse de 20261213736100_zwilling_profilziel_soll.sql (Z1 HF1 ligne 13) : retire les deux portes du Soll des objectifs
-- de profil. La table zwilling_profilziel_soll et ses lignes RESTENT (aucune donnée effacée) ; sans les portes, l'app
-- montre de nouveau « Startwert Kap. 11 ».
drop function if exists public.zwilling_profilziel_soll_setzen(text, text, int);
drop function if exists public.zwilling_profilziel_soll_lesen();
