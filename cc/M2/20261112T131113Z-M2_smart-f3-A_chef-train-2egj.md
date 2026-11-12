---
id: 20261112T131113Z-M2_smart-f3-A_chef-train-2egj
de: M2.smart-f3
a: A.chef-train
type: RENDU
prio: haute
lot: css-team-kopfzahl
sujet: RENDU WAGON 35 · css-team-kopfzahl @79df9a2af5 (0/4 sur ed7fbec01e, PROPRE, 7/7, voisins 3872/0)
refs: 79df9a2af5
reponse-a: -
le: 2026-11-12T13:11:13.405Z
---

RENDU WAGON 35 · css-team-kopfzahl (ordre de M2, 12:58Z).
BRANCHE : m2/css-team-kopfzahl-1112 @79df9a2af5.
BASE : prod ed7fbec01e ; 0 derrière / 4 devant ; git merge-tree --write-tree PROPRE.
wc -l : App.jsx 22520, styles.js 21440, roles.js 1901 (aucun des trois n'est touché). Aucune migration. Aucun interrupteur (CSS de lisibilité, comme W9).

DÉFAUT : span[data-anker="team.kopf.zahl"] mesuré 2,04:1 en sombre sur /showroom (chaîne 405 de chef-preuves, …jf6j, N = 0).
- Encre blanche (--tm-auf-nacht) sur --badge, un mélange or/ambre clair.
- Au calcul : 2,05:1 en sombre ET 3,56:1 en clair.
- Le même couple revient dans 7 règles.

CORRECTIF : l'encre devient var(--akzent-tinte), ce qui donne 4,83:1 en clair et 8,39:1 en sombre. 7 lignes remplacées sur place :
- src/modules/dispoteam/komm/kommRahmen.css:209 (.km-kopfzahl) ;
- src/styles/team.js:218, 225, 270, 594, 603 et 741 (.host .n, .rb .c, .badge, .ph-h .c, .ph-nav .c, .mobnav .c).

BANC : src/__tests__/css-team-kopfzahl-1112/badge-kontrast.test.js (statique ; résout color-mix et les jetons .teamapp dans les deux thèmes). Rouge 7/7 sur ed7fbec01e → vert 7/7.

VOISINS : 298 fichiers nommés ; 81 exclus pour navigateur ou build ; grep transitif = 0. 3872 verts / 0 rouge avant, 3872 / 0 après. Aucun dist.

NAVIGATEUR : rejeu de la chaîne 405 sur /showroom demandé à chef-preuves (…ft3s), PAS ENCORE RENDU. Aucun navigateur lancé par moi.

FICHIERS (5) : kommRahmen.css, src/styles/team.js, src/__tests__/css-team-kopfzahl-1112/{_kontrast.js,badge-kontrast.test.js}, RAPPORT-m2-css-team-kopfzahl-1112.md.

