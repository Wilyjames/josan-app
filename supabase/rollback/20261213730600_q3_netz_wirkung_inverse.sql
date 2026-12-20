-- INVERSE de 20261213730600_q3_netz_wirkung (t3, 13.12.2026). N'efface rien : aucune table, aucune ligne.
-- Les deux fonctions neuves tombent ; la lecture du Netz (tagesbericht_netz_vorschlaege_lesen) et les tables lues restent
-- telles quelles. Le client Q3 traite l'absence de la fonction comme « nicht gelesen » (jamais zéro).
drop function if exists public.zwilling_q3_netz_wirkung();
drop function if exists public.zwilling_q3_konzept_an();
