-- ============================================================
--  LA TROISIEME PAIRE — ET POURQUOI ELLE EST DANS UN FICHIER A PART.
--
--  20261024180000 a deplace DEUX paires de `abwesenheit` vers `antraege`
--  (`state:antraege`, `state:qualis`). Il en fallait TROIS : `state:statistik`
--  portait la meme dette et je ne l avais pas mesuree.
--
--  MA FAUTE, ECRITE ICI PARCE QU ELLE SE REFERA SINON : j ai repris le chiffre
--  « deux paires » d une fenetre voisine et j ai interroge la base SUR CES DEUX
--  CLES, au lieu de comparer les 104 paires du code aux 104 du semis. Un
--  perimetre de mesure trop etroit rend une reponse juste a une question qu on
--  n a pas posee. Le diff complet, lui, nomme les trois d un coup.
--
--  POURQUOI UN FICHIER NEUF ET NON UNE CORRECTION DE 20261024180000.
--  Le premier est deja INSCRIT au registre du staging. Le registre s indexe
--  sur la version : le corriger ne le rejouerait nulle part, et le banc
--  passerait au vert sur un semis que les mondes ne portent pas. La regle ne
--  souffre pas d exception, meme quand c est sa propre erreur qu on repare :
--  une correction de migration est toujours une migration NEUVE.
--
--  MESURE, par `matrixAusDemCode()` du banc l15 contre le semis vivant :
--      le code attend `state:statistik|antraege`
--      les deux mondes portent `state:statistik|abwesenheit`
--  Aucun droit n est ouvert ni ferme : seul le nom du domaine change.
-- ============================================================

update public.app_state_schreibmatrix
   set bereich = 'antraege'
 where grundschluessel = 'state:statistik'
   and bereich = 'abwesenheit';
