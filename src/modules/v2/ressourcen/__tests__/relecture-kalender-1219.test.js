// V2 · C2-RELECTURE (F29, 19.12.2026) — bug confirmé dans ressourcen/kalender.js `mitfahrtPruefen` (concept 7.8, clé
// concept:v2_ressourcen_1219) : sans conducteur (absent ou sans identifiant), le verdict est « nicht möglich » mais les
// passagers étaient rendus « mitgenommen » et `bleiben` vide — personne ne part sans conducteur (7.4, R09).
// Données fictives (P-…, V-…). À lancer en UTC ET Europe/Berlin.
import { describe, it, expect } from "vitest";
import { mitfahrtPruefen } from "../kalender.js";

const fahrt = { abfahrt: 1000, ankunft: 1060, dienstBeginn: 1080, dienstEnde: 1600, rueckkehr: 1700 };
const basis = { fahrzeug: { id: "V-1", sitze: 5 }, mitfahrer: ["P-2", "P-3"], fahrt };

describe("concept 7.8 · relecture — ohne zulässigen Fahrer fährt niemand mit", () => {
  for (const [name, fahrer] of [["kein Fahrer", null], ["Fahrer ohne Kennung", { id: " ", zulaessig: true }], ["Fahrer unzulässig", { id: "P-1", zulaessig: false }]]) {
    it(name, () => {
      const r = mitfahrtPruefen({ ...basis, fahrer });
      expect(r.zustand).toBe("nicht_moeglich");
      expect(r.mitgenommen).toEqual([]);
      expect(r.bleiben).toEqual(["P-2", "P-3"]);
    });
  }
  it("mit zulässigem Fahrer : unverändert", () => {
    const r = mitfahrtPruefen({ ...basis, fahrer: { id: "P-1", zulaessig: true } });
    expect(r).toMatchObject({ zustand: "bereit", mitgenommen: ["P-2", "P-3"], bleiben: [] });
  });
});
