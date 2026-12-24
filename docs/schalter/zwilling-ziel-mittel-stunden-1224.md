# zwilling:ziel_mittel_stunden_1224 — les heures « möglich » d'un plan comptent véhicule, lit et matériel (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["zwilling:ziel_mittel_stunden_1224"] = "an"` — **livrée AUS** (absente). Elle ne vaut qu'avec `zwilling:ziel_alle_quellen_1224` et `zwilling:ziel_mittel_suche_1224` allumées. Client seulement ; aucune migration, aucune écriture.
Modules : `src/modules/v2/ansicht/inverse/alleQuellen1224.js` (`ohneMittel`), `reelWelt.js`.

**Retour / Rückweg** : « aus » ou absente → les deux cartes telles qu'avec les deux premières clés, à l'octet.

## Le défaut

Onglet « Vergleich » des réglages du Zwilling, cartes « Ziel suchen » et « Strategie ». Le chiffre du haut disait « 576 Std. möglich, wenn bestätigt » et, une ligne plus bas, le moteur disait « Material: 3 bereit, 3 nicht möglich (72 Std.) » : les heures du plan comptaient des Schichten que le moteur refuse. De même « Ohne Option: 1152 Std. » avec 160 Std. refusées.

## Ce qui change, clé allumée

- Chaque plan (Referenz, sparsam, robust) : ses heures ne comptent plus une Schicht que véhicule, lit ou matériel refusent AVEC L'ÉQUIPE DE CE PLAN. Une Schicht refusée par deux domaines compte une fois. La ligne « Mit diesem Team » commence par « 72 Std. nicht mitgezählt: Material fehlt in 3 Schichten ».
- La phrase d'en-tête (« „Sparsam“, … Std. möglich ») suit le même chiffre.
- Strategie : « Ohne Option » et le gain de chaque option sont comptés de la même façon, avec l'équipe du plan retenu pour chaque calcul. La ligne du bas commence par « 160 Std. nicht mitgezählt: Fahrzeug, Unterkunft oder Material fehlt ». La Langzeitmiete garde son calcul (moteur des véhicules).

## Ce qui ne change pas

L'ordre des plans (le rang 8.2 reste celui du moteur de la recherche). La recherche ne remplace pas une personne pour sauver un véhicule : elle dit ce que le moteur refuse. « zu bestätigen » compte toujours (« möglich, wenn bestätigt »). Rien n'est écrit.

## Essais

`src/modules/v2/ansicht/inverse/__tests__/mittel-suche-1224.test.js` (10, dont 2 pour ce pas). Banc, données inventées : 576 → 504 Std. (= 576 − 72), 552 → 504 (= 552 − 48), Strategie 1152 → 992 (= 1152 − 160).
