# zwilling:vorausblick_kraftstoff_1213

**Clé** : `read_from["zwilling:vorausblick_kraftstoff_1213"] = "an"` (AUS par défaut). Lot N4, 13.12.2026, ligne 134 du
tableau final (concept ch. 7, « organe prévision : … Wochenprognose Kraftstoff »).

**AN** : le Vorausblick de la Lage gagne une partie « Kraftstoff-Prognose (Tankgeld laut Plan) ».
- Elle montre les semaines du plan qui touchent les 28 prochains jours, 4 au plus.
- Chaque KW indique l'argent prévu, le nombre de Fahrten, ainsi que les Fahrten « ohne Preis » et « geschätzt ».
- En bas, la somme des 4 semaines (« mindestens » quand une Fahrt n'a pas de prix).
- Le calcul est celui de l'onglet Buchhaltung (`useWochenPrognosen`, `kraftstoff/wochenPrognose.js`), à partir des
  sources que la Lage donne déjà (plan, Stammdaten : mitarbeiter, preis).
- Plan non chargé ou lecture tombée : « Nicht gemessen » ; calcul en cours : « Wird berechnet … ». Jamais 0 € inventé.
- Sous `zwilling:premium_ueberall_1213`, la partie est rendue en carte propre sous le Vorausblick premium.
- Rien n'est écrit. Aucun calcul de paie.

**AUS** : rien n'est lu ni rendu ; le Vorausblick est celui d'hier.

**Code** : `src/modules/zwillingRegler/etape6/kraftstoffVorausblick.js` (pur),
`etape6/components/VorausblickKraftstoff.jsx`, `etape6/components/Vorausblick.jsx` (montage, nombre de lignes inchangé).
**Banc** : `src/__tests__/n4-modules-1213/d-konzept-zeilen.test.jsx` (134). **Retour** : `read_from` sans la clé.
