# PREUVE-H3-C1 — serene-H3 tour 6 bis, première relecture adverse par C

Tête relue : **472d66bba** (origin/coord/serene-h3-t6b, 5 commits sur d61b5c158, arbre 5c90a1105). Relecteur : C.rel-serene, 06.11.2026.

## VERDICT : ACCEPTÉ avec mineurs — les 4 grappes (verwaltung, chat+backup, FG, portes) et l'épingle

## Identité
- `git diff d61b5c158 472d66bba | git patch-id --stable` = 9b718b682bb8 (annoncé : conforme).
- Par grappe : vw 417b9d17c7fa · chat+backup d71cae3f8a3a · FG 2c935d482a4e · portes 4bc895a597c8 · épingle dbd983b2a558 : tous conformes. FG et portes : patch-id identiques à ceux acceptés au t4.
- backup.js est identique à 118fa68c4 (t6), que j'ai relu à part (preuve e14df456a sur coord/preuves-serene-h3).

## Portes
- Build prod : 0. Invariants : App.jsx 22520 (non touché), roles.js 1901, styles.js 21440 ; verwaltung/repository.js 3946, FG 1845.
- ESLint sur les 24 sources touchées : **1 erreur**, `verwaltung/repository.js:489` `LEERE_AKTE` inutilisée (ses 5 usages de la base ont été retirés par le lot).
- `liens.mjs --plan --controle` et `refus-motif-leer.mjs` : absents de l'arbre, non jouables.

## Bancs
- h3-module (14 fichiers) + rel5 du relecteur t5 : 15/15 fichiers, 213/213 tests.
- Voisins (452 fichiers qui importent les sources touchées, plus les bancs du lot) : 450 verts, 1 skipped, 1 rouge `umzug/kern-schreib-zeile-pglite` (k2, « même milliseconde »). Rejoué seul : 38/38 sur la tête ET sur la base → délai sous charge, non imputable.

## Bloquant X1 du t5 (ma sonde rel5, inchangée)
| | t5 1468889f6 | t6 bis 472d66bba |
|---|---|---|
| X1-401 | ROUGE (le retour efface KW39) | VERT (refus nommé) |
| X1-503 | ROUGE | VERT |
| X2 | ROUGE | VERT |
| X4 | vert | vert |
Sonde de C `sonde-tick` : en t5 comme en t6 bis, le cas « photo d'abord » perd KW39. C'est le mineur DÉCLARÉ (une microtâche, avec une doublure qui règle deux lectures dans une seule tâche). Aucune perte réelle prouvée → je ne le rouvre pas (décision de A).

## werksReset (9 magasins mixtes)
- WERKSRESET_GEMISCHT = les 9 ; GEMISCHTE_BEREICHE = 9 ; aucun n'est dans KOMPLETT_LEEREN (69).
- Chaque `sGet(k, {})` des 9 (global.js:751-842) est suivi d'un `h3MischSicher` sur la même ligne, et l'écriture est conditionnée (`if (h3Xx)`). Le refus avant toute destruction est posé à l.651, juste après la photo, notes par lecture.
- Sortie partielle : retour `nichtGelesen` (l.950), écran (DiagnoseView, R6), journal `nachher` et `bereiche` (l.921/929), cloche (l.938/939).

## Mutants de C
- backup (sur 118fa68c4, backup.js identique) : 6 tués sur 9 (M1 l.758, M2 l.838, M3, M6 l.816, M7 jugement en fin, M8 l.784) ; survivants M4 (plus strict, équivalent), M5 et M5b (notes dans un état de module : le banc X2 ne les distingue pas).
- verwaltung/werksReset (bancs de la grappe, 131 tests) : tués V1 (fin de photo seule), V2 (h3MischSicher toujours vrai), V3 (koordination retirée des 9), V4 (journal partiel), V7 (garde du registre ouverte), V8 (refus avant destruction retiré). Survivants : V5/V5b (la cloche partielle : titre ET texte remis comme à la base, 131/131 verts : **non mesurée**) et V6 (moitié leseFehler de h3SicherGelesen : ceinture déclarée inatteignable, équivalente).

## merge-tree
- prod a1f95e4a4 : 1 conflit, `sim5-t6u-cascade-16…test.js` = l'épingle (commit 5), même valeur 2422 que la prod (974376f61), seul le commentaire diffère → le commit 5 est à ABANDONNER à la pose.
- coord/h2-bis : idem, la même épingle seulement. coord/lenteur : rc 0.
- **k3/deploy-t23 : 3 conflits**, l'épingle + `durchfuehrung/repository.js` et `zeitbefund/repository.js` (portes de geste contre hotfix Schicht 06629459c et ist-maid 7b46865ea/9a569fb18). La grappe portes devra être reposée sur le t23.

## Mineurs
1. Cloche de la sortie partielle (global.js:938-939) non mesurée : le mutant V5b survit.
2. ESLint `verwaltung/repository.js:489` : `LEERE_AKTE` est morte.
3. Notes par appel non discriminées par X2 (mutants M5 et M5b survivants).
4. Microtâche sGet → h3L : déclaré, gardé (décision de A).
