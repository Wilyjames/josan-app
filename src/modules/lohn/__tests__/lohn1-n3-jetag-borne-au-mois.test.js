// 11.11.2026 · c-lohn1 N3 — `kategorienAusDaten` parcourait tout l'Antrag jour par jour (bis 9999 → 18 s
// pour 30 appels). Borné au mois : mêmes jours rendus, sans la boucle. Monde fictif.
import { describe, it, expect } from "vitest";
import { kategorienAusDaten } from "../nachweis.js";

const ma = { id: "m1", name: "Testa Muster" };
const krank = (von, bis) => ({ id: "k1", typ: "krank", name: ma.name, von, bis, status: "genehmigt" });
const tage = (bis) => kategorienAusDaten({ monat: "2026-11", ma, antraege: [krank("2026-10-20", bis)], heute: "2026-11-11" })
  .filter((k) => k.kuerzel === "Krank").map((k) => k.datum);

describe("N3 · jeTag borné au mois", () => {
  it("un Antrag sans fin raisonnable rend les mêmes jours que s'il finissait au 30.11", () => {
    expect(tage("9999-12-31")).toEqual(tage("2026-11-30"));
    expect(tage("2026-11-30").length).toBeGreaterThan(15);
  });
  it("et vite : 30 appels bien sous la seconde", () => {
    const t0 = Date.now();
    for (let i = 0; i < 30; i++) tage("9999-12-31");
    expect(Date.now() - t0).toBeLessThan(1000);
  });
  it("un Antrag d'un autre mois ne rend rien", () => {
    expect(kategorienAusDaten({ monat: "2026-11", ma, antraege: [krank("2026-09-01", "2026-09-30")], heute: "2026-11-11" })
      .filter((k) => k.kuerzel === "Krank")).toHaveLength(0);
  });
});
