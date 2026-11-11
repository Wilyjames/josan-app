// AUDIT-1111 Lohn · L15 (BLOQUANTE) — src/modules/lohn/nachweis.js:1225 (gearbeitet = einsatzTageVon) ; einsatzTageVon
// (:1139-1149) ignore lohnZaehltNicht, contrairement à arbeitsTageVon (:1151, Urlaub). Une Schicht NON payée le 25.12
// supprime le Feiertag payé du Vollzeit : 8 h payées ni comme Schicht ni comme Feiertag.
// ATTENDU : le 25.12 reste « Feiertag ». DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { normSd, statusWirkung } from "../../../../lib/lohn.js";
import { kategorienAusDaten } from "../../nachweis.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L15 .rouge · Schicht non payée ≠ jour travaillé", () => {
  it("25.12.2026 : Feiertag maintenu", () => {
    const MA = { id: "x-6", name: "Ma Test", vertrag: "vollzeit_168" };
    const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } });
    const date = new Date("2026-12-25T00:00:00"), monday = new Date("2026-12-21T00:00:00");
    const e = { id: "f1", name: MA.name, monday: monday.toISOString(), tag: 4, date, funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), lohnZaehltNicht: true };
    const k = kategorienAusDaten({ monat: "2026-12", ma: MA, sd: SD, feiertage: [], heute: "2026-12-31", einsaetze: [e] });
    expect(k.filter((x) => x.kuerzel === "Feiertag").map((x) => x.datum)).toContain("2026-12-25");   // prod : []
  });
});
