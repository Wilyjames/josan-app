# fix:v2_vergleich_nicht_gelesen_1219 — V2 · Vergleich réel : „nicht gelesen“ statt „Alle Schichten bereit.“ (I164c, compte 2)

**Clé** : `read_from["fix:v2_vergleich_nicht_gelesen_1219"] = "an"` — AUS par défaut (absente), client seulement. Elle
n'agit qu'avec `concept:v2_echte_daten_1217` AN. Lue par `src/modules/v2/vergleichng/schalter.js` (`vergleichNgAn`).
**Empfehlung: an** — en même temps que `concept:v2_echte_daten_1217` (règle C1 : sans source, jamais un 0 ni « bereit »).

**Profil** : alle Profile mit dem V2-Vergleich (Büro, Disponent, Geschäftsführung) — personne ne voit « Alle Schichten
bereit. » pour une semaine qui n'a pas été lue.

**Rückweg** : clé absente ou ≠ "an" → le Vergleich d'hier, même objet : l'App est identique, à l'octet (banc
`src/__tests__/c2-vergleich-ng-1219`). Rien n'est écrit ni lu en base : aucune donnée, aucune migration, rien à défaire.

## Ce que fait la clé (avec echte_daten AN)
- **Vergleich réel** (`anschluss/echt.js`, `vergleichRechnen`, code du compte 1 → patch
  `docs/plan-1217/compte2/besoins/I164c/vergleich/`) : Wochenplan non lu → P0 et P1 « zu bestätigen », « Wochenplan nicht
  gelesen. », Std./Teams/Posten « nicht gelesen » (au lieu de « Alle Schichten bereit. », « 0 Std. », « 0 von 0 ») ;
  Wochenplan lu sans aucune Schicht → « Keine Schicht gelesen. ».
- La Krise réelle (I158f §9.5) faisait déjà ce repli pour elle seule ; la clé le pose à la source, pour le Vergleich aussi.

Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne touche ni la paie ni les projets (aucun montant).

## Valeurs par défaut
Aucune valeur à régler : un interrupteur (`vergleichNgAn` = la clé ET `v2EchteDatenAn`).

## Preuve
`src/__tests__/c2-vergleich-ng-1219/vergleich-ng-1219.test.jsx` (mode normal : l'écart mesuré sur la tête ; STRENG=1 :
le patch posé, aucun écart, AUS = l'instantané de la tête à l'octet) et `vergleich-ng-1219-chromium.test.js` (porte A61,
V2Vergleich monté dans Chromium, sans réseau).
