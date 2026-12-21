# Interrupteur `read_from["statistik:datum_klartext"]` — n°242 (nuit 21.11.2026, M8.projektierung, lot `m8/nuit-datum-iso-reste-1121`)

Code : `src/modules/statistik/repository.js` (ligne d'import : `DATUM_KLARTEXT_SCHALTER`, `datumKlartext` ; `zeit` de `rechnungZeitraumSetzen` et de `rechnungZeitraumZuruecksetzen`).
Banc : `src/modules/unterkunft/__tests__/nuit1121-datum-reste.test.js` (⑥ et les témoins). Aucune migration.

## Ce que c'est
La période d'une Rechnung que la Statistik écrit au Verlauf (`vorher` / `nachher`) et dans sa cloche (« RE-… · von – bis → von – bis ») était en jour machine (« 2026-11-02 – 2026-11-30 ») ; toute l'app écrit « 02.11.2026 ».

## AUS (défaut : absente, "", "aus", "ein", true, "AN")
La ligne d'aujourd'hui, octet pour octet : ISO.

## AN (la seule valeur "an")
« 02.11.2026 – 30.11.2026 » au Verlauf et dans la cloche. La comparaison « unverändert » se fait sur le même format des deux côtés : rien d'autre ne change. Les données (`von`, `bis`) restent ISO.

## Qui perd quoi
Personne. Les lignes déjà écrites gardent leur ISO ; seules les nouvelles lignes changent de format.
