// A2-TERRAIN · 23.12.2026 — « Heute im Einsatz » : la ligne ouvre la carte de sa Baustelle (clé), sinon la semaine comme hier.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
const K = vi.hoisted(() => ({ an: false }));
vi.mock("../../lib/schalterKarte.js", async (orig) => { const o = await orig(); return { ...o, schalterAn: (d) => (d === "lage:baustelle_oeffnet_karte_1223" ? K.an : o.schalterAn(d)) }; });
import { baustelleZiel } from "../../modules/smart/lageTuer.js";
const h = { wocheTag: "21.12-27.12.26" };
describe("Lage : die Zeile einer Baustelle", () => {
  beforeEach(() => { K.an = false; });
  it("AUS : kein eigenes Ziel, das Tor von gestern", () => expect(baustelleZiel(h, { id: "2" })).toBeNull());
  it("AN : Woche und Karte ; Nacht von gestern und fehlende Woche behalten das alte Tor", () => {
    K.an = true; expect(baustelleZiel(h, { id: "2" })).toEqual({ view: "plan", weekTag: "21.12-27.12.26", bi: 2 }); expect(baustelleZiel(h, { id: "0" }).bi).toBe(0);
    for (const [a, b] of [[h, { id: "gestern:2" }], [{ wocheTag: null }, { id: "2" }], [null, { id: "2" }], [h, null]]) expect(baustelleZiel(a, b)).toBeNull();
  });
  it("die Schale reicht die Karte an das Tor der App weiter", () => expect(readFileSync("src/legacy/App.jsx", "utf8")).toContain("onGehZu={(z)=>z.bi!=null?oeffneZiel(z):go(z.view,"));
});
