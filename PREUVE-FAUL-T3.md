# PREUVE-FAUL-T3 — coord/faul-hors-ligne-t23 dcccbfb32 → e986559c8 (rebase sur le train 23, verdict final)

Relecteur adverse C.rel-faul, 07.11.2026. Tête relue : **e986559c8** (2 commits sur dcccbfb32, prod du train 23).

## VERDICT FINAL : ACCEPTÉ (e986559c8)

## Delta contre 540834a02 (déjà ACCEPTÉ T2)
- patch-id du lot : `git diff dcccbfb32 e986559c8 | git patch-id --stable` = `0982e48c27ee…` ; 6 fichiers (sw.js, ma-vorrat.mjs, vite.config.js, ma-offline.mjs, test, TABLEAU).
- Comparaison ligne à ligne des diffs code+tests (a1f95e4a4..540834a02 vs dcccbfb32..e986559c8) : **seule différence = le test n-2** (délai VORRAT_VERZUG_MS, 7,9 s → pas parti ; 8,1 s → parti). sw.js, plugin, vite.config, banc : identiques.
- Note : la base annoncée f05ae3cac n'est pas la base du lot (merge-base = dcccbfb32) ; merge-tree e986559c8 contre f05ae3cac : rc 0.

## Portes et bancs
- Mutant N9 (délai → 0), survivant en T2 : **TUÉ** — n-2 fermé.
- Tests lot + 8 voisins SW/chunk-plan : 77/77. Build prod 0. ESLint 0. liens --plan --controle 0 ; refus-motif-leer 0 (7820 gestes). App.jsx 22520.
- ma-offline offline : VERT 13/13 hors ligne. coupure (B-1bis) : VERT, 39/39 entrées gardées, 0 perdue.

## Reste ouvert (non bloquant)
- n-1 (vorrat déclenché par un GET même origine servi par le worker) : inchangé, noté en T2.
- Hors lot : garde ?frisch inactive dans sw.js → B.notif.
