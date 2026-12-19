# I168 · factice-erreichbar-1219 — banc périmé (auteur REPRISE) → patch

Banc : `src/__tests__/quellen-factice/factice-erreichbar-1219.test.js` (REPRISE, 6bc2615bf9 … 51ed7787b2).

## Rouges sur la tête f6a860c6f8, sous wache
1. Sous le surveillant, le banc ne démarre pas : `garde de paie : lecture refusée (maLohnSicht.js)`.
   Sa regex `PAIE` (l. 23) ne contient pas `maLohnSicht.js` : la trace statique **lit** `src/modules/zeitbefund/maLohnSicht.js`.
2. Le surveillant contourné par ce correctif de la regex, on a les 5 rouges signalés par I146e. Tous viennent de la garde `COPIE_V2` :
   le banc attend l'ancienne ligne de `v2/anschluss/schalter.js` (`return { daten: kopie() … }`).
   Le patch I160b (53715369ef, 07:55) l'a rendue plus stricte : avec la clé AN et sans lecteur, on obtient « nicht gelesen » et jamais la copie.
   - ③ SCHLUESSEL kriseWelt.js, krise.js, krise/uebung.js, ergebnis/beispiel.js — garde schalter.js (4)
   - G1 « `kopie()` n'est appelé que sous clé AUS » (1)

## Le patch `factice-erreichbar-1219.patch` (le banc seul, 0 fichier d'app)
- `PAIE` = `PAIE_REGEL` du surveillant (scripts/paie-garde.mjs), `maLohnSicht.js` compris, ∪ `/(^|\/)lohn/i`. Testée AVANT toute lecture.
- `COPIE_V2` accepte les deux formes : avant I160b et depuis I160b.
- G1 : la regex accepte la forme I160b (la copie reste dans la branche AUS). Ajout d'un témoin : « AN sans lecteur réel → daten null, copie jamais construite ».

## Preuve (patch appliqué, puis retiré)
`TZ=UTC` et `TZ=Europe/Berlin`, `node --import $SCRATCH/wache/paie-garde.wache.mjs node_modules/.bin/vitest run <banc> --maxWorkers=1` :
75/75 dans chaque fuseau, `[wache] 268 lectures, 0 paie`, grep failed|skipped vide.

## BESOIN C1
`git apply docs/plan-1217/compte2/besoins/I168/factice-erreichbar/factice-erreichbar-1219.patch`
