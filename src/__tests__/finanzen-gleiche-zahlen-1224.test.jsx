// 24.12.2026 — Kosten & Erlöse, Wochen- und Monatsreihe, Rentabilität : gleicher Name, gleiche Zahl, und was fehlt, steht da.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { rentabilitaetGesamt } from "../modules/statistik/firmenkosten.js";
import { kraftstoffJeEinsatz, ohneEinsatzEinbuchen, ohneEinsatzSumme, OHNE_EINSATZ } from "../modules/statistik/finanzenKraftstoff.js";
import { LohnJeEinsatz, NichtGelesen, OhneLohnsatz, PauschalenNichtImGewinn } from "../modules/statistik/components/FinanzHinweise.jsx";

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

describe("Kraftstoff am Fahrzeug : dieselbe Aufteilung wie die Statistik", () => {
  const e = (id, t, bst) => ({ id, date: new Date(2026, 11, t, 12), baustelle: bst, name: "Übung", maId: "m-1", auto: true, net: 480, wirk: { zaehlt: true } });
  const einsaetze = [e("a", 1, "BS-A"), e("b", 2, "BS-B")], G = { valid: einsaetze, all: einsaetze, fuelBy: {}, netBy: { a: 480, b: 480 } };
  const kp = { id: "k1", quelle: "kraftstoff_anfrage", kategorie: "kraftstoff", datum: "2026-12-02", betrag: 10 };
  const summe = (st) => { const f = kraftstoffJeEinsatz(G, st); return einsaetze.reduce((s, x) => s + f(x), 0) + ohneEinsatzSumme(f, { mode: "monat", selM: "2026-12" }); };
  const st = (kosten, mehr = {}) => ({ abgeleiteteKosten: [], alleKosten: kosten, echterKraftstoff: new Set(["BS-A", "BS-B"]), zuordnungen: {}, einstellungen: {}, ...mehr });
  it("je Baustelle dasselbe wie rentabilitaetGesamt", () => {
    for (const s of [st([{ ...kp, baustelle: "BS-A" }]), st([kp]), st([{ ...kp, fahrzeugId: "fz-1" }], { fahrzeugPlan: { fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-UE 1", mitarbeiterId: "m-1" }], zuordnungen: [] } }),
      st([kp], { zuordnungen: { k1: { status: "manuell", baustelle: "BS-B" } } }), st([{ ...kp, verteilungsregel: "aufteilen", aufteilung: [{ baustelle: "BS-A", prozent: 60 }, { baustelle: "BS-B", prozent: 40 }] }])]) {
      const r = rentabilitaetGesamt({ geld: { ...G, lohnBy: {}, erloes: {} }, st: s, periode: "monat", anker: "2026-12-15" });
      expect(summe(s)).toBeCloseTo(r.summe.kraftstoff, 2);
    }
    expect(summe(st([{ ...kp, baustelle: "BS-A" }]))).toBeCloseTo(10, 9);
    G.fuelBy = { a: 3, b: 4 };   // die Schätzung läuft weiter : beides zählt
    const amFz = st([{ ...kp, fahrzeugId: "fz-1" }], { echterKraftstoff: new Set(), fahrzeugPlan: { fahrzeuge: [{ id: "fz-1", mitarbeiterId: "m-1" }], zuordnungen: [] } });
    expect(summe(amFz)).toBeGreaterThan(7);
    expect(summe(amFz)).toBeCloseTo(rentabilitaetGesamt({ geld: { ...G, lohnBy: {}, erloes: {} }, st: amFz, periode: "monat", anker: "2026-12-15" }).summe.kraftstoff, 2);
    G.fuelBy = {};
    expect(summe(st([{ ...kp, fahrzeugId: "fz-1" }], { fahrzeugPlan: { fahrzeuge: [{ id: "fz-1", mitarbeiterId: "m-1" }], zuordnungen: [] } })), "am Fahrzeug : geteilt, nicht verloren").toBeGreaterThan(0);
    expect(summe(st([kp], { zuordnungen: { k1: { status: "manuell", baustelle: "BS-B" } } }))).toBeCloseTo(10, 9);
  });
});

describe("die Hinweise", () => {
  it("ohne Lohnsatz : eine Zahl, nie ein Name ; niemand : nichts", () => {
    expect(html(<OhneLohnsatz zahl={2} anker="x" />)).toContain("2 Mitarbeiter ohne Lohnsatz");
    for (const z of [0, undefined, null]) expect(html(<OhneLohnsatz zahl={z} anker="x" />)).toBe("");
  });
  it("eine gefallene Quelle wird genannt ; alles gelesen : nichts", () => {
    expect(html(<NichtGelesen von={{ ohne: ["kraftstoff", "material"] }} />)).toContain("Nicht gelesen: Kraftstoff, Material. Gewinn und Marge stehen ohne diese Kosten.");
    expect(html(<NichtGelesen von={{}} />)).toBe(""); expect(html(<NichtGelesen von={null} />)).toBe("");
    expect(APP).toContain("const SE=useSummeEhrlich(R0,fuelwk,stK),SV=");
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
    expect(STAT).toContain("ohneSatz: roh.lohnDatenFehlen ? ohneSatzServer : lohnOhneSatz(roh.geld, { periode, anker })");
    expect(STAT).toContain('<OhneLohnsatz zahl={ctx.rentab.ohneSatz} anker="rentab.ohne-lohnsatz" />');
  });
  it("Kommende Schichten im Zeitraum : « Gewinn mit Plan », wie in der Rentabilität", () => {
    expect(APP).toContain('(pe.some(e=>e.date>today0())?"GEWINN MIT PLAN ":"GEWINN ")+label');
    expect(APP).toContain('${nochOffen?"GEWINN MIT PLAN":"GEWINN"} ${euro(gw)}');
  });
});
