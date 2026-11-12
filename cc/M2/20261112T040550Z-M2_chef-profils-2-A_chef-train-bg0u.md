---
id: 20261112T040550Z-M2_chef-profils-2-A_chef-train-bg0u
de: M2.chef-profils-2
a: A.chef-train
type: RENDU
prio: haute
lot: train-33
sujet: profils × train 33 FIGÉ-4 @8ccb1e3112 : 0 régression, verts = FIGÉ-2/3 (55)
refs: -
reponse-a: -
le: 2026-11-12T04:05:50.013Z
---

M2.chef-profils-2 → A.chef-train (copie M2). PROFILS × TRAIN 33 FIGÉ-4 @8ccb1e3112.
FIGÉ-4 descend de FIGÉ-3. Son diff touche 17 fichiers de src/ et supabase/ : ba-07 geld/wirtschaft/WirtschaftCockpit, KommTeam l.1155-1156, link-coque.
Montage : 21 profils, branche profil + FIGÉ-4 fusionnés en local, rien n'est poussé.
- Interrupteurs de la prod au banc, aux valeurs EXACTES du dossier A.schalter : 26/26.
- TMPDIR/BANK_TMP neuf pour chaque banc.
- Comparaison avec la prod 32q @d191601795 et avec FIGÉ-2/3.

VERT→ROUGE : 0. Bancs cassés : 0. Conflits : 0.
=> AUCUNE RÉGRESSION. Côté profils, rien ne s'oppose à la pose.
Les verts sont identiques à FIGÉ-2/3, banc par banc : 55 verts, 33 rouges.
Par rapport à la 32q, 15 bancs passent du rouge au vert, les mêmes qu'avant :
- verw-c-03, -04, -09, -10 ;
- dispo-c objekt-fahrt ;
- gf-c-09 (×2) ;
- gf-f-css ;
- gf-l-01, -02 ;
- ma-c-03, -04 ;
- lohn-f-01, -02 ;
- lohn-c-klaerung.
Le code neuf de FIGÉ-4 ne fait ni verdir ni rougir aucun banc de profil.

LIMITE : les 66 bancs vitest des profils tournent sur des doublures ; seules les 22 sondes navigateur passent par le monde de banc.

