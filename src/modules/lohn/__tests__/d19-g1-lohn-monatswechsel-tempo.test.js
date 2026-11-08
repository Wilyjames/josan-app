// ============================================================
//  05.11.2026 · D19-G1 — DER MONATSWECHSEL IM LOHN DAUERTE 2,8 s.
//
//  Gemessen im lokalen Banc (40 Mitarbeiter, 11.040 Einsätze, Jan.–Nov. 2026) :
//  Öffnen des Lohn-Monats 13,0 s → 3,6 s ; Monatswechsel ≈ 700 ms → ≈ 280 ms.
//  Die Zeit lag in der AZK-Kette (`azkAuszahlungJeMa` → `azkVormonatAuto` →
//  `nachweisMonat` je Mitarbeiter und je Monat), dort in `gelebteMinuten`
//  (ein Date je Minute jeder Schicht) und `deutscheFeiertage` (toISOString).
//  Drei Gesten, KEIN Betrag ändert sich (Abdruck der Monate Jan.–Nov. vor und
//  nach : Byte für Byte gleich) :
//   ① `einsaetzeJeName` : die Kette bekommt nur die Einsätze DES Mitarbeiters ;
//   ② `gelebteMinuten` gemerkt, ein Datum je Kalendertag ;
//   ③ `deutscheFeiertage` gemerkt, immer eine neue Liste.
//  Dieser Banc hält die Gleichheit mit der Rechnung von vorher fest.
// ============================================================
import { describe, expect, test } from "vitest";
import { gelebteMinuten, deutscheFeiertage } from "../../../lib/lohn.js";
import { minutenSeitBasis, isoDay } from "../../../lib/dates.js";
import { einsaetzeJeName } from "../azkAuszahlungMonat.js";
import { gleicherName } from "../../../lib/format.js";

// Die Rechnung von vorher, wörtlich (lib/lohn.js vor D19-G1).
function gelebteMinutenVorher(base, a, b0, brut) {
  const out = [];
  const von = base ? minutenSeitBasis(base, 0, a) : null;
  const bis = base ? minutenSeitBasis(base, b0 <= a ? 1 : 0, b0) : null;
  if (von == null || bis == null || bis <= von) {
    for (let i = 0; i < brut; i++) out.push({ t: (a + i) % 1440,
      d: base ? new Date(base.getFullYear(), base.getMonth(), base.getDate() + Math.floor((a + i) / 1440)) : null });
    return out;
  }
  const nullpunkt = new Date(base); nullpunkt.setHours(0, 0, 0, 0);
  for (let i = von; i < bis; i++) { const p = new Date(nullpunkt.getTime() + i * 60000); out.push({ t: p.getHours() * 60 + p.getMinutes(), d: p }); }
  return out;
}
const lesen = (gel) => gel.map((x) => [x.t, x.d ? x.d.getDay() : null, x.d ? isoDay(x.d) : null]);

describe("D19-G1 · gelebteMinuten liest dasselbe wie vorher", () => {
  const faelle = [
    ["gewöhnlicher Tag", new Date(2026, 9, 14), 7 * 60, 15 * 60 + 30],
    ["Nacht über Mitternacht", new Date(2026, 9, 16), 22 * 60, 6 * 60],
    ["Nacht der Zeitumstellung (25 h)", new Date(2026, 9, 24), 22 * 60, 6 * 60],
    ["Nacht der Zeitumstellung (23 h)", new Date(2026, 2, 28), 22 * 60, 6 * 60],
    ["Silvester", new Date(2026, 11, 31), 20 * 60, 5 * 60 + 45],
    ["ohne Datum", null, 22 * 60, 6 * 60],
  ];
  for (const [name, base, a, b0] of faelle) {
    test(name, () => {
      const brut = b0 > a ? b0 - a : b0 + 1440 - a;
      const vorher = lesen(gelebteMinutenVorher(base, a, b0, brut));
      expect(lesen(gelebteMinuten(base, a, b0, brut))).toEqual(vorher);
      expect(lesen(gelebteMinuten(base, a, b0, brut))).toEqual(vorher);   // zweimal : aus dem Gedächtnis
    });
  }
});

describe("D19-G1 · deutscheFeiertage", () => {
  test("gemerkt, aber immer eine NEUE Liste", () => {
    const a = deutscheFeiertage(2026, null); a.push("kaputt");
    const b = deutscheFeiertage(2026, null);
    expect(b).not.toContain("kaputt");
    expect(b).toContain("2026-10-03");
  });
  test("der Stichtag der Stammdaten bleibt Teil der Frage (Fronleichnam)", () => {
    expect(deutscheFeiertage(2027, { lnAbgleichAb: "aus" }).length).not.toBe(deutscheFeiertage(2027, null).length);
  });
});

describe("D19-G1 · einsaetzeJeName = gleicherName", () => {
  test("dieselbe Auswahl, dieselbe Reihenfolge", () => {
    const e = [{ name: "Max  Muster" }, { name: "anna" }, null, { name: "max muster " }, { name: "Anna" }, {}];
    const je = einsaetzeJeName(e);
    for (const n of ["Max Muster", "ANNA", "Niemand"]) {
      const k = [...je.entries()].find(([key]) => gleicherName(key, n));
      expect(k ? k[1] : []).toEqual(e.filter((x) => x && gleicherName(x.name, n)));
    }
  });
});
