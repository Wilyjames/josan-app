// R3.3 · Koordinator-Entscheid zu Gutschriften (27.10.2026).
//  ① Aus dem RE-Rechnungswähler heraus, wie Storno : auf eine Gutschrift
//    setzt man kein RE.
//  ② Im LN-Dossier sichtbar, klar als « Gutschrift » und mit Bezug zur
//    Ursprungsrechnung — sie zählt aber nicht als Rechnung des Dossiers.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { rechnungAuswahl, gutschriftBezug } from "../rechnung.js";
import { rechnungAbgleich } from "../dossier.js";

const re = { nr: "26001", anr: "A-2270", status: "bez.", eingNetto: 2400, baustelle: "Karlsruhe Gbf" };
const gs = { nr: "26050", anr: "A-2270", status: "Gutschrift zu 26001", netto: -300, eingNetto: -300, baustelle: "Karlsruhe Gbf" };
const gsOhne = { nr: "26051", anr: "", status: "gutschrift", netto: -50, eingNetto: -50, baustelle: "?" };
const andere = { nr: "26002", anr: "A-2270", status: "offen", eingNetto: 100, baustelle: "Karlsruhe Gbf" };

it("① der RE-Wähler bietet keine Gutschrift an und wählt keine vor", () => {
  const a = rechnungAuswahl({ kandidaten: [gs, re] }, [gs, re, gsOhne, andere]);
  expect(a.vorwahl).toBe("26001");
  expect([...a.kand, ...a.rest].map((r) => r.nr).sort()).toEqual(["26001", "26002"]);
});

it("② der Bezug : erst die genannte Nummer, sonst dieselbe A-Nummer, sonst nichts", () => {
  const rows = [re, gs, gsOhne, andere];
  expect(gutschriftBezug(gs, rows)).toEqual(["26001"]);
  expect(gutschriftBezug({ ...gs, status: "gutschrift" }, rows).sort()).toEqual(["26001", "26002"]);
  expect(gutschriftBezug(gsOhne, rows)).toEqual([]);
  // « 2600 » steckt nicht in « 26001 »
  expect(gutschriftBezug({ nr: "x", anr: "", status: "zu 2600" }, [{ nr: "26001", status: "bez." }])).toEqual([]);
});

it("② im Dossier : Gutschrift sichtbar, aber nicht Stand, Nummer oder Betrag", () => {
  const zeilen = [
    { nummer: "26001", anr: "A-2270", betrag: 2400 },
    { nummer: "26050", anr: "A-2270", betrag: -300, gutschrift: true, bezug: ["26001"] },
  ];
  const r = rechnungAbgleich({ anr: "A-2270" }, zeilen);
  expect(r.nummern).toEqual(["26001"]);
  expect(r.betrag).toBe(2400);
  expect(r.gutschriften).toEqual([{ nummer: "26050", betrag: -300, bezug: ["26001"] }]);
  const nur = rechnungAbgleich({ anr: "A-2270" }, [zeilen[1]]);
  expect(nur.stand).toBe("offen");
  expect(nur.gutschriften.map((g) => g.nummer)).toEqual(["26050"]);
});

it("② der Schirm schreibt « Gutschrift » und den Bezug ; die Montage reicht beides", () => {
  const ui = readFileSync(new URL("../components/LnDossier.jsx", import.meta.url), "utf8");
  expect(ui).toMatch(/dossier\.rechnung\.gutschriften/);
  expect(ui).toMatch(/tt\("Gutschrift"\)/);
  expect(ui).toMatch(/tt\("zu Rechnung"\)/);
  const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  const m = app.slice(app.indexOf("function LnDossierMontage("), app.indexOf("function LnDossierMontage(") + 3200);
  expect(m).toMatch(/istGutschrift\(r\)\?\{gutschrift:true,bezug:gutschriftBezug\(r,rows\)\}:\{\}/);
});
