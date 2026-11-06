# portee-troncature, ligne d'état

Lot d'outillage (UEBERGABE-KOORDINATOR.md §13.8, point 7), branche `coord/portee-troncature`, partie de `0da52d588`.

## 06.11.2026, push 1 : RENDU

- **Faute :** `portee()` (`scripts/v10/lauf4/leser-anker.mjs`) bornait le parcours à 500 composants (501 en réalité, `size > grenze`) et coupait sans rien dire. Mesuré sur `0da52d588`, sur les six lots du Drehbuch : 7 écrans sur 218 s'arrêtaient à 501 composants au lieu de 714 (menue, ma:heute › menue, mobbar, nav-favoriten, wochenplan-zelle-zusatz, wochenplan-material, stammdaten-kombinationen).
- **Correctif :** plus de borne par défaut (le parcours se termine seul, chaque composant n'est vu qu'une fois ; 714 au plus, une centaine de ms). Une borne explicite reste possible : elle est exacte (`>=`), et la troncature est SIGNALÉE sur le résultat (`tronque = { grenze, composants }`, non énumérable).
- **Banc :** `src/__tests__/lauf4/leser-anker-portee.test.js`, 4 tests. 3 rouges sur `0da52d588`, 4/4 verts après. 6 mutants, tous tués : borne 500 remise, `>` au lieu de `>=`, signal muet, rien de compté, signal toujours posé, compte à 0.
- **Artefacts (NON commités, la chaîne du train les refabrique) :** `ANKER-LECTEUR-K7-{PREUVES,TABLE}.json` (1 écran, ma:heute › menue ; lohn-nachweis-azk-korrektur 5 → 6) et `ANKER-LECTEUR-V3-{PREUVES,TABLE}.json` (11 écrans de 11 noms ; lohn-nachweis-azk-korrektur 27 → 38). KONTROLLE, DECKUNG, REGRESSION et `ANKER-APP-A-POSER.md` : inchangés, à l'horodatage près. Décisions, tas et comptes : inchangés, 0 faute.
- **Codes :** banc 0, voisins leser-anker (8 fichiers, 82 tests) 0, chaîne leser-anker ×3 + poser 0, `liens --plan --controle` 0, `refus-motif-leer` 0, ESLint 0.
