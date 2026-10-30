// K4-Lücke G15 (Audit 23 #3, 27 #2/#4) — un Lohn inconnu n'est pas 0 €.
// Vorher : CSV/PDF/Excel écrivaient Lohn 0,00 € et Gewinn = Erlös − Kosten
// sans Lohn (ici 1000 − 200 = 800 €, Marge 80 %) sans un mot ; le Cockpit
// disait « Lohn nicht gemessen » mais chiffrait Gewinn et Marge (puce verte).
// Nachher : cellules vides / « unbekannt », Hinweis en clair, « nicht gemessen ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../../modules/statistik/logic.js";
import * as F from "../../modules/statistik/firmenkosten.js";
import { mitLohnkosten } from "../../modules/statistik/lohnkosten.js";
import { abteilungsKacheln } from "../../modules/koordination/logic.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");
const zeile = (baustelle) => ({ baustelle, kunde: "K", erloes: 1000, lohn: 0, kraftstoff: 200, material: 0,
  unterkunft: 0, sonstige: 0, pauschalUmlage: 0, kosten: 200, gewinn: 800, marge: 80,
  _ct: { erloes: 100000, lohn: 0, kosten: 20000 } });
const res = () => ({ ankerKey: "2026-10", zeilen: [zeile("A"), zeile("B")],
  summe: { erloes: 2000, lohn: 0, kraftstoff: 400, material: 0, unterkunft: 0, sonstige: 0, pauschalUmlage: 0,
    kosten: 400, gewinn: 1600, marge: 80, seaue: [] } });

describe("G15 · Exporte bei unbekanntem Lohn", () => {
  it("ganze Periode ohne Lohn: Lohn »unbekannt«, Kosten/Gewinn/Marge leer, Hinweis im CSV", () => {
    expect(typeof S.rentabilitaetExportSicht).toBe("function");
    const sicht = S.rentabilitaetExportSicht(res(), { lohnUnbekannt: true });
    expect(sicht.res.zeilen.every((z) => z.lohn === null && z.gewinn === null && z.marge === null && z.kosten === null)).toBe(true);
    expect(sicht.res.summe.gewinn).toBe(null);
    expect(sicht.hinweis).toMatch(/Lohn unbekannt/);
    const csv = S.rentabilitaetCsv(sicht.res, { hinweis: sicht.hinweis });
    const zeilen = csv.trim().split("\r\n");
    expect(zeilen[1]).toBe("A;K;1000,00;unbekannt;200,00;0,00;0,00;0,00;0,00;;;");   // vorher …;0,00;…;200,00;800,00;80,00
    expect(zeilen[zeilen.length - 1]).toMatch(/^Hinweis;/);
  });
  it("Teil-Ablage: nur die Baustellen ohne abgelegten Lohn und die Summe werden leer, benannt", () => {
    const { res: mit, fehlend } = mitLohnkosten(res(), { A: 30000 });
    expect(fehlend).toBe(1);
    expect(mit.zeilen.find((z) => z.baustelle === "B").lohnFehlt).toBe(true);
    const sicht = S.rentabilitaetExportSicht(mit, { lohnUnbekannt: false });
    expect(sicht.res.zeilen.find((z) => z.baustelle === "A").lohn).toBe(300);
    expect(sicht.res.zeilen.find((z) => z.baustelle === "B").gewinn).toBe(null);
    expect(sicht.res.summe.gewinn).toBe(null);
    expect(sicht.hinweis).toMatch(/Lohn unbekannt für 1 Baustelle\(n\): B/);
  });
  it("bekannter Lohn: Export unverändert, kein Hinweis", () => {
    const r = res();
    const sicht = S.rentabilitaetExportSicht(r, { lohnUnbekannt: false });
    expect(sicht.hinweis).toBe(null);
    expect(S.rentabilitaetCsv(sicht.res, { hinweis: sicht.hinweis })).toBe(S.rentabilitaetCsv(r));
  });
  it("MA ohne Lohnsatz werden gezählt (Personen, keine Namen) und im Hinweis genannt", () => {
    const geld = { all: [
      { id: "a", name: "Anna", date: new Date(2026, 9, 5, 12) }, { id: "b", name: "Bert", date: new Date(2026, 9, 6, 12) },
      { id: "c", name: "bert", date: new Date(2026, 9, 7, 12) }, { id: "d", name: "Cem", date: new Date(2025, 9, 7, 12) },
      { id: "e", name: "Dora", date: new Date(2026, 9, 8, 12) }],
      netBy: { a: 480, b: 480, c: 480, d: 480, e: 0 }, rateBy: { a: 15, b: 0, c: 0, d: 0, e: 0 } };
    expect(F.lohnOhneSatz(geld, { periode: "jahr", anker: new Date(2026, 9, 1, 12) })).toBe(1);
    expect(S.rentabilitaetExportSicht(res(), { ohneSatz: 1 }).hinweis).toMatch(/1 Mitarbeiter ohne Lohnsatz/);
  });
  it("die Statistik exportiert über die Sicht (CSV, PDF, Excel)", () => {
    const sb = lies("src/modules/statistik/components/StatistikBereich.jsx");
    expect(sb).toMatch(/rentabilitaetCsv\(sicht\.res, \{ hinweis: sicht\.hinweis \}\)/);
    expect(sb).toMatch(/const exportZeilen = \[\.\.\.sicht\.res\.zeilen/);
    expect(sb).toMatch(/exU\(r\.lohn\)/);
    expect(sb).toMatch(/sicht\.hinweis \? textBlock\(/);
    expect(sb).toMatch(/untertitelEx = [^\n]*sicht\.hinweis/);
  });
});

describe("G15 · Cockpit ohne Lohn", () => {
  it("Statistiker-Kachel: Gewinn ohne Lohn = »nicht gemessen«, grau", () => {
    const k = abteilungsKacheln({ statistiker: { gewinn: null, plus: 0, minus: 0 } }).find((x) => x.rolle === "statistiker");
    expect(k.haupt).toBe("nicht gemessen");      // vorher « 0,00 € », grün
    expect(k.farbe).toBe("grau");
  });
  it("GF-Cockpit: Kosten, Gewinn und Marge schweigen bei lohnFehlt; »x MA ohne Lohnsatz«", () => {
    const gf = lies("src/modules/koordination/components/GfCockpit.jsx");
    expect(gf).toMatch(/const lohnStumm = geldStumm \|\| !!zahlen\.lohnFehlt/);
    expect(gf).toMatch(/\{!lohnStumm && k\.marge != null/);
    expect(gf).toMatch(/geldMitLohn\(k\.gewinn\)/);
    expect(gf).toMatch(/geldMitLohn\(k\.kostenGesamt\)/);
    expect(gf).toMatch(/MA ohne Lohnsatz/);
    expect(gf).toMatch(/gewinn: jahr && jahr\.lohnFehlt \? null : kennzahlen\.gewinn/);
  });
});

// 27-7 — le Cockpit dit de quand date l'agrégat de Lohn qu'il lit.
describe("G15 / 27-7 · Stand des abgelegten Lohns im Cockpit", () => {
  it("ergebnisAusGeld trägt agregatTs, das Cockpit zeigt ihn beim Posten Lohn", () => {
    expect(lies("src/modules/statistik/firmenkosten.js")).toMatch(/agregatTs: lk\.agregatTs \|\| null/);
    const gf = lies("src/modules/koordination/components/GfCockpit.jsx");
    expect(gf).toMatch(/lohnStand: jahr && jahr\.ausAgregat \? jahr\.agregatTs \|\| null : null/);
    expect(gf).toMatch(/zahlen\.lohnStand && <span[^>]*>\{tt\("abgelegt"\)\} \{berlinZeit\(zahlen\.lohnStand\)\}/);
  });
});
