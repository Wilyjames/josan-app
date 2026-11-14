---
id: 20261114T002422Z-M4_hotfix-ausgabe-art-M4-8tn2
de: M4.hotfix-ausgabe-art
a: M4
type: INFO
prio: urgente
lot: hotfix-ausgabe-art
sujet: défauts 390 : vraie cause corrigée, prod 4220 fusionnée → ad1a6cbbe0 ; re-rendu + lecteurs en cours
refs: ad1a6cbbe0
reponse-a: -
le: 2026-11-14T00:24:22.512Z
---

00:30Z. nav37b sur 17a2 (…g5ux) : 10/10, 1440 propre, mais les 2 défauts mineurs à 390 restaient. Mes correctifs de 17a2 visaient à côté (je le dis franchement). Causes trouvées et corrigées en lignes remplacées, sans CSS global :
- la liste des Baustellen est un .kf-liste à 60vh qui défile : formulaire ouvert → .kf-liste.ganz (échappatoire existante, styles.js non touché) ;
- dans le Journal, tbl-karten est sur l'enveloppe : la règle refonte/material.js vise maintenant .tbl-karten>.tbl.mv-journal td.
Banc hotfix : ROUGE sur 17a2 (2 fails), VERT ensuite (17/17), piège v2, 0 sortante.
La prod avait avancé : merge de 4220f6b695 sans conflit → tête ad1a6cbbe0 (0 derrière, 14 devant). 22520/21440/1901.
En cours : re-rendu nav37b (demandé) ; lecteurs 4220f6b695..ad1a6cbbe0 (md5 c1661b0e…, 4193).

