// ============================================================
//  AUDIT 10.11.2026 · URLAUB M4 — app MA › Plan : « DO 12 · 07:00–15:00 ·
//  bestätigt » un jour d'Urlaub accordé et libéré. La carte dit l'absence.
//  ROUGE sur b3166c1009.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kartenStatus } from "../plan/Plan.jsx";
import { buildAbsences, isAbsent } from "../../../lib/woche.js";

const e = (x = {}) => ({ wirk: { zaehlt: true, label: "" }, ...x });

describe("Urlaub M4 · le Plan du MA dit « Urlaub », pas « bestätigt »", () => {
  const abs = buildAbsences([{ id: "u1", typ: "urlaub", art: "Urlaub", status: "genehmigt", name: "Dorian Test", von: "2026-11-12", bis: "2026-11-13" }]);
  const abw = isAbsent(abs, "Dorian Test", new Date(2026, 10, 12));
  it("① l'absence accordée est connue de la table du Plan", () => {
    expect(abw).toBe("Urlaub");
  });
  it("② la carte d'une Schicht confirmée ce jour-là : « Urlaub »", () => {
    expect(kartenStatus(e(), { st: "bestaetigt" }, { abw })).toEqual(["p", "o", "Urlaub"]);
    expect(kartenStatus(e(), { st: "bestaetigt" }, { abw, vorbei: true })[2]).toBe("Urlaub");
  });
  it("③ sans absence, rien ne change ; une Schicht stornierte reste « Storniert »", () => {
    expect(kartenStatus(e(), { st: "bestaetigt" })).toEqual(["g", "g", "bestätigt"]);
    expect(kartenStatus(e({ wirk: { zaehlt: false, label: "Storniert" } }), { st: "offen" }, { abw })).toEqual(["x", "r", "Storniert"]);
  });
  it("④ la carte et le volet passent `abw` à kartenStatus", () => {
    const P = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
    expect(P.match(/kartenStatus\(e, bst, \{ vorbei, heute, abw \}\)/g).length).toBe(2);
  });
});
