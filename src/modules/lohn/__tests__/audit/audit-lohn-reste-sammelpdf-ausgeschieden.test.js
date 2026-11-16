// ============================================================
//  AUDIT PAIE (06.11.2026) · volet RESTE ⑤ — Sammel-PDF des Nachweise
//  (monatsende.js#sammelNachweise, bouton NachweisSammelPdf.jsx) : un MA sorti
//  dans le mois (fiche retirée par lib/stammdaten.js#mitarbeiterEntfernen, son
//  contrat et son taux au registre sd.austritte) a travaillé, sa paie est
//  calculée (lohnStamm lit le registre, logic.js:319) et LIBÉRÉE sous son id.
//  Son Stundenzettel doit être dans le Sammel-PDF du mois.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd } from "../../../../lib/lohn.js";
import { mitarbeiterEntfernen } from "../../../../lib/stammdaten.js";
import { sammelNachweise, nachweisBaustelleFuer } from "../../monatsende.js";
import { schicht } from "./_audit-welt.js";

const MONAT = "2026-10";
const roh = normSd({
  mitarbeiter: [
    { id: "ma-bleibt", name: "Audit Bleibt", vertrag: "vollzeit_168", personalnr: "A-1", funktionen: ["100 SI"] },
    { id: "ma-geht", name: "Audit Geht", vertrag: "vollzeit_168", personalnr: "A-2", funktionen: ["100 SI"] }],
  loehne: { "ma-bleibt": { std: 20 }, "ma-geht": { std: 20 } } });
const sd = normSd(mitarbeiterEntfernen(roh, 1, "2026-10-15"));
const EINSAETZE = [
  schicht(new Date(2026, 9, 5), "06:00", "14:00", { name: "Audit Bleibt" }),
  schicht(new Date(2026, 9, 6), "06:00", "14:00", { name: "Audit Geht" }),
  schicht(new Date(2026, 9, 7), "06:00", "14:00", { name: "Audit Geht" }),
];
const FREIGABEN = { [`${MONAT}|ma-bleibt`]: { status: "freigegeben" }, [`${MONAT}|ma-geht`]: { status: "freigegeben" } };

describe("AUDIT reste ⑤ · Sammel-PDF et MA sorti dans le mois", () => {
  it("témoin : la fiche est retirée, le registre garde l'homme", () => {
    expect(sd.mitarbeiter.map((m) => m.id)).toEqual(["ma-bleibt"]);
    expect(sd.austritte["ma-geht"]).toBeTruthy();
  });
  it("témoin : son Nachweis seul se calcule (2 Schichten)", () => {
    const n = nachweisBaustelleFuer({ ma: { id: "ma-geht", name: "Audit Geht" }, monat: MONAT, sd, einsaetze: EINSAETZE });
    expect(n && n.zeilen.length).toBeGreaterThan(0);
  });
  it("le Sammel-PDF porte les deux MA libérés, le sorti compris", () => {
    const l = sammelNachweise({ sd, monat: MONAT, einsaetze: EINSAETZE, freigaben: FREIGABEN });
    expect(l.map((x) => x.ma.id)).toEqual(["ma-bleibt", "ma-geht"]);
  });
});
