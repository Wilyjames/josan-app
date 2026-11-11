// AUDIT-1111 Lohn · L19 (MAJEURE, fuseau de prod Europe/Berlin) — src/modules/lohn/nachweis.js:312
// (pause = parseHMdiff(von,bis) − eff.net) : parseHMdiff compte l'horloge, eff.net le temps vécu (décision C AUS).
// Nuit du 24./25.10.2026 : Pause imprimée −0,5 h. Les 8,5 h ne sont pas en cause. ATTENDU : pause ≥ 0 (30 min).
// DONNÉES INVENTÉES.
import "../../../../__tests__/_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import process from "node:process";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { nachweisMonat } from "../../nachweis.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L19 .rouge · pause jamais négative (TZ=Europe/Berlin)", () => {
  it("22:00–06:00 le 24.10.2026", () => {
    const alt = process.env.TZ; process.env.TZ = "Europe/Berlin";
    try {
      const MA = { id: "x-4", name: "Ma Test", vertrag: "vollzeit_168" };
      const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } });
      const monday = new Date("2026-10-19T00:00:00"), date = new Date("2026-10-24T00:00:00");
      const e = { id: "d1", name: MA.name, monday: monday.toISOString(), tag: 5, date, funktion: "100 SI", von: "22:00", bis: "06:00", net: netMinutes("22:00", "06:00", date), status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
      const n = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: [e], kategorien: [] });
      expect(n.zeilen[0].pause).toBeGreaterThanOrEqual(0);   // prod : -0.5
    } finally { if (alt === undefined) delete process.env.TZ; else process.env.TZ = alt; }
  });
});
