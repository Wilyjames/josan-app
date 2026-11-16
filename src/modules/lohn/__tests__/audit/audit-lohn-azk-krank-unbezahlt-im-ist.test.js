// AUDIT (adverse, 06.11.2026) — volet buero-absences. Données inventées (« P-Wes »).
// Wortlaut n°64 / n°153 : Krank NON payé hors Vollzeit. azkFolgemonat.js (en-tête) :
// « Ist = Arbeit + BEZAHLTE Abwesenheiten ». Or nachweis.js l.437-441 met le Krank
// NON payé dans l'AZK-Ist → faux Aufbau → le Grundlohn d'heures TRAVAILLÉES est
// retenu en M, puis le même montant est versé en M+1 : le Krank non payé devient payé
// (décalé d'un mois) et le mois de la maladie est amputé.
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { nachweisMonat } from "../../nachweis.js";

const MA = { id: "p-wes", name: "P-Wes", vertrag: "werkstudent_80" };
const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } });
const montag = (iso) => { const d = new Date(iso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const ein = (iso, i) => { const d = new Date(iso + "T00:00:00.000Z"); return { id: "e" + i, name: MA.name, maId: MA.id, monday: montag(iso) + "T00:00:00.000Z", tag: (d.getUTCDay() + 6) % 7, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: netMinutes("07:00", "15:30", d), baustelle: "P", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; };
const OKT = ["01", "02", "05", "06", "07", "08", "09", "12", "13", "14"].map((d) => ein(`2026-10-${d}`, d));   // 10 × 8 h = 80 h = Soll Werkstudent
const KRANK = [{ datum: "2026-10-26", kuerzel: "Krank", stunden: 8 }, { datum: "2026-10-27", kuerzel: "Krank", stunden: 8 }];

describe("AZK : un Krank NON payé (Werkstudent) ne doit déplacer aucun euro", () => {
  const ohne = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: OKT });
  const mit = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: OKT, kategorien: KRANK });
  it("octobre : deux jours de maladie non payée ne retirent rien au salaire des 80 h travaillées", () => {
    // mesuré : 1280 € sans Krank, 1040 € avec (−240 € = 16 h × 15 € « einbehalten »)
    expect(mit.lohnkosten.gesamt).toBe(ohne.lohnkosten.gesamt);
  });
  it("octobre : le Krank non payé ne produit pas d'AZK-Aufbau", () => {
    expect(mit.azk.aufbau).toBe(0);   // mesuré : 16
  });
  it("novembre : pas de versement « Vormonat-Aufbau » pour des heures de maladie non payée", () => {
    const NOV = ["02", "03", "04", "05", "06", "09", "10", "11", "12", "13"].map((d) => ein(`2026-11-${d}`, "n" + d));
    const n = nachweisMonat({ monat: "2026-11", name: MA.name, sd: SD, einsaetze: NOV, azkVormonat: mit.azk.neu, azkVormonatAufbau: mit.azk.einbehalten, azkBezahlbar: mit.azk.bezahlbar });
    const n0 = nachweisMonat({ monat: "2026-11", name: MA.name, sd: SD, einsaetze: NOV });
    // mesuré : 1520 € contre 1280 € — les 16 h de Krank non payé sont versées en M+1
    expect(n.lohnkosten.gesamt).toBe(n0.lohnkosten.gesamt);
  });
});
