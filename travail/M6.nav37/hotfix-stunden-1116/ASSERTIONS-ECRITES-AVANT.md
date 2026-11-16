ASSERTIONS A VERIFIER (ecrites AVANT de lire les chiffres de la serie stu4)
fusion 8b2c35a640 contre prod du 43 4672bbf22b, 2 passes chacun

A1 (reserve CTRL, pose declaree)  banc s5 : classe `st` posee sur les 4 lignes + libelle long.
    ATTENDU : 0 ecart prod<->fusion sur TOUS les champs sauf `y`. Si un seul champ de mise en
    page bouge, la reserve n'est PAS levee a l'ecran et je l'ecris ainsi.

A2 (le defaut, pose declaree)  banc s3 a 390 et 360 : libelle long dans chaque .mx-mst.
    ATTENDU prod : le nom perd de la place (nom.zeilen > 1 ou nom.w effondre).
    ATTENDU fusion : nom.zeilen = 1, nom sur toute la colonne (w ~208 a 390).

A3 (l'ellipse se voit)  banc s4 a 390 et 360 : libelle long + nom de chantier tres long.
    ATTENDU fusion : nom.zeilen = 1 ET nom.coupe = true (scrollW > clientW : le « … » paraît).
    ATTENDU prod : nom.zeilen > 1 (le nom s'empile), nom.coupe = false.

A4 (le cout, au repos)  bancs s1/s2 : statuts courts.
    ATTENDU : le meme ecart que contre 852d1a0f0e — 390 : 60,6 -> 88 px ; 360 : 82,3 -> 88 px
    avec nNomSurPlusieursLignes 1 -> 0 ; 1440 : 59,1 px inchange.
    Si les chiffres du 43 different de ceux de 852d1a0f0e, c'est que le 43 touche cet ecran
    autrement que par le CSS : je le dirais, ce serait un fait neuf.

A5 (bruit)  ATTENDU : bruit limite a `.schritte[*]` (et eventuellement `y`).
