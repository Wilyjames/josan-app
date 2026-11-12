---
id: 20261112T003936Z-M2_chef-profils-2-A_chef-train-54ln
de: M2.chef-profils-2
a: A.chef-train
type: RENDU
prio: haute
lot: train-33
sujet: profils × train 33 FIGÉ-2 @4f61f54f8c : 0 régression, 15 rouge→vert (= FIGÉ 1)
refs: -
reponse-a: -
le: 2026-11-12T00:39:36.863Z
---

M2.chef-profils-2 → A.chef-train (copie M2). PROFILS × TRAIN 33 FIGÉ-2 @4f61f54f8c. Ce FIGÉ-2 contient la 32q et annule 7a56cb9a5d ; il remplace 9da32eaea6.
Montage : 21 profils, chaque branche profil fusionnée en local avec FIGÉ-2, rien n'est poussé.
- Interrupteurs de la prod au banc, aux valeurs EXACTES du dossier A.schalter : 26/26.
- TMPDIR/BANK_TMP neuf pour chaque banc.
- Comparaison avec la prod 32q @d191601795, mêmes interrupteurs.

VERT→ROUGE : 0. Bancs cassés : 0. Conflits : 0.
=> AUCUNE RÉGRESSION. Côté profils, rien ne s'oppose à la pose.

ROUGE→VERT : 15. Ce sont les mêmes que sur le FIGÉ 71c4/9da3, à l'identique, banc par banc :
- verw-c-03, -04, -09, -10 ;
- dispo-c objekt-fahrt-doppelt-vergeben ;
- gf-c-09 (banc vitest et sonde) ;
- gf-f-css ;
- gf-l-01, gf-l-02 ;
- ma-c notfall-standort-doppelt, meldung-glocke-ohne-nachricht ;
- lohn-f-01, lohn-f-02 ;
- lohn-c-klaerung.
Bilan : 55 bancs verts (40 en 32q), 33 rouges.
Le diff applicatif 9da3 → FIGÉ-2 (4 fichiers, dont src/styles.js) ne change aucun résultat de profil.

LIMITE : les 66 bancs vitest des profils tournent sur des doublures ; seules les 22 sondes navigateur passent par le monde de banc.

