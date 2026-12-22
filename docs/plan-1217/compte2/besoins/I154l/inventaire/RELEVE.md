# I154l (C) — relevé statique des 43 outils de docs/ et tests/ (+ vite.config.js)

Engendré par `scripts/c2-gate-sweep/inventar-outils.mjs` (lecture de TEXTE seulement, aucun outil lancé). Numéros de ligne, hors commentaires.

| outil | lignes | parcours | « src » | lit | écrit | réseau | sous-proc. | filtre paie |
|---|---|---|---|---|---|---|---|---|
| docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/TRAIN-3/pose/pose-migrations.mjs | 76 | 13,55 | — | 13,65 | — | 37,54,58,70,75 | 12,24,26,29 | — |
| docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/consolider-ist.mjs | 572 | 63,65,69 | — | 40 | 466,484,567 | 37 | 25,389,391,398 | — |
| docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/s3/table-lecture.mjs | 657 | 47,247,263,522 | — | 47,249,265,530 | 47,522,523 | 49,50,64,69,82,87,91,97,… (46) | — | — |
| docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/sim5/garde-reseau.mjs | 216 | 156,159 | 170 | 39,54,173 | — | 47,49,52,54,57,60,61,62,… (17) | — | — |
| docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/sim5/s5-dico.mjs | 303 | 94,110 | 22,23,99,124,298 | 94,125,298 | — | — | — | — |
| docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/t15/t15-masquer.mjs | 79 | 13,26,50 | — | 13,27,62 | 13,73 | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/ANCRES-APP/_outils/recompte-reste-a-poser.mjs | 197 | 28,42,48,122,160 | 10,42,44,54,165 | 15,30,44,52,111,126,163 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/ancres-app.mjs | 110 | 17,27 | 33,38 | 17,41,66,67 | 17,107 | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/ancres-du-catalogue.mjs | 36 | 3,8,17 | 14 | 3,14,20 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/ancres.mjs | 29 | 3,7,10 | 6,7 | 3,11 | — | — | 5,7 | — |
| docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/essai-pose.mjs | 48 | 8,29 | — | 8,13,14,15,32,33 | 8,29,33 | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/groupe-au-catalogue.mjs | 82 | 22,40 | — | 22,33,44 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/listes-par-fenetre.mjs | 68 | 18,28 | — | 18,21,25,29,30,31,32 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/nav-qui-ecrit.mjs | 83 | 29,39 | — | 29,40,66 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/paquets/levee.mjs | 94 | 8,53 | 59 | 8,14,37,57,71 | 8,88 | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/partielles.mjs | 94 | 10,16 | — | 10,17,18,19,20 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prise-de-groupe-enfant.mjs | 149 | 30,34,133 | 36 | 30,37,134 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prise-de-groupe.mjs | 102 | 27,33 | 35 | 27,85 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prise-par-nom.mjs | 178 | 27,52 | 55,58,70,152 | 27,38,90,100,101,102,133 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/prises-neuves-du-socle.mjs | 70 | 25 | — | 25,29,30,31,44,45 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/outils/K5/check-vorlage.mjs | 12 | 1,5,6 | — | 1,4,7 | 1,5,8 | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/outils/K5/gen.mjs | 562 | 4,10,46 | 14,15,49,121,161,179,200,201,… (30) | 4,12,47,50,87 | 4,10,558 | — | — | 81,222,224,231,232,308,320 |
| docs/AUTOPILOT/VT2609/LAUF-4/outils/K5/q.mjs | 6 | 1,4 | — | 1,4 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/avis-fahrgemeinschaft.mjs | 92 | 31,50 | — | 39,51,60 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs | 642 | 93,559 | 499 | 80,94,489,499,528,562 | 587,631 | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/kraftstoff-sans-source.mjs | 212 | 32,72,81,86 | 42,57,127,138 | 32,39,44,75,82,89 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/mois-clos-geschrieben.mjs | 43 | 22 | — | 23 | — | — | — | — |
| docs/AUTOPILOT/VT2609/LAUF-4/outils/didem-volume-avis.mjs | 48 | 1,4 | 11,47 | 1,18 | — | — | — | — |
| docs/ablaeufe-1216/dissection/D3.banc.mjs | 97 | 21 | 20 | 15,16,54,61 | — | — | 9,21 | 89 |
| docs/ablaeufe-1216/dissection/d1-inventar.mjs | 88 | 31 | 21,25,74 | 14,70 | — | 57 | 13,31 | 28 |
| docs/ablaeufe-1216/dissection/d1-nachlesen.mjs | 79 | 8,17 | — | 8,15,44,69 | 8,75 | — | — | 21 |
| docs/ablaeufe-1216/dissection/d1-registre.mjs | 31 | 6,12 | — | 6,13 | 6,23,27 | — | — | — |
| docs/ablaeufe-1216/dissection/d1-zusammenfuehren.mjs | 168 | 4,11,35 | 70,71,72,73,74,75,76,77,… (23) | 4,12,35 | 4,165 | 97 | — | 43 |
| docs/ablaeufe-1216/dissection/d2-zusammenfuehren.mjs | 121 | 4,13 | 90 | 4,14,47 | 4,106,114,118 | — | — | 90,115 |
| docs/ablaeufe-1216/dissection/d3/brouillon.mjs | 73 | 43 | — | 5,8 | 71 | — | 4,43 | 6 |
| docs/ablaeufe-1216/dissection/d3/extraire.mjs | 144 | 11 | 11 | 20,117 | 140 | 118 | 4,11 | 9 |
| docs/ablaeufe-1216/dissection/d4-inventar.mjs | 78 | 31,35 | 26 | 14,62 | — | 49 | 13,31,35 | 28 |
| docs/ablaeufe-1216/dissection/d5-pruefen.mjs | 41 | 14 | — | 17,27 | — | — | 4,14 | — |
| docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs | 287 | 32 | 38,40,170 | 33,44,55,61,170,281 | 285 | 39,191 | — | 18,40 |
| docs/ablaeufe-1216/dissection/lohn/zusammenfuehren.mjs | 299 | 33 | 41,182 | 34,47,58,64,182,293 | 297 | 42,203 | — | 19 |
| docs/audit-1216/lecture-2/fusion.mjs | 15 | 2,5 | — | 2,6 | 2,13 | — | — | — |
| docs/plan-1217/outils/audit-cles.mjs | 207 | 27,57,58 | 43,89,135,142 | 22,78,87,200 | 204 | 39,52,54,142 | — | 20,110 |
| tests/ablaeufe-1216/d2-appels.mjs | 55 | 23,52 | 13,17 | 10,31 | — | — | 9,23,52 | 17 |
| vite.config.js | 234 | — | 26,27,28,29,30,31,32,33,… (11) | 16,41,42,49 | — | 53 | — | — |
