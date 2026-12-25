// ZWILLING-SMART-4 · 25.12 — « kundeVon » lit le client sans tirer la paie, et répond comme `baustellenDerWoche`. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { baustellenDerWoche } from "../lageQuellen.js";
import { kundeVon } from "../lehreOrt1224.js";
const b = (titel, ...tage) => ({ titles: [titel], days: tage.map(([kunde, status]) => ({ kunde, status })), pers: [] });
describe("le client d'un chantier", () => {
  it("même réponse que la Lage : annulé, sans client, frère du même nom, trous", () => {
    const w = { blocks: [null, b("Bf A", ["Alt", "Storniert"], ["", ""]), b(" bf a ", ["", ""], [" Kunde 1 ", ""]), b("Bf A", ["Kunde 2", ""]), b("Bf B", ["Weg", "Storniert"]), { titles: ["Bf C"], days: [null, { kunde: "Kunde 3" }] }, { titles: null }] };
    for (const n of ["Bf A", "BF B", "Bf C", "Bf D", ""]) { const x = baustellenDerWoche(w).find((y) => y.name.toLowerCase() === n.toLowerCase() && y.kunde); expect(kundeVon([null, w], n), n).toBe(x ? x.kunde : ""); }
    expect(kundeVon(w, "Bf A")).toBe("Kunde 1");
  });
});
