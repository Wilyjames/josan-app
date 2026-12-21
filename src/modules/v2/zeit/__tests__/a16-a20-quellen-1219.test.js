// QUELLEN · 19.12.2026 — bancs A16 (fix:schluss_veraltet_1219) et A20 (fix:quellen_widerspruch_1219). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { abhaengigeSchluesse } from "../lage.js";
import { schluesseNachZustand, SCHLUSS_VERALTET_SCHLUESSEL } from "../schlussFolge.js";
import { widersprueche, mitWiderspruch, widerspruchText, standText, QUELLEN_WIDERSPRUCH_SCHLUESSEL } from "../widerspruch.js";
import { schluesseNachQuellen } from "../audit13.js";
import { quelleBewerten } from "../zeitachse.js";

const A16 = { [SCHLUSS_VERALTET_SCHLUESSEL]: "an" };
const A20 = { [QUELLEN_WIDERSPRUCH_SCHLUESSEL]: "an" };
const SCHL = [
  { id: "s1", text: "Baustelle A besetzt", braucht: [{ quelle: "Wochenplan", fest: true }] },
  { id: "s2", text: "Trend Stunden", braucht: ["Wochenplan"] },
  { id: "s3", text: "Material reicht", braucht: ["Material"] },
  { id: "s4", text: "Kosten", braucht: ["Rechnung"] },
  { id: "s5", text: "Team bereit", braucht: ["Stammdaten"] },
];
const Q = { Wochenplan: "veraltet", Material: "widerspruch", Rechnung: "teilweise", Stammdaten: "gelesen" };
// 19.12.2026 09:00 et 10:30 Berlin (UTC+1)
const M = (iso) => Math.floor(Date.parse(iso) / 60000);
const NEUN = M("2026-12-19T08:00:00Z"), ZEHN30 = M("2026-12-19T09:30:00Z"), JETZT = M("2026-12-19T11:00:00Z");

describe("A16 · fix:schluss_veraltet_1219", () => {
  it("① AUS (sans carte, ou clé ≠ an) : le résultat d'avant — tout état ≠ gelesen = « wartet »", () => {
    const alt = abhaengigeSchluesse(SCHL, Q);
    expect(abhaengigeSchluesse(SCHL, Q, { readFrom: { [SCHLUSS_VERALTET_SCHLUESSEL]: "aus" } })).toEqual(alt);
    expect(alt.map((s) => s.stand)).toEqual(["wartet", "wartet", "wartet", "wartet", "gilt"]);
  });
  it("② AN : périmée + condition ferme → ungültig (plus « wartet ») ; périmée sans condition ferme → gilt, dit « nur Geschichte »", () => {
    const r = abhaengigeSchluesse(SCHL, Q, { readFrom: A16 });
    expect(r[0].stand).toBe("ungueltig");
    expect(r[0].text).toMatch(/ungültig \(Wochenplan veraltet \(feste Bedingung\)\)/);
    expect(r[1].stand).toBe("gilt");
    expect(r[1].text).toMatch(/nur Geschichte/);
  });
  it("③ AN : widerspruch → ausgesetzt, teilweise → begrenzt, gelesen → gilt, nicht gelesen → wartet", () => {
    const r = abhaengigeSchluesse([...SCHL, { id: "s6", text: "x", braucht: ["Fehlt"] }], Q, { readFrom: A16 });
    expect(r.map((s) => s.stand)).toEqual(["ungueltig", "gilt", "ausgesetzt", "begrenzt", "gilt", "wartet"]);
    expect(r[4].text).toBe("Team bereit");
  });
  it("④ AN : une source protégée n'est jamais nommée", () => {
    const r = schluesseNachZustand([{ id: "p", text: "Lohnlauf", braucht: ["Geheim"] }], { Geheim: "nicht erlaubt" });
    expect(r[0].stand).toBe("wartet");
    expect(r[0].text).not.toMatch(/Geheim/);
  });
  it("⑤ c'est LA règle 13.3 (audit13#schluesseNachQuellen), pas une copie", () => {
    const r = schluesseNachZustand(SCHL, Q);
    const direkt = schluesseNachQuellen(SCHL.map((s) => ({ ...s, braucht: s.braucht.map((b) => (typeof b === "string" ? { quelle: b } : b)) })),
      [{ name: "Wochenplan", gelesen: true, stand: 0, maxAlter: 0 }, { name: "Material", gelesen: true, widerspruch: true }, { name: "Rechnung", gelesen: true, vollstaendig: false }, { name: "Stammdaten", gelesen: true }], 1);
    expect(r.map((s) => s.stand)).toEqual(direkt.map((s) => s.folge));
  });
});

describe("A20 · fix:quellen_widerspruch_1219", () => {
  const L = [
    { gegenstand: "Baustelle A · Personen 22.12.", quelle: "Wochenplan", wert: 6, gelesenAm: NEUN },
    { gegenstand: "Baustelle A · Personen 22.12.", quelle: "Einsatztabelle", wert: 4, gelesenAm: ZEHN30 },
    { gegenstand: "Baustelle B · Personen 22.12.", quelle: "Wochenplan", wert: 3, gelesenAm: NEUN },
    { gegenstand: "Baustelle B · Personen 22.12.", quelle: "Einsatztabelle", wert: 3, gelesenAm: ZEHN30 },
    { gegenstand: "Fahrzeug X · Status", quelle: "Fuhrpark", wert: "frei", gelesenAm: NEUN },
    { gegenstand: "Fahrzeug X · Status", quelle: "Kraftstoff", wert: null, gelesenAm: ZEHN30 },
    { gegenstand: "Lohnlauf", quelle: "Geheim", wert: 1, erlaubt: false },
    { gegenstand: "Lohnlauf", quelle: "Wochenplan", wert: 2 },
  ];
  it("① AUS : aucun constat, les sources ne changent pas", () => {
    expect(widersprueche(L)).toEqual([]);
    const q = [{ name: "Wochenplan", gelesen: true }];
    expect(mitWiderspruch(q, widersprueche(L))).toBe(q);
  });
  it("② AN : les DEUX sources, leur valeur et leur heure de lecture ; valeurs égales, lecture absente ou protégée : pas de constat", () => {
    const b = widersprueche(L, { readFrom: A20, jetzt: JETZT });
    expect(b).toHaveLength(1);
    expect(b[0].a).toMatchObject({ quelle: "Einsatztabelle", wert: 4, stand: "Stand 10:30" });
    expect(b[0].b).toMatchObject({ quelle: "Wochenplan", wert: 6, stand: "Stand 09:00" });
    expect(b[0].text).toBe("Widerspruch · Baustelle A · Personen 22.12.: 4 (Einsatztabelle, Stand 10:30) ≠ 6 (Wochenplan, Stand 09:00) · Abgleich nötig");
    expect(JSON.stringify(b)).not.toMatch(/Geheim/);
  });
  it("③ tolérance numérique ; autre jour → date ; heure inconnue → « Stand nicht gemessen »", () => {
    const l = [{ gegenstand: "Std.", quelle: "A", wert: 10, gelesenAm: NEUN - 1440 }, { gegenstand: "Std.", quelle: "B", wert: 10.4 }];
    expect(widersprueche(l, { readFrom: A20, toleranz: 0.5, jetzt: JETZT })).toEqual([]);
    const b = widersprueche(l, { readFrom: A20, jetzt: JETZT });
    expect(b[0].a.stand).toBe("Stand 18.12.2026 09:00");
    expect(b[0].b.stand).toBe("Stand nicht gemessen");
    expect(standText(null)).toBe("Stand nicht gemessen");
  });
  it("④ de bout en bout : la contradiction suspend la conclusion (quelleBewerten → widerspruch → ausgesetzt)", () => {
    const quellen = [{ name: "Wochenplan", gelesen: true }, { name: "Einsatztabelle", gelesen: true }, { name: "Stammdaten", gelesen: true }];
    const q2 = mitWiderspruch(quellen, widersprueche(L, { readFrom: A20, jetzt: JETZT }));
    expect(quelleBewerten(q2[0], JETZT).zustand).toBe("widerspruch");
    expect(quelleBewerten(q2[2], JETZT).zustand).toBe("gelesen");
    const r = schluesseNachQuellen([{ id: "s", text: "A besetzt", braucht: [{ quelle: "Wochenplan", fest: true }] }], q2, JETZT);
    expect(r[0].folge).toBe("ausgesetzt");
    expect(widerspruchText({ gegenstand: "x", a: { quelle: "A", wert: true, stand: "Stand 09:00" }, b: { quelle: "B", wert: false, stand: "Stand 10:30" } })).toBe("Widerspruch · x: ja (A, Stand 09:00) ≠ nein (B, Stand 10:30) · Abgleich nötig");
  });
});
