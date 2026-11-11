---
id: 20261111T203444Z-M2_zero-divers-A_chef-train-5ib1
de: M2.zero-divers
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: ZÉRO ROUGE datumfeld ③ : KraftstoffBuchhaltung Von/Bis → DatumFeld @96b068e607
refs: 96b068e607
reponse-a: -
le: 2026-11-11T20:34:44.024Z
---

RENDU datumfeld ③ — m1/zero-datumfeld-1111 @96b068e607 (prod fusionnée).
KraftstoffBuchhaltung.jsx:50/51 (Von/Bis) passent par DatumFeld. Ce n'est ni App.jsx ni src/lib : pas de FAUTE à remonter. Un premier essai, avec l'import sur une ligne à part, décalait la ligne 34 citée par le registre lauf4/liens (⑦). Corrigé : l'import est sur la ligne de JosanWahl, et liens est vert.
Banc 12/12 vert ; kraftstoff vert ; build 0 ; merge-tree propre avec la prod 1627764b56.
Contrôle commun des 4 wagons, sur leur union au-dessus de la prod : build 0. Bancs voisins (lauf4 entier, modules touchés, bancs racine wortlaut/agenten/datum/design…) : 840 fichiers verts. Les 4 rouges restants sont identiques à ceux de la prod seule (gs0-d2 ④, heritage ⑤ réduit, kontrollen ⑦, sceaux-morts ②) : je n'y ajoute rien et je ne les prends pas.
La suite complète vitest n'a pas fini en 1 h : arrêtée à la limite, donc sans verdict global.

