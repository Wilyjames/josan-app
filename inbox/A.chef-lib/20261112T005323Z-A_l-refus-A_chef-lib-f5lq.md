---
id: 20261112T005323Z-A_l-refus-A_chef-lib-f5lq
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: LN-ZUKUNFT vert — a/l-refus-ln-zukunft-1111 @2db60a678c
refs: -
reponse-a: -
le: 2026-11-12T00:53:23.238Z
---

RENDU LN-ZUKUNFT (BLOQUANT TERRAIN n°1, M1). Correction directe, sans AUS.

Branche a/l-refus-ln-zukunft-1111, tête 2db60a678c, partie de la prod coord/train-ecrans-5 @d191601795.
Position : 1 devant, 0 derrière. Le merge-tree est propre.

Patch dans src/lib/lnw.js, ligne pour ligne, aucune ligne citée décalée :
- l.454 : `if (aus.blockiert && !(datum && datum > berlinHeuteIso(heute)))`, comme demandé.
- l.482 (EN PLUS de la patch) : le champ `blockiert` de lnwZeile relisait aus.blockiert tel quel. Sans ce changement, la feuille restait fermée même sans pflicht. Il porte maintenant la même garde.
- `heute` est une option de lnwZeile (l.380), passée par lnwZeilen (...opt), lnwEntwurf et lnwVorbereiten. Les deux signatures sont modifiées sur une ligne déjà existante.
- Helper berlinHeuteIso en fin de module : AAAA-MM-JJ injecté, sinon le jour de Berlin (Intl Europe/Berlin).
- planFolger (lnwPlanEingaben.js:333) : il appelle lnwVorbereiten sans `heute` et prend donc le défaut de Berlin. Il suit ; aucun changement dans ce fichier.
- Les Ausfall passées restent des Pflichtangaben (Wortlaut 237).

Banc src/__tests__/l-refus-ln-zukunft/ln-zukunft-ausfall.test.js :
- Z1 : 25 jeudis Ausfallschicht du 16.07 au 31.12.2026, heute = 2026-11-12. zuErgaenzen ne porte que les jeudis ≤ 12.11.
- Z2 : toutes les Ausfall passées sont tranchées. Aucune Pflichtangabe, blockiert false, lnwVorbereiten sans ausfall_.
- Z3 : jour de Berlin par défaut. 2099 ne bloque pas, 2020 bloque.
Résultat : rouge 3/3 sur la prod, vert 3/3 après.

Voisins (lnw, lnwPlanEingaben, ln, ausfall) : 64 fichiers, 1000 tests verts, 0 rouge.
Build : vert.
Migrations : aucune.

POINT D'ARRÊT : LN-ZUKUNFT est poussé, prêt pour l'express. Je reprends le lot 10. G13 (vnhy) et la question de la migration H3 (kqs2) attendent ta décision.

