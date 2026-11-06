// 06.11.2026 · lot lohn-buero (L-B5) — sortie le DERNIER jour du mois : le mois suivant n'a plus
// d'Einsatz, l'Aufbau retenu reste dû et se verse quand même. Et deux mois après, plus rien. Données inventées (« P-End »).
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { mitarbeiterEntfernen } from "../../../../lib/stammdaten.js";
import { azkAuszahlungJeMa } from "../../azkAuszahlungMonat.js";
import { berechneLohnMonat } from "../../logic.js";

const montag = (iso) => { const d = new Date(iso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const ein = (name, iso, i) => { const d = new Date(iso + "T00:00:00.000Z"); return { id: "x" + i, name, monday: montag(iso) + "T00:00:00.000Z", tag: (d.getUTCDay() + 6) % 7, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: netMinutes("07:00", "15:30", d), baustelle: "P", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; };
const werktage = (j, m) => { const out = []; const n = new Date(Date.UTC(j, m, 0)).getUTCDate(); for (let t = 1; t <= n; t++) { const d = new Date(Date.UTC(j, m - 1, t)); if (d.getUTCDay() % 6) out.push(d.toISOString().slice(0, 10)); } return out; };
const NAME = "P-End";
const SEP = werktage(2026, 9).slice(0, 15).map((d, i) => ein(NAME, d, i));   // 120 h > Soll 80
const SD = normSd({ mitarbeiter: [{ id: "p-end", name: NAME, vertrag: "werkstudent_80" }], loehne: { "p-end": { std: 15 } } });
const weg = mitarbeiterEntfernen(SD, 0, "2026-09-30");
const betrag = (monat) => { const a = [...azkAuszahlungJeMa({ monat, sd: weg, einsaetze: SEP }).values()][0]; return a ? a.betrag : 0; };

describe("L-B5 : sorti le 30.09, l'Aufbau de septembre se verse en octobre", () => {
  it("octobre (mois après la sortie) : +600 € à la paie de l'homme sorti", () => {
    expect(betrag("2026-10")).toBe(600);
    const lm = berechneLohnMonat({ einsaetze: [], sd: weg, konfig: {}, monat: "2026-10", azkAuszahlungJeMa: azkAuszahlungJeMa({ monat: "2026-10", sd: weg, einsaetze: SEP }) });
    const zeile = (lm.rows || []).find((r) => r && r.name === NAME) || {};
    expect(zeile.azkAuszahlung || 0).toBe(600);
  });
  it("novembre : plus rien (le registre ne paie pas deux fois)", () => {
    expect(betrag("2026-11")).toBe(0);
  });
});
