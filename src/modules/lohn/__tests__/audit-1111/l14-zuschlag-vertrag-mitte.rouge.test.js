// AUDIT-1111 Lohn · L14 (BLOQUANTE) — src/modules/lohn/nachweis.js:274 (mitZuschlag = contrat de FIN de mois) →
// :586/:619 (summe = mitZuschlag ? … : 0) : un passage en cours de mois à un contrat « _oz » efface au Nachweis les
// Zuschläge des jours d'AVANT. La paie (lohnVoll, berechneLohnMonat) garde 32,50 € ; le Nachweis signé dit 0.
// Contredit lib/vertrag.js:74-75 (L-M9). ATTENDU : Nachweis = paie. DONNÉES INVENTÉES.
import "../../../../__tests__/_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import process from "node:process";
import { normSd, statusWirkung, netMinutes, lohnVoll } from "../../../../lib/lohn.js";
import { vertragWechsel } from "../../../../lib/vertrag.js";
import { nachweisMonat } from "../../nachweis.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L14 .rouge · NZ d'avant le changement de contrat", () => {
  it("nuit du 05.10 sous Vollzeit, contrat _oz dès le 16.10 : NZ du Nachweis = NZ de la paie", () => {
    const MA0 = { id: "x-5", name: "Ma Test", vertrag: "vollzeit_168" };
    const MA = { ...MA0, ...vertragWechsel(MA0, "teilzeit_80_oz", "2026-10-16") };
    const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 20 } } });
    const monday = new Date("2026-10-05T00:00:00"), date = new Date(monday);
    const e = { id: "n1", name: MA.name, monday: monday.toISOString(), tag: 0, date, funktion: "100 SI", von: "22:00", bis: "06:00", net: netMinutes("22:00", "06:00", date), status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
    const paie = lohnVoll(SD, e, e.date).zu.sum;
    expect(paie).toBeGreaterThan(0);
    const n = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: [e], kategorien: [] });
    expect(n.lohnkosten.zuschlaege.nz.summe).toBeCloseTo(paie, 2);   // prod : 0
  });
});
