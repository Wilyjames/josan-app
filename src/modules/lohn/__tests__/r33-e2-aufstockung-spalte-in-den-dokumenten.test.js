// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  R3.3 (27.10.2026, Befund des Vorlagen-Agenten via Koordinator) — seit dem
//  22.10 trägt das Brutto die 8-h-Aufstockung, eine eigene Zeile hatte nur
//  der DATEV. Lohn-Monat CSV/PDF/Excel und Verlauf CSV/PDF: Grundlohn +
//  Zuschläge + Abw. bez. ≠ Brutto (gemessen 279,00 + 0 + 0 → 297,00), und die
//  Schichten-Tabelle des Verlauf-PDF summierte nicht ihre Zeilen.
//
//  Entscheid: Spalte « Aufstockung 8 h » nach « Abw. bez. », nur wenn es
//  eine gibt — ohne Aufstockung bleiben Kopf und Bytes gleich.
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung, geldLinie } from "../../../lib/lohn.js";
import { berechneLohnMonat, maVerlauf, maMonatDetail, csvMonat, csvVerlauf, MINDEST_SPALTE } from "../logic.js";
import { mitarbeiterVerlaufDokument } from "../export.js";

const NAME = "P-R33-SPALTE";
const KONFIG = { nurBestaetigt: false };
const SD = normSd({ mitarbeiter: [{ id: "m1", name: NAME, personalnr: "P-3", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 20 } }, zuschlaege: { regeln: [], feiertage: [] } });
const MONTAG = new Date("2026-11-02T00:00:00.000Z").toISOString();
const E = (tag, von, bis, net) => ({ id: `e-${tag}`, name: NAME, monday: MONTAG, tag, funktion: "225 ARB W",
  von, bis, net, baustelle: "Speyer Bf", wirk: statusWirkung(""), uhrzeit: `${von}-${bis}`, date: new Date(Date.UTC(2026, 10, 2 + tag)) });
const MIT = [E(0, "07:00", "14:30", 420), E(1, "06:00", "14:30", 480)];   // +1 h = 20,00 €
const OHNE = [E(1, "06:00", "14:30", 480)];
const zahl = (s) => +String(s).replace(/"/g, "").replace(",", ".");

describe("R3.3 · Spalte « Aufstockung 8 h »", () => {
  it("CSV Lohn-Monat: die Spalte erklärt das Brutto, Summe inklusive", () => {
    const res = berechneLohnMonat({ einsaetze: MIT, sd: SD, konfig: KONFIG, monat: "2026-11", sonderfaelle: null });
    const [kopf, zeile, summe] = csvMonat(res, SD, null).trim().split(/\r?\n/).map((z) => z.split(";"));
    const i = kopf.indexOf(MINDEST_SPALTE);
    expect(i).toBe(kopf.indexOf("AbwesenheitBezahlt") + 1);
    for (const z of [zeile, summe]) {
      const sumTeile = geldLinie(zahl(z[kopf.indexOf("Grundlohn")]) + zahl(z[kopf.indexOf("Zuschlaege")])
        + zahl(z[kopf.indexOf("AbwesenheitBezahlt")]) + zahl(z[i]));
      expect(sumTeile).toBe(zahl(z[kopf.indexOf("Brutto")]));
    }
    expect(zahl(zeile[i])).toBe(20);
  });
  it("CSV Lohn-Monat ohne Aufstockung: Kopf wie vorher", () => {
    const res = berechneLohnMonat({ einsaetze: OHNE, sd: SD, konfig: KONFIG, monat: "2026-11", sonderfaelle: null });
    const kopf = csvMonat(res, SD, null).split(/\r?\n/)[0];
    expect(kopf.startsWith("Mitarbeiter;Steuerklasse;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;Brutto;Abzuege;Auszahlung;Rundung;")).toBe(true);
    expect(kopf).not.toContain(MINDEST_SPALTE);
  });
  it("CSV Verlauf: dieselbe Spalte, Zeile und Summe erklären das Brutto", () => {
    const v = maVerlauf({ einsaetze: MIT, sd: SD, konfig: KONFIG, name: NAME, periode: "monat", sonderfaelle: null });
    const [kopf, zeile, summe] = csvVerlauf(v).trim().split(/\r?\n/).map((z) => z.split(";"));
    const i = kopf.indexOf(MINDEST_SPALTE);
    expect(i).toBe(kopf.indexOf("AbwesenheitBezahlt") + 1);
    for (const z of [zeile, summe]) expect(geldLinie(zahl(z[4]) + zahl(z[5]) + zahl(z[6]) + zahl(z[i]))).toBe(zahl(z[kopf.indexOf("Brutto")]));
    const ohne = maVerlauf({ einsaetze: OHNE, sd: SD, konfig: KONFIG, name: NAME, periode: "monat", sonderfaelle: null });
    expect(csvVerlauf(ohne).split(/\r?\n/)[0]).toBe("Mitarbeiter;Zeitraum;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;Brutto;Abzuege;Auszahlung");
  });
  it("Verlauf-PDF: Spalte im Verlauf, und die Schichten-Summe ist die Summe ihrer Zeilen", () => {
    const v = maVerlauf({ einsaetze: MIT, sd: SD, konfig: KONFIG, name: NAME, periode: "monat", sonderfaelle: null });
    const detail = maMonatDetail({ einsaetze: MIT, sd: SD, konfig: KONFIG, name: NAME, monat: "2026-11" });
    const dok = mitarbeiterVerlaufDokument({ name: NAME, periode: "monat", verlauf: v, detail, konfig: KONFIG });
    const [verlauf, schichten] = dok.bloecke.filter((b) => b.typ === "tabelle");
    expect(verlauf.kopf[6]).toBe("Aufstockung 8 h");
    expect(verlauf.zeilen[0][6]).toMatch(/20,00/);
    const euro = (s) => +String(s).replace(/[^\d,-]/g, "").replace(",", ".");
    const zeilenSumme = geldLinie(schichten.zeilen.reduce((s, z) => s + euro(z[8]), 0));
    expect(euro(schichten.summe[8])).toBe(zeilenSumme);
    expect(zeilenSumme).toBe(geldLinie((420 + 480) / 60 * 20));            // 300,00 — ohne die 20,00 Aufstockung
    const ohne = mitarbeiterVerlaufDokument({ name: NAME, periode: "monat",
      verlauf: maVerlauf({ einsaetze: OHNE, sd: SD, konfig: KONFIG, name: NAME, periode: "monat", sonderfaelle: null }), detail: [], konfig: KONFIG });
    expect(ohne.bloecke.find((b) => b.typ === "tabelle").kopf).not.toContain("Aufstockung 8 h");
  });
  it("Lohn-Monat PDF und Excel bauen die Spalte über denselben Helfer", () => {
    const lb = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
    expect(lb.match(/kopf: mitAufstockung\(lohnKopf, miAn, tt\("Aufstockung 8 h"\)\)/g).length).toBe(2);
    expect(lb.match(/const miAn = aufstockungAn\(A0\.rows\);/g).length).toBe(2);
    expect(lb).toContain('exEuro(A.auszahlung)], miAn, exEuro(A.mindest || 0))),');
    expect(lb).toContain("-A.abzuege, A.auszahlung], miAn, A.mindest || 0)),");
  });
});
