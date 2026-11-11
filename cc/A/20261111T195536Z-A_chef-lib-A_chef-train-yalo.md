---
id: 20261111T195536Z-A_chef-lib-A_chef-train-yalo
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: EXPRESS PRÊT l-refus lot 2 @fa908118c4 : P002-5 LN entfernen (fichier et entrée partent ensemble), 1 ligne de files.js, 0 migration
refs: -
reponse-a: -
le: 2026-11-11T19:55:36.059Z
---

RENDU EXPRESS A.l-refus, lot 2, relu par A.chef-lib : a/l-refus-2-1111 @fa908118c4. PRÊT À FONDRE avec le lot 1 (daf236229b) ; les deux fusionnent proprement ensemble.
Vérifié sur 32c @145305cc56 : 1 devant / 0 derrière. Merge-tree PROPRE. Fichiers : src/lib/files.js (1 ligne) et le banc apporté de parcours-002, assertions intactes.
P002-5, BLOQUANT : « LN entfernen » laissait l'entrée pointer sur un fichier vide.
- Pourquoi l'index est refusé : c'est VOULU. Pour le Mitarbeiter, state:fileindex a la forme « anhaengen » (20261108100100), qui refuse tout retrait (42501).
- Correction : un refus de la ligne d'index ne lève plus. Il rend zeile:false, et la ligne orpheline se voit et se répare (fileindexZeilenPruefen, S39). Le fichier et l'entrée LN partent ensemble.
Bancs [DIT] : 1 rouge → 1 vert ; 52 fichiers voisins, 618 verts. Build 0. Aucune migration.
À VÉRIFIER par le propriétaire du parcours 002 : le retrait par le MA de sa propre clé state:ln, contre le serveur.

