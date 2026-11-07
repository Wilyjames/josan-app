// 06.11.2026 · lot lohn-buero (L-B5 puis L-M17) — sortie le DERNIER jour du mois. Avec L-M17 (Schlussauszahlung),
// l'Aufbau du mois de la sortie n'est plus retenu pour le mois d'après : il se paie AVEC le dernier salaire, et le
// mois suivant ne verse rien (pas deux fois). Données inventées (« P-End »).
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

describe("L-B5 + L-M17 : sorti le 30.09, l'Aufbau de septembre se paie EN septembre", () => {
  it("septembre (mois de la sortie) : −600 € retenus, +600 € versés à la sortie → 0 net ; octobre : rien", () => {
    const a = [...azkAuszahlungJeMa({ monat: "2026-09", sd: weg, einsaetze: SEP }).values()][0];
    expect(a ? a.betrag : 0, "retenue et Schlussauszahlung s'annulent").toBe(0);
    expect(betrag("2026-10")).toBe(0);
    const lm = berechneLohnMonat({ einsaetze: SEP, sd: weg, konfig: {}, monat: "2026-09", azkAuszahlungJeMa: azkAuszahlungJeMa({ monat: "2026-09", sd: weg, einsaetze: SEP }) });
    const zeile = (lm.rows || []).find((r) => r && r.name === NAME) || {};
    expect(zeile.grund, "les 120 h payées").toBe(1800);
    expect(zeile.azkAuszahlung || 0).toBe(0);
  });
  it("novembre : plus rien (le registre ne paie pas deux fois)", () => {
    expect(betrag("2026-11")).toBe(0);
  });
});
