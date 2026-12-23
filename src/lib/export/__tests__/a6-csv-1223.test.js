// A6 · 23.12.2026 — les CSV d'Unterkunft, Kraftstoff et Projektierung, ouverts : virgule décimale, mots de l'écran, et un texte
// qui commence par « = » n'est pas exécuté par le tableur. Données inventées. Rouge avant sur les trois.
import { describe, it, expect } from "vitest";
import { buchhaltungCsv as ukCsv, prognoseCsv } from "../../../modules/unterkunft/buchhaltung.js";
import { buchhaltungCsv as kfCsv } from "../../../modules/kraftstoff/buchhaltung.js";
import { aufstellplanCsv } from "../../../modules/projektierung/aufstellplan.js";
import { csvDeutsch } from "../brand.js";
const FORMEL = '=HYPERLINK("x")', SICHER = `"'=HYPERLINK(""x"")"`;

describe("CSV der Abteilungen", () => {
  it("Unterkunft", () => {
    const t = ukCsv([{ schluessel: FORMEL, naechte: 3, personen: 2, betten: 1, kosten: 1234.5, kostenProNacht: 411.5, kostenProPerson: 617.25 }], "monat");
    expect(t.split("\n")[1]).toBe(`${SICHER};3;2;1;1234,5;411,5;617,25`);
    expect(prognoseCsv({ wochen: [{ kw: "KW 01", planNaechte: 1, prognose: 10, istNaechte: 1, istKosten: 5.5, abweichung: -4.5, abweichungPz: -45 }] })).toContain("KW 01;1;10;1;5,5;-4,5;-45");
  });
  it("Kraftstoff: Text geschützt, Status in Worten", () => {
    const t = kfCsv({ posten: [{ datumIso: "2026-12-01", monat: "2026-12", name: "Anna Beispiel", grund: FORMEL, betrag: -12.5, id: "a1" }],
      wochen: [{ weekTag: "KW 49", soll: 10, ist: { plan: 9.5, punktuell: 0, nicht_zugeordnet: 0 }, abweichungEur: -0.5, status: "im_rahmen" }] });
    expect(t).toContain(`;${SICHER};-12,5;`); expect(t).toContain(";im Rahmen;"); expect(t).not.toContain("im_rahmen");
    const u = kfCsv({ wochen: [{ weekTag: "KW 50", soll: 0, grenze: 0, toleranzProzent: 20, mitPrognose: true, nichtBerechnet: true, ist: { plan: 0, punktuell: 3, nicht_zugeordnet: 0 }, abweichungEur: 0, status: "nicht_berechnet" }] });
    expect(u).toContain("KW 50;;20;;0;3;0;;;Prognose nicht berechnet;");
  });
  it("Aufstellplan", () => {
    const t = aufstellplanCsv({ geraete: [{ nr: 1, kennung: FORMEL, rolle: "zentrale", km: 12.4, entfernungZurZentraleM: 1.5 }], reihenfolge: { aufbau: [1], abbau: [1] } }, {});
    expect(t).toContain(SICHER); expect(t).toContain("12,400"); expect(t).toContain("1,5");
  });
  it("Kosten/Erlöse: Zahlen deutsch, Namen unberührt", () => { expect(csvDeutsch('Tag;"12.5";8.00;1234.50\n')).toBe('Tag;"12.5";8,00;1234,50\r\n'); });
});
