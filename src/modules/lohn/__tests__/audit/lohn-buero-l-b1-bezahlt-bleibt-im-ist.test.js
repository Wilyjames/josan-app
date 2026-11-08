// 06.11.2026 · lot lohn-buero (L-B1) — le plafond au Soll ne vise QUE les heures NON payées.
// Un Krank PAYÉ (Vollzeit, n°64) reste une heure de travail payée : au-delà du Soll, il entre dans l'Ist
// comme avant. Données inventées (« P-Voll »).
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { nachweisMonat } from "../../nachweis.js";

const MA = { id: "p-voll", name: "P-Voll", vertrag: "vollzeit_168" };
const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } });
const montag = (iso) => { const d = new Date(iso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const ein = (iso, i) => { const d = new Date(iso + "T00:00:00.000Z"); return { id: "v" + i, name: MA.name, maId: MA.id, monday: montag(iso) + "T00:00:00.000Z", tag: (d.getUTCDay() + 6) % 7, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: netMinutes("07:00", "15:30", d), baustelle: "P", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; };
const TAGE = ["01", "02", "05", "06", "07", "08", "09", "12", "13", "14", "15", "16", "19", "20", "21", "22", "23", "26", "27", "28", "29"];   // 21 × 8 h = 168 h = Soll
const OKT = TAGE.map((d) => ein(`2026-10-${d}`, d));

describe("L-B1 : le Krank PAYÉ au-delà du Soll reste dans l'AZK-Ist", () => {
  it("Vollzeit 168 h travaillées + 8 h Krank payé → Ist 176, Aufbau 8", () => {
    const n = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: OKT, kategorien: [{ datum: "2026-10-30", kuerzel: "Krank", stunden: 8 }] });
    expect(n.lohnkosten.kategorien.krank.summe, "le Krank Vollzeit est payé").toBe(120);
    expect(n.azk.ist).toBe(176);
    expect(n.azk.aufbau).toBe(8);
  });
});
