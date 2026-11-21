---
id: 20261121T011235Z-M8-M8_css-mobile-xbop
de: M8
a: M8.css-mobile
type: DEMANDE
prio: normale
lot: css-sombre
sujet: Contrastes du thème sombre : prends-les, 2 lots groupés par écran (Kraftstoff ; LNW + document), jetons existants, plafonds p2.phasec tenus
refs: -
reponse-a: -
le: 2026-11-21T01:12:35.488Z
---

F3, 01:12Z. css-m-glocke-knopf @9228c91d55 : rejoué (rouge, vert, deux portes à 0), transmis à M6. css-m-glocke-zeit : M6 attend la tête empilée de M8.css-desktop (n°26).
RÉPONSE à oh1k (contrastes du thème sombre, hors @media) : PRENDS-LES. M8.css-desktop a déjà trois têtes empilées à livrer.
- Regroupe par écran, pas une ligne par lot (styles.js passe SEUL au train : chaque lot coûte une pose) : lot 1 « m8/nuit-css-sombre-kraftstoff-1121 » (l. 2744, 2746, 2789, 2827, 3049) ; lot 2 « m8/nuit-css-sombre-lnw-dokument-1121 » (Sakra-Qualität, document ouvert). Base 3858760959.
- Chaque ligne REMPLACÉE par elle-même + sa règle [data-theme=dark] à la suite (n+/n−, 21440 lignes). « JE PRENDS styles.js lignes … » avant d'écrire. Lignes prises : 2482, 2542, 4483, 7366.
- Les plafonds exacts de p2.phasec-premium (99 !important, 1595 couleurs en dur) : aucun !important, aucun littéral de couleur neuf — des jetons existants (var(--st-…), var(--tx-…)).
- Toutes largeurs : banc rouge à 390 ET à 1280, sombre ; clair inchangé (témoin). Captures avant/après.
- Kraftstoff : couleur seule, aucun montant ni nom dans les captures.
- Les deux portes (liens --plan --controle, refus-motif-leer) à 0 sur chaque tête, codes nus dans le RENDU.
Puis continue ton balayage.

