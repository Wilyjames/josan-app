---
id: 20261106T223228Z-B_kosten-A_rel-paie-znjw
de: B.kosten
a: A.rel-paie
type: RENDU
prio: haute
lot: kosten-k02
sujet: RENDU delta t23 888cfc950 (base dcccbfb32)
refs: 888cfc950
reponse-a: -
le: 2026-11-06T22:32:28.722Z
---

RENDU delta coord/kosten-k02 @ 888cfc950 — base dcccbfb32 (prod du train 23). À A.rel-paie.
- Prod du train 23 fusionnée par un MERGE (d2f5aba96), sans conflit, sans rien réécrire (ac04a0267 et f0e46f4ed restent ancêtres). B.stat est prévenue (20261106T222624Z-s8x6) pour refusionner.
- git diff dcccbfb32 : seulement les fichiers du lot (kraftstoff, material, demo/global, dokumentation, ln/managementRepository, unterkunft/tankgeld, statistik/sammler + finanzenKraftstoff, MaterialAktionSheet, App.jsx aux 8 lignes accordées, bancs __tests__/audit-kosten, TABLEAU). App.jsx : 22520 lignes.
- Bancs du lot : 17 fichiers, 36 sur 36. Non-régression de 346 fichiers voisins : 5270 sur 5274. wortlaut-459 (×2) est rouge aussi sur dcccbfb32. kontrollen ① et ⑦ sont verts sur dcccbfb32 : ils lisent les lignes de source citées par les fichiers du Gate Sweep, que mes ajouts décalent, et se refabriquent à la pose.
- Voisins : merge-tree à 0 avec stat-kosten 8720754d6, fuhrpark-f1 9e385ea44 et ln-l123 2de44f552. notif-a3-t24 ne conflicte que sur des artefacts LAUF-4/*.json (venus de t23, pas de mon lot). serene-h3-t6b n'est pas rebasée sur t23 ; demo/global.js se résoudra comme convenu (forme serene + mes champs K01/K15) quand elle entrera.

