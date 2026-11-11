
## REPRISE M1.c-divers2 (11.11) — SAUVEGARDE §8, POINT D'ARRÊT
- Fait : fusion (merge) de origin/coord/train-ecrans-5 @ac82d59cc dans la branche, sans conflit ; a/mod-gemeinsam-1111 y était déjà contenue. 0 commit derrière le train.
- Bancs rejoués après fusion (codes nus) : 20 / 146 : 0 ; eslint : 0.
- Migrations : aucune neuve.
- RENDU à A : PAS ENCORE ENVOYÉ (wagon vert, prêt à rendre : tête de cette branche, merge-tree propre avant fusion).
- Fautes reçues non traitées : FAUTE F22b eslint bancs gemeinsam (bus 20261111T040327Z-A_q-f22b-…-x26l, 3 erreurs avec anschlaege) : non traitée, non acquittée ; eslint src/modules/gemeinsam rend 0 ici — à relire contre la candidate.
- POINT D'ARRÊT : arrêté sur ordre de sauvegarde (PROTOCOLE §8). Suite : (1) RENDU de ce wagon à A ; (2) fautes ci-dessus ; (3) revue en profondeur du module (non commencée : fonction, serveur, lenteur, collisions, CSS 390/820/1440).

## FAUTE F22b eslint (bus 20261111T040327Z-A_q-f22b-…-x26l) — corrigée (M1.c-divers2, 11.11)
- src/__tests__/ui-bilanz-qm-breite.test.jsx:14 (banc de gemeinsam/zentralen.js) : `import React from "react";` jamais lu (no-unused-vars) → ligne remplacée par un commentaire (runtime JSX automatique), aucune ligne ne bouge.
- Codes nus : `eslint -c <config a/q-f22b-1111> --quiet` avant 1, après 0 (fichier + src/modules/gemeinsam). Sous la config du train, l.23 `__dirname` no-undef reste (préexistant, levé par la config F22b : globales Node des bancs) — pas touché. vitest ui-bilanz-qm-breite + src/modules/gemeinsam 0 (147 tests).

## FAUTE P043-2 (bus 20261111T085126Z-M1_r16a-…-t9tl) — corrigée (M1.c-divers2, 11.11)
- zentralen.js:46 carte « Kfz-Kosten » promettait « Tank-, Werkstatt- und sonstige Kosten » ; l'écran n'a aucune Kostenart Tank (KFZ_KOSTEN_ART = kfz_steuer, versicherung, leasing, reparatur, sonstiges). → « Steuer, Versicherung, Leasing und Reparaturen je Fahrzeug. » (ligne remplacée ; même mot que l'écran, FuhrparkBereich.jsx:2135).
- Banc repris tel quel de a/parcours-043-1111 @7955ab2088 : src/__tests__/parcours-043-1111/kfzkosten-unterzeile-verspricht-tank.rouge.test.js avant 1, après 0. Bancs qui lisent ZENTRALEN (8 fichiers) 0 ; src/modules/gemeinsam 0 ; eslint 0.
- POINT D'ARRÊT : les 5 fautes de la reprise + P043-2 traitées et poussées. Suite : revue en profondeur pwa, navigation, schale.
