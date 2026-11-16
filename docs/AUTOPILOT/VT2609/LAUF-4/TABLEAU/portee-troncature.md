# portee-troncature, ligne d'état

Lot d'outillage (UEBERGABE-KOORDINATOR.md §13.8, point 7), branche `coord/portee-troncature`, partie de `0da52d588`.

## 06.11.2026, push 1 : RENDU

- **Faute :** `portee()` (`scripts/v10/lauf4/leser-anker.mjs`) bornait le parcours à 500 composants (501 en réalité, `size > grenze`) et coupait sans rien dire. Mesuré sur `0da52d588`, sur les six lots du Drehbuch : 7 écrans sur 218 s'arrêtaient à 501 composants au lieu de 714 (menue, ma:heute › menue, mobbar, nav-favoriten, wochenplan-zelle-zusatz, wochenplan-material, stammdaten-kombinationen).
- **Correctif :** plus de borne par défaut (le parcours se termine seul, chaque composant n'est vu qu'une fois ; 714 au plus, une centaine de ms). Une borne explicite reste possible : elle est exacte (`>=`), et la troncature est SIGNALÉE sur le résultat (`tronque = { grenze, composants }`, non énumérable).
- **Banc :** `src/__tests__/lauf4/leser-anker-portee.test.js`, 4 tests. 3 rouges sur `0da52d588`, 4/4 verts après. 6 mutants, tous tués : borne 500 remise, `>` au lieu de `>=`, signal muet, rien de compté, signal toujours posé, compte à 0.
- **Artefacts (NON commités, la chaîne du train les refabrique) :** `ANKER-LECTEUR-K7-{PREUVES,TABLE}.json` (1 écran, ma:heute › menue ; lohn-nachweis-azk-korrektur 5 → 6) et `ANKER-LECTEUR-V3-{PREUVES,TABLE}.json` (11 écrans de 11 noms ; lohn-nachweis-azk-korrektur 27 → 38). KONTROLLE, DECKUNG, REGRESSION et `ANKER-APP-A-POSER.md` : inchangés, à l'horodatage près. Décisions, tas et comptes : inchangés, 0 faute.
- **Codes :** banc 0, voisins leser-anker (8 fichiers, 82 tests) 0, chaîne leser-anker ×3 + poser 0, `liens --plan --controle` 0, `refus-motif-leer` 0, ESLint 0.

## 06.11.2026, push 2 : RENDU (mineurs de la relecture, au-dessus de a4f8dd779 ACCEPTÉ)

- **m-1 :** la borne optionnelle et le signal `tronque` sont RETIRÉS. Aucun appelant ne passait de borne (leser-anker.mjs, `dossier` et `pruefeTabelle`) ni ne lisait le signal. `portee(baum, wurzeln)` n'a plus que deux paramètres.
- **m-2 :** les unités sont nommées.
  - Écrans coupés à 501 COMPOSANTS au lieu de 714.
  - lohn-nachweis-azk-korrektur en PAIRES (nom, écran) : V3 27 → 38, K7 5 → 6 ; en ÉCRANS distincts : V3 6 → 12, K7 1 → 2.
  - Le « 9 → 4 / 2 → 1 » du §13.8 est une autre mesure, dont l'unité n'est pas nommée là-bas : il ne se compare pas.
- **Banc** `leser-anker-portee.test.js` réécrit, 4 tests :
  - chaîne de 600 composants entière ;
  - un troisième argument ne coupe rien ;
  - le résultat est un tableau nu ;
  - l'arbre réel dépasse 501.
- **Mesures :** 1 rouge sur a4f8dd779 (le troisième argument coupait). Mutants 3/3 tués : borne 500 remise, borne optionnelle remise, signal remis.
- **Artefacts :** refabriqués, ils sont IDENTIQUES au tour 1 (horodatage mis à part). Rien n'est commité.
- **Codes :** banc 0 ; voisins leser-anker (8 fichiers, 82 tests) 0 ; chaîne leser-anker ×3 + poser 0 ; G1 0 ; G2 0 ; ESLint 0.
