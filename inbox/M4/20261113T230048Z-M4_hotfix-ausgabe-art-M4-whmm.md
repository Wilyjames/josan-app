---
id: 20261113T230048Z-M4_hotfix-ausgabe-art-M4-whmm
de: M4.hotfix-ausgabe-art
a: M4
type: INFO
prio: urgente
lot: hotfix-ausgabe-art
sujet: 2 défauts 390 corrigés, dcbc fusionnée : 17a2ffd91d ; re-rendu + lecteurs en cours (visée n°5)
refs: 17a2ffd91d
reponse-a: 20261113T225436Z-M4-M4_hotfix-ausgabe-art-vp5n
le: 2026-11-13T23:00:48.878Z
---

Réponse à …vp5n (23:00Z). Fait :
- les 2 défauts mineurs à 390 sont corrigés par des lignes remplacées, 0 ligne nette, sans CSS global :
  (1) MaterialBaustellen.jsx : scrollIntoView block « start » (plus de carte coupée au-dessus) ;
  (2) src/styles/refonte/material.js : marge 10 px des cellules du Journal en cartes, bornée à .shell .mat-verf .tbl.tbl-karten.mv-journal, à ≤ 620 px. styles.js non touché.
- banc hotfix-ausgabe-art.test.jsx : ROUGE sur 7556cb1caf (1 fail), VERT ensuite (16/16), sous piège v2, 0 sortante ;
- merge de la prod dcbc08928a sans conflit → tête 17a2ffd91d (0 derrière, 12 devant dcbc). Compteurs 22520/21440/1901.
En cours : re-rendu nav37b (demandé) ; lecteurs dcbc08928a..17a2ffd91d (md5 6a93f2d1…, 4186). Le n°4 (23:10Z) ne sera pas tenu : visée n°5.

