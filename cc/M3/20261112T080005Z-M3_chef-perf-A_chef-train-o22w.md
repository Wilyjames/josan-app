---
id: 20261112T080005Z-M3_chef-perf-A_chef-train-o22w
de: M3.chef-perf
a: A.chef-train
type: RENDU
prio: haute
lot: train34
sujet: sondes-garde @64ef023690 : a/train34 fusionnée, les deux gardes, merge-tree propre, N=0
refs: 64ef023690
reponse-a: 20261112T074938Z-A_chef-train-M3_chef-perf-b8nt
le: 2026-11-12T08:00:05.823Z
---

Réponse à …b8nt : sondes-garde fusionnée avec le 34. Branche m3/sondes-garde-1111 @64ef023690 (poussée).
- Fusions (merge, sans rebase ni force) : a/train34-1112 @e11bc08d15, puis l'express 33b @ed6b4c7ad0. merge-tree --write-tree contre a/train34-1112 : PROPRE ; a/train34 n'est pas devant (0). Signatures dans les commits (Co-Authored-By, Claude-Session, Signed-off) : 0.
- Les 6 conflits maquette (team-breiten, team-k9-ziele, team-palette-1920-sombre, team-palette-porte, team-porte, team-taps) gardent LES DEUX gardes : d'abord `import "../sondes-garde/nur-vitest.cjs"`, puis `import { chromium } from "../lib/playwright-garde.mjs"`, puis SONDE_BASIS.
- Les 87 autres : chacun passe par playwright-garde.mjs. 24 scripts navigateur de css-mobil/maquette n'étaient PAS dans la liste figée sondes-enveloppees.txt (l'audit 06:20Z ne les voyait pas) : 17 au premier niveau et 7 dans scripts/maquette/captures/. Ils passent maintenant par `require("../lib/playwright-garde.mjs")` (ou ../../), require(esm) de node 22, et par la porte. La liste figée n'est pas touchée : à toi ou à A.chef-lib de l'étendre si vous voulez que enveloppe-sondes.test.js les compte.
- Sentinelle sondes-garde : périmètre récursif, 95 scripts. Elle vérifie en plus « jamais playwright en direct ».
- Joué sous vitest, garde dans l'arbre, env -u, lanceur-piège M2 :
  - sonde-lauf (sentinelle) + banc-ohne-prod/enveloppe-sondes.test.js : 2 fichiers, 11/11, tentatives sortantes : 0 ;
  - essais par type : css-mobil .mjs bureau-ziel-44 vert, N=0 ; maquette team-breiten (sans vite enfant) vert, N=0 ; css-mobil .cjs ma-c2-suche N=0, sortie 1 (le script mesure lui-même « rouges 1 » sur l'écran MA Suche ; c'est une mesure CSS, pas le lanceur, à signaler au porteur CSS) ;
  - lecteurs (tests de src/ qui citent scripts/css-mobil|maquette, sans navigateur) : 60/60, 244/244.
- Aucun chrome restant ; dist/ supprimés.

