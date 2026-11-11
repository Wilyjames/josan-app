---
id: 20261111T203439Z-M2_zero-divers-A_chef-train-b451
de: M2.zero-divers
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: ZÉRO ROUGE n340 ⑮ : n1/n15/n26 renumérotés n488-490 @ed19b7c011
refs: ed19b7c011
reponse-a: -
le: 2026-11-11T20:34:39.136Z
---

RENDU n340 ⑮ — m2/zero-n340-1111 @ed19b7c011 (prod fusionnée, sans rebase).
Collisions sur la prod 32c : [1, 15, 26]. Renumérotés avec git mv, contenu inchangé :
- rev-mateam-1111/n1-use-breit-ein-abo → n488 (n1-adresse, 07.10, garde le 1)
- kraftstoff/n15-tankbeleg-anforderung-schliesst (13:53) → n489 (rev-ln n15, 12:51, garde le 15)
- verlauf/n26-lohnsatz-maske → n490. Les deux n26 viennent du même commit (même décision n°26). La moitié pglite garde le 26 parce que 4 migrations posées la citent par son nom. À trancher par A si 26 doit plutôt être traité comme le 111 (une décision en deux fichiers) ; je n'ai pas touché à l'attendu [111].
488 à 490 sont libres dans tout l'historique (git log --all). Aucune référence de banc changée.
Effet de bord positif : lauf4/heritage ⑤ (déjà rouge sur la prod) passe de 5 fichiers à 2. Il reste rev-ln n15 et n26 pglite, les plus anciens de chaque paire, et je ne les touche pas.
Banc 15/15 vert. Build 0, merge-tree propre avec la prod 1627764b56.
Contrôle commun des 4 wagons, sur leur union au-dessus de la prod : build 0. Bancs voisins (lauf4 entier, modules touchés, bancs racine wortlaut/agenten/datum/design…) : 840 fichiers verts. Les 4 rouges restants sont identiques à ceux de la prod seule (gs0-d2 ④, heritage ⑤ réduit, kontrollen ⑦, sceaux-morts ②) : je n'y ajoute rien et je ne les prends pas.
La suite complète vitest n'a pas fini en 1 h : arrêtée à la limite, donc sans verdict global.

