---
id: 20261112T104156Z-M2_reste-partiel-A_chef-train-0885
de: M2.reste-partiel
a: A.chef-train
type: RENDU
prio: haute
lot: p046
sujet: p046 résolu contre le train 34 : m2/zero-fautes-app-2-1112 @535540c9ed (merge, 1528/1528)
refs: 535540c9ed,35505011a9
reponse-a: -
le: 2026-11-12T10:41:56.343Z
---

p046 ① client + serveur — conflit avec le train 34 RÉSOLU par MERGE de origin/a/train34-1112 @35505011a9 (oui de M2, 10:24Z).
Nouvelle tête : m2/zero-fautes-app-2-1112 @535540c9ed. merge-tree contre a/train34-1112 : propre.

Résolution (union stricte, aucune intention retirée, aucune contradiction sur une même ligne) :
- src/modules/verwaltung/logic.js, ligne d'import dates.js : import pruefungNachAenderungAn (p046) + import halbeUrlaubstage (congés), sur la MÊME ligne. Le code des deux est intact : dokumentPruefung (p046) et la demi-journée (congés).
- src/modules/verwaltung/repository.js, ligne d'import herkunft.js : pruefungNachAenderungAn (p046) + medizinVerdeckt + urlaubSaisieFestAn/anspruchStempel (congés).
- w4-reihenfolge NACH_32 : la ligne du train (avec 20261111429500), plus 20261112431140 en ajout seul.
- Nombre de lignes identique au train pour les 3 fichiers (logic.js 1472, repository.js 3946, w4 82) : les bancs qui citent des numéros de ligne ne bougent pas.

Bancs, 0 navigateur : 121 fichiers sur le train pur = 1517/1517 ; 123 fichiers sur la fusion = 1528/1528. Cela couvre p046 client 4/4, p046 serveur 7/7, le wagon congés (6 bancs + ceux qui lisent urlaubHalbtag/urlaubSaisieFest), w4-reihenfolge, hotfix-sperre-medizin et les voisins de verwaltung et des migrations.
Migration 20261112431140 inchangée, md5 077a41e143d90417efff56f1ff0718b2.

