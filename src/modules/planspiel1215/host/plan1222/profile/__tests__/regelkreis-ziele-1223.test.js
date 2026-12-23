// PLANSPIEL · PLAN 1222 · la boucle parle UNE unité (recette 23.12.) : des heures égales et un objectif manqué ne donnent plus
// « Soll 0 Std. · 1 von 4 Zielen verfehlt · Ist 0 Std. ». Boucle INVENTÉE.
import { describe, it, expect } from "vitest";
import { regelkreisVon } from "../regelkreis.js";
const ziel = (id, stand) => ({ id, text: `Ziel ${id}`, stand });
const kreis = (mehr = {}) => ({ profil: "chefin", ziele: [ziel("a", "abweichung"), ziel("b", "erreicht"), ziel("c", "erreicht"), ziel("d", "nicht_gelesen")], ist: { wert: 0, text: "0 Std.", quelle: "Bilanz" }, soll: { wert: 0, text: "0 Std.", herkunft: "Beauftragte Stunden" },
  einheit: "h", abstand: 0, abstandText: "im Soll", zustand: "orange", haelt: [], befunde: [], hebel: [], weichen: 0, verlust: 0, faelle: 0, unterwegs: 0, luecke: null, totzeit: null, ...mehr });
const worte = (k) => Object.fromEntries(regelkreisVon({ kreis: k }).schritte.map((s) => [s.id, s]));

describe("Soll, Abweichung und Ist sprechen dieselbe Einheit", () => {
  it("die Stunden stimmen, ein Ziel ist verfehlt: alle drei zählen Ziele, die Stunden stehen daneben", () => {
    const r = worte(kreis()); expect([r.soll.wert, r.abweichung.wert, r.ist.wert]).toEqual(["4 Ziele", "1 von 4 Zielen verfehlt", "2 von 4 Zielen erreicht"]);
    expect(r.soll.neben).toBe("Stunden: 0 Std."); expect(r.ist.neben).toBe("Stunden: 0 Std. · 1 nicht gemessen");
  });
  it("weichen die Stunden ab, bleiben alle drei bei den Stunden", () => {
    const r = worte(kreis({ abstand: 5, abstandText: "5 Std. fehlen", soll: { wert: 5, text: "5 Std.", herkunft: "x" } })); expect([r.soll.wert, r.abweichung.wert, r.ist.wert]).toEqual(["5 Std.", "5 Std. fehlen", "0 Std."]);
  });
  it("kein Ziel verfehlt: wie bisher", () => { const r = worte(kreis({ ziele: [ziel("a", "erreicht")], zustand: "gruen" })); expect([r.soll.wert, r.abweichung.wert, r.ist.wert]).toEqual(["0 Std.", "keine", "0 Std."]); });
});
