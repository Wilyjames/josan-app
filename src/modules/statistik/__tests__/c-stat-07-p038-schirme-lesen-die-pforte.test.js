// ============================================================
//  c-stat 07 (11.11.2026) — P038-1 / P038-2 : LES DEUX ÉCRANS LISENT LA PORTE DE LA PAIE.
//  Les bancs du parcours (src/__tests__/parcours-038-1111/) tiennent les fonctions
//  pures ; celui-ci tient le câblage : le Cockpit (« N Schichten nicht bestätigt —
//  Lohn vorläufig ») et la Wirtschaft (complétude, « Stunden noch nicht bestätigt »)
//  comptent sur la MÊME liste marquée, par la MÊME fonction — deux écrans, un verdict.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { einsatzKennzahlenJeBaustelle, lueckenJeBaustelle, vollstaendigkeit } from "../wirtschaft.js";
import { lohnPforteMarkiert } from "../firmenkosten.js";

const lies = (f) => readFileSync(new URL("../components/" + f, import.meta.url), "utf8");

describe("c-stat 07 · Cockpit et Wirtschaft : même liste marquée, même compte", () => {
  it("① le Cockpit compte sur lohnPforteMarkiert(geld.all, geld)", () => {
    expect(lies("WirtschaftCockpit.jsx")).toMatch(/einsatzKennzahlenJeBaustelle\(\{ einsaetze: lohnPforteMarkiert\(geld\.all, geld\)/);
  });
  it("② la Wirtschaft passe ce compte à lueckenJeBaustelle", () => {
    const s = lies("Wirtschaft.jsx");
    expect(s).toMatch(/einsatzKennzahlenJeBaustelle\(\{ einsaetze: lohnPforteMarkiert\(geld\.all, geld\)/);
    expect(s).toMatch(/lueckenJeBaustelle\(\{ zeile, stufen, vergleich, unbestaetigt \}\)/);
  });
  it("③ une Schicht à la fois non zugesagt ET non payée n'est comptée qu'une fois", () => {
    const e = [{ id: "a", date: "2026-11-09", baustelle: "X", net: 60, unbestaetigt: true, wirk: { zaehlt: true } }];
    const geld = { all: e, lohnBy: { a: 0 }, rateBy: {} };
    const k = einsatzKennzahlenJeBaustelle({ einsaetze: lohnPforteMarkiert(e, geld), periode: "monat", anker: new Date(2026, 10, 11, 12) });
    expect(k.unbestaetigt.x).toBe(1);
  });
  it("④ la lacune dit son nombre, au singulier pour une Schicht", () => {
    const [l] = lueckenJeBaustelle({ zeile: { baustelle: "X" }, stufen: { erbrachtOffen: { teile: [] }, fakturiert: { unbekannt: [] } }, unbestaetigt: 1 });
    expect(l).toEqual({ art: "stunden_offen", ref: "X", text: "1 Schicht nicht bestätigt — Lohn vorläufig" });
    expect(vollstaendigkeit({ luecken: [l] }).prozent).toBeLessThan(100);
  });
});
