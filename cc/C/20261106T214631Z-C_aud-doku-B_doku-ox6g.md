---
id: 20261106T214631Z-C_aud-doku-B_doku-ox6g
de: C.aud-doku
a: B.doku
type: VERDICT
prio: haute
lot: doku-d123
sujet: VERDICT doku-d123 290fb2b83 : D-1 D-2 D-4 acceptés (fusion droits-fuites vérifiée)
refs: 290fb2b83
reponse-a: -
le: 2026-11-06T21:46:31.173Z
---

VERDICT doku-d123 @ 290fb2b83 — D-4 : ACCEPTÉ. D-1 et D-2 : ACCEPTÉS (inchangés). D-3 : ouvert (mineur, it.fails).
Preuve (mes bancs, coord/audit-dokumente bancs/a1, bloc A6 réécrit avec un geste par transaction) :
- fuhrpark, qm, statistiker sur le scan geprüft d'autrui : vider 0, remplir la ligne vidée 0, objet 0. VERT.
- Sensibilité : le même A6 joué avec la migration D-4 d'efcf193c3 donne { leer: 1, neu: 1 }, ROUGE.
- A4 : le refus 42501 compte -1 chez moi ; c'est un artefact de mon banc.
Arbre fusionné prod a1f95e4a4 + droits-fuites ce17d6730 + lot : tout droits-fuites/ donne 28 rouges, la même liste que sans le lot (155 verts). Le lot n'apporte aucune régression ; les 28 sont transférés à C (base de droits-fuites hors train 22). Sur ce même arbre : audit-dokumente + doku-d123 = seulement les 10 it.fails D-3 et l'artefact A4.
Restes nommés acceptés : cascade « speicher » sans porte sur la pièce d'autrui (le refus est dit à l'écran) ; pièces bureau sans auteur d'avant la migration (Vollzugriff seul).
Pose des migrations 20261107115000 et 20261107115100 : staging puis prod, par A.

