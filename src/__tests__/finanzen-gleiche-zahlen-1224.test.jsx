// 24.12.2026 — Kosten & Erlöse, Wochen- und Monatsreihe, Rentabilität : gleicher Name, gleiche Zahl, und was fehlt, steht da.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { ohneEinsatzEinbuchen, ohneEinsatzSumme, OHNE_EINSATZ } from "../modules/statistik/finanzenKraftstoff.js";
import { LohnJeEinsatz, OhneLohnsatz, PauschalenNichtImGewinn } from "../modules/statistik/components/FinanzHinweise.jsx";

const APP = fs.readFileSync("src/legacy/App.jsx", "utf8"), STAT = fs.readFileSync("src/modules/statistik/components/StatistikBereich.jsx", "utf8");
const fuE = Object.assign(() => 0, { ohneEinsatz: [{ baustelle: "A", datum: "2026-12-03", betrag: 1.42 }, { baustelle: "B", datum: "2026-12-31", betrag: 2 }, { baustelle: "A", datum: "2026-11-30", betrag: 5 }] });
const html = (x) => renderToStaticMarkup(x);

describe("Kraftstoff : die Reihen zählen wie « Pro Tag »", () => {
  it("Monat und Woche : dieselbe Summe wie ohneEinsatzEinbuchen", () => {
    for (const zr of [{ mode: "monat", selM: "2026-12" }, { mode: "monat", selM: "2026-11" }, { mode: "woche", montag: "2026-11-30" }, { mode: "woche", montag: "" }]) {
      const m = ohneEinsatzEinbuchen({}, fuE, () => OHNE_EINSATZ, zr);
      expect(ohneEinsatzSumme(fuE, zr)).toBeCloseTo((m[OHNE_EINSATZ] || { fuel: 0 }).fuel, 9);
    }
    expect(ohneEinsatzSumme(fuE, { mode: "monat", selM: "2026-12" })).toBeCloseTo(3.42, 9);
    expect(ohneEinsatzSumme(null, { mode: "monat", selM: "2026-12" })).toBe(0);
  });
  it("beide Reihen von Kosten & Erlöse nutzen sie", () => { expect(APP.split("ohneEinsatzSumme(fuE,{mode:").length).toBe(3); });
});

describe("die Hinweise", () => {
  it("ohne Lohnsatz : eine Zahl, nie ein Name ; niemand : nichts", () => {
    expect(html(<OhneLohnsatz zahl={2} anker="x" />)).toContain("2 Mitarbeiter ohne Lohnsatz");
    for (const z of [0, undefined, null]) expect(html(<OhneLohnsatz zahl={z} anker="x" />)).toBe("");
  });
  it("Pauschalen : der Betrag, der nicht im Gewinn steht", () => {
    expect(html(<PauschalenNichtImGewinn betrag={1750} />)).toContain("1.750,00 €");
    expect(html(<PauschalenNichtImGewinn betrag={0} />)).toBe("");
  });
  it("Lohn je Einsatz : der Rest nur, wenn er bekannt ist", () => {
    expect(html(<LohnJeEinsatz rest={793} label="Dezember 2026" anker="x" />)).toContain("Dezember 2026: 793,00 €");
    expect(html(<LohnJeEinsatz rest={0} label="Dezember 2026" anker="x" />)).not.toContain("€");
  });
});

describe("die Schirme", () => {
  it("Rentabilität füllt die Zahl auch für CSV, PDF und Excel", () => {
    expect(STAT).toContain("ohneSatz: roh.lohnDatenFehlen ? 0 : lohnOhneSatz(roh.geld, { periode, anker })");
    expect(STAT).toContain('<OhneLohnsatz zahl={ctx.rentab.ohneSatz} anker="rentab.ohne-lohnsatz" />');
  });
  it("Kommende Schichten im Zeitraum : « Gewinn mit Plan », wie in der Rentabilität", () => {
    expect(APP).toContain('(pe.some(e=>e.date>today0())?"GEWINN MIT PLAN ":"GEWINN ")+label');
    expect(APP).toContain('${nochOffen?"GEWINN MIT PLAN":"GEWINN"} ${euro(gw)}');
  });
});
