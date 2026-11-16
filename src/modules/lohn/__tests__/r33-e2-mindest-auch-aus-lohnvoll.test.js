// ============================================================
//  R3.3 · Etappe 2 · Befund 1 (27.10.2026) — der 8-h-Plancher fehlte im
//  Lohn-Monat-Detail, im Wochen-Verlauf und im PDF.
//
//  Diese drei Leser (App.jsx: Lohn-Monat-Detail, Wochen-Verlauf, PDF des
//  Lohn-Monats) geben `mindestJeTag` die Zeilen von `lohnVoll`. `lohnVoll`
//  rendet die Minuten als `net`, `lohnEinsatz` (berechneLohnMonat) als
//  `netMin` — mindestJeTag las nur `netMin`, sah 0 Minuten und stockte nie
//  auf. Die Summe des Monats (berechneLohnMonat) enthielt die Aufstockung,
//  das Detail nicht: zwei Zahlen für denselben Tag.
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mindestJeTag } from "../logic.js";

const TAG = "2026-11-03";   // nach MINDEST_PFLICHT_AB

describe("R3.3 E2 · mindestJeTag liest auch die Zeilen von lohnVoll", () => {
  it("lohnVoll-Form ({ net, rate }): 5 h an einem Tag → 3 h Aufstockung", () => {
    const mi = mindestJeTag([{ date: TAG, L: { net: 300, rate: 15 } }], { name: "Zoe", sonderfaelle: null });
    expect(mi.tage).toEqual([{ tag: TAG, minuten: 180, satz: 15, eur: 45 }]);
    expect(mi.eur).toBe(45);
  });
  it("lohnEinsatz-Form ({ netMin, rate }) unverändert", () => {
    const mi = mindestJeTag([{ date: new Date(2026, 10, 3), L: { netMin: 300, rate: 15 } }], { name: "Zoe", sonderfaelle: null });
    expect(mi.eur).toBe(45);
  });
  it("beide Formen liefern für denselben Tag dieselbe Zahl (Detail = Summe)", () => {
    const a = mindestJeTag([{ date: TAG, L: { net: 240, rate: 14 } }, { date: TAG, L: { net: 120, rate: 16 } }], { sonderfaelle: null });
    const b = mindestJeTag([{ date: TAG, L: { netMin: 240, rate: 14 } }, { date: TAG, L: { netMin: 120, rate: 16 } }], { sonderfaelle: null });
    expect(a).toEqual(b);
    expect(a.minuten).toBe(120);
  });
  it("die drei Leser in App.jsx geben wirklich lohnVoll-Zeilen", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const aufrufe = app.split("\n").filter((z) => z.includes("mindestJeTag(") && !z.includes("import "));
    expect(aufrufe.length).toBe(3);
    // Audit 10.11.2026 · Lohn B1 : `{date, L}` allein (ohne Status, Funktion, sd) zahlte den Plancher an Ausfall/Büro/Minijob —
    // jetzt die GANZE Zeile über `mindestZeile` (logic.js) und `sd`, wie der Lohn-Monat. Gleich streng : drei Leser, alle lohnVoll.
    expect(aufrufe.filter((z) => /mindestZeile\(e,lohnVoll\(/.test(z)).length).toBe(2);
    expect(aufrufe.some((z) => z.includes("(o.r8||(o.r8=[])).push(mindestZeile(e,L,"))).toBe(true);
    expect(aufrufe.every((z) => /mindestJeTag\([\s\S]*?sd\}\)/.test(z))).toBe(true);
  });
});
