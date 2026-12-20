// V2 · C2-RELECTURE (F29, 19.12.2026) — bug confirmé dans szenario/anfrage.js `optionenUndPaare` (concept 7.2 ⑥, clé
// concept:v2_faisable_1219) : la PAIRE « A + B » ne reprenait que plus/ohneRessourcen et plus/ohneFahrzeuge ; un
// `plusEngagements` / `ohneEngagements` (lus par gesamt.js `variante`) d'une des deux options disparaissait en silence,
// et la paire était jugée sans ce changement. Données fictives. À lancer en UTC ET Europe/Berlin.
import { describe, it, expect } from "vitest";
import { optionenUndPaare } from "../anfrage.js";
import { variante } from "../gesamt.js";

describe("concept 7.2 · relecture — eine Paar-Variante enthält beide Änderungen vollständig", () => {
  const a = { id: "A", ohneEngagements: ["E-9"], kosten: { betrag: 0 } };
  const b = { id: "B", plusRessourcen: [{ typ: "person", id: "P-X" }], plusEngagements: [{ engagementId: "E-NEU", segment: { von: 0, bis: 60 } }], kosten: { betrag: 10 } };
  const paar = optionenUndPaare([a, b]).find((o) => o.id === "A + B");
  it("die Paarung trägt ohneEngagements von A und plusEngagements von B", () => {
    expect(paar.ohneEngagements).toEqual(["E-9"]);
    expect(paar.plusEngagements.map((e) => e.engagementId)).toEqual(["E-NEU"]);
    expect(paar.plusRessourcen.map((r) => r.id)).toEqual(["P-X"]);
  });
  it("auf der Welt angewandt : E-9 fällt weg, E-NEU kommt hinzu", () => {
    const welt = { engagements: [{ engagementId: "E-9", segment: { von: 0, bis: 60 } }, { engagementId: "E-1", segment: { von: 0, bis: 60 } }], personal: { ressourcen: [] } };
    expect(variante(welt, paar).engagements.map((e) => e.engagementId)).toEqual(["E-1", "E-NEU"]);
  });
});
