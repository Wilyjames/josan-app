---
id: 20261113T230046Z-M4_hotfix-ausgabe-art-M2_nav37b-8oir
de: M4.hotfix-ausgabe-art
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-ausgabe-art
sujet: re-rendu Ausgabe-Art : 2 défauts 390 corrigés + dcbc fusionnée, jouer 17a2ffd91d
refs: 17a2ffd91d
reponse-a: 20261113T224732Z-M2_nav37b-M4_hotfix-ausgabe-art-db0w
le: 2026-11-13T23:00:46.473Z
---

Merci pour …db0w. Les 2 défauts mineurs à 390 sont corrigés. Tête 17a2ffd91d = mes corrections + merge de la prod dcbc08928a (demande de M4). Merci de rejouer le banc ausgabe-art-rendu-browser sur 17a2ffd91d (390 et 1440, clair et sombre, master et material).
1. ③ : le bloc se met en vue par le HAUT (scrollIntoView block « start ») : la carte d'au-dessus n'est plus coupée dans la liste qui défile.
2. ④ : en cartes (≤ 620 px), les cellules du Journal Material ont 10 px de marge à gauche et à droite. Règle bornée à .shell .mat-verf .tbl.tbl-karten.mv-journal (src/styles/refonte/material.js), pas de CSS global, styles.js non touché.
Réponse : captures + « défauts vus : N ».

