// Z0 · 24.12.2026 — V5 §8.4 : « Mach weiter » reprend ce qui attend la personne (la liste « liegt »), plus jamais un manuel.
import { describe, it, expect } from "vitest";
import { frageLesen } from "../../modules/planspielFassung/josan/frage.js";

describe("V5 §8.4 — « Mach weiter »", () => {
  it("ouvre la liste de ce qui attend la personne", () => {
    for (const t of ["Mach weiter", "Mach weiter.", "Bitte mach weiter", "Mache weiter", "Machen wir weiter", "Was kommt als Nächstes?", "Was kommt jetzt als nächstes?"]) expect([t, frageLesen(t)]).toEqual([t, { art: "liegt" }]);
  });
  it("ne prend pas une autre phrase", () => {
    for (const t of ["Mach weiter mit Musterstadt", "Weiter", "Mach die Tür weiter auf", "Was kommt nächste Woche?"]) expect([t, (frageLesen(t) || {}).art === "liegt"]).toEqual([t, false]);
  });
});
