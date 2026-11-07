# PREUVE K12 · T1 · C.rel-k12 · 07.11.2026

Tête relue : `d588de8f6` (coord/l4-k12-t24), base `39f14f7cc` (train 24, prod).
patch-id --stable : c9d6737336b45ef5ec22527e15cb2b7ba44c8dba — CONFORME au RENDU.

## Portes (une fois, TZ=Europe/Berlin)
- vitest gate-sweep, seiten-abdeckung, register-spalten, register-tafel : 4 fichiers, 138/138 verts.
- scripts/v10/lauf4/liens.mjs --plan --controle : EXIT=0 ; refus-motif-leer : EXIT=0.
- ESLint fichiers touchés : EXIT=0 ; vite build : EXIT=0.
- Invariants : src/legacy/App.jsx 22520, src/lib/roles.js 1901, src/styles.js 21440 (fichiers non touchés).
- seiten-abdeckung.json suivi = dérivation (aucun artefact écart en /tmp/josan-artefakte) ; gate-sweep.json : écart = empreinte du lecteur seule (annoncé).
- Preuve citée chefin-lohn-export : BEWEIS-BANC-2026-12-04.jsonl:68 dit `"verdict":"PASS"`, installée par a564b526a (course 10), pas à la main.
- merge-tree contre origin/k3/deploy-t24d : propre. Branches coord/* en conflit (dispomsgs-garde, notif-a3-t24, refonte-fix-a3/b3) : conflits hors des fichiers de K12 (bases anciennes).

## Mutants (9)
| # | Mutation | Résultat |
|---|---|---|
| M1 | warumOffen écran → toujours « wartet » | tué (2 rouges) |
| M2 | phase F perdue | tué (2) |
| M3 | « kein Geste » forcé | tué (2) |
| M4 | motif posé sur PASS/FAIL | tué (3) |
| M5 | lignes `veraltet` comptées fraîches | tué (1) |
| M6 | summeWarum compté double | tué (1) |
| M7 | JSON : chefin-lohn-export banc → FAIL | tué (1, ㉒) |
| M8 | JSON : chefin-lohn-export banc → {stand:PASS} SANS preuve | **SURVIT** (138/138) ; sur la BASE 39f14f7cc le même mutant est TUÉ (1 rouge) |
| M9 | JSON : un « ohne Zeile » réécrit « wartet » | **SURVIT** |
| M8b | JSON : mitarbeiter-schicht-bestaetigen banc FAIL → PASS sans preuve | SURVIT (préexistant) |

## Constats
- MAJEUR (introduit) — src/__tests__/gate-sweep.test.js:1842 : `if (z && z.banc && z.banc.beweis && z.banc.beweis.datei)` saute la cellule sans preuve. Une cellule ㉒ repeinte PASS sans preuve passe ; l'ancienne garde la rougissait. Assertion affaiblie.
- MAJEUR (préexistant, non bloquant pour ce paquet) — seiten-abdeckung.test.js:1414-1418 : quand le fichier suivi diffère de la dérivation, le banc écrit un artefact en /tmp et RESTE VERT ; la GARDE §11 vérifie LAUF4 (dérivé), jamais le fichier que l'écran lit. Un PASS peint à la main ou un motif réécrit dans le JSON n'est vu par aucun banc du lot (M8b, M9) : progrès de l'app qui peut exister seulement dans le JSON.
- MINEUR — gate-sweep.test.js:1795 : le titre de ㉒ dit encore « la cellule reste rouge ».
