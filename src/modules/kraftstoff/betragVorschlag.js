// ============================================================
//  KRAFTSTOFF — DER VORGESCHLAGENE BETRAG, die eine Formel des Hauses (25.12.2026 aus logic.js herausgelöst, unverändert). PUR, ohne Import.
//  € = km × (1 + Weg-Toleranz/100) × Verbrauch/100 × Preis, auf den Cent gerundet. Fehlt etwas : null, nie 0.
// ============================================================
const rund2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export function betragVorschlag(km, verbrauchL100, preisEurL, wegToleranzProzent = 0) {
  if (km == null || !(verbrauchL100 > 0) || !(preisEurL > 0)) return null;
  return rund2(km * (1 + (+wegToleranzProzent > 0 ? +wegToleranzProzent : 0) / 100) * verbrauchL100 / 100 * preisEurL);
}
