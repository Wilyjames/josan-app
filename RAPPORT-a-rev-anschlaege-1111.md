
## REPRISE M1.c-divers2 (11.11) — SAUVEGARDE §8, POINT D'ARRÊT
- Fait : fusion (merge) de origin/coord/train-ecrans-5 @ac82d59cc dans la branche, sans conflit ; a/mod-anschlaege-1111 y était déjà contenue. 0 commit derrière le train.
- Bancs rejoués après fusion (codes nus) : 29 / 275 : 0 ; eslint : 0.
- Migrations : aucune neuve.
- RENDU à A : PAS ENCORE ENVOYÉ (wagon vert, prêt à rendre : tête de cette branche, merge-tree propre avant fusion).
- Fautes reçues non traitées : FAUTE F22b eslint bancs anschlaege (bus 20261111T040327Z-A_q-f22b-…-x26l) : non traitée, non acquittée ; eslint src/modules/anschlaege rend 0 ici.
- POINT D'ARRÊT : arrêté sur ordre de sauvegarde (PROTOCOLE §8). Suite : (1) RENDU de ce wagon à A ; (2) fautes ci-dessus ; (3) revue en profondeur du module (non commencée : fonction, serveur, lenteur, collisions, CSS 390/820/1440).

## FAUTE F22b eslint (bus 20261111T040327Z-A_q-f22b-…-x26l) — corrigée (M1.c-divers2, 11.11)
- mod-1111-ratio-datum-ruecknahme.test.jsx:1 et rev-anschlaege-1111.test.jsx:1 : `/* global process */` (no-redeclare sous la config F22b) → `import process from "node:process";` (ligne remplacée). Choisi plutôt qu'un commentaire ordinaire : vert AVANT et APRÈS la fonte de a/q-f22b-1111, pas d'ordre de trains à tenir.
- Codes nus : `eslint -c <config a/q-f22b-1111> --quiet` avant 1 / 1, après 0 ; `eslint --quiet src/modules/anschlaege` (config du train) 0 ; vitest src/modules/anschlaege 0 (275 tests).
