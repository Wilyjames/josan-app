// ============================================================
//  REVUE smart · 11.11.2026 — P015-F3 (parcours 015, part smart) : « Anträge entscheiden N »
//  promettait au Teamleiter des décisions qu'il ne peut pas prendre. `dispoErledigen` reçoit
//  `antraegeEntscheidbar` (ce que le profil décide VRAIMENT, antragEntscheidetWirklich) :
//  0 ⇒ ligne constative « Offene Anträge » ; sans le paramètre, rien ne change.
//  La part App.jsx (openA l.4334, appel l.5683) est au lot C ; le banc d'écran
//  parcours-015 F3 ne verdit qu'avec elle.
// ============================================================
import { describe, it, expect } from "vitest";
import { dispoErledigen } from "../../lib/smart/startTag.js";
const antr = (p) => dispoErledigen({ erlaubt: ["antr"], ...p }).find((r) => r.id === "antr");

describe("P015-F3 · Anträge : décider ce qu'on peut décider", () => {
  it("sans antraegeEntscheidbar : inchangé", () => {
    expect(antr({ antraegeOffen: 3 })).toMatchObject({ verb: "Anträge entscheiden", zahl: 3, fertig: false });
  });
  it("Teamleiter : 3 visibles, 0 décidables → « Offene Anträge » 3, aucun ordre", () => {
    expect(antr({ antraegeOffen: 3, antraegeEntscheidbar: 0 })).toMatchObject({ verb: "Offene Anträge", zahl: 3 });
  });
  it("3 visibles, 1 décidable → « Anträge entscheiden » 1", () => {
    expect(antr({ antraegeOffen: 3, antraegeEntscheidbar: 1 })).toMatchObject({ verb: "Anträge entscheiden", zahl: 1 });
  });
  it("aucune ouverte : « Keine Anträge offen », fertig", () => {
    expect(antr({ antraegeOffen: 0, antraegeEntscheidbar: 0 })).toMatchObject({ verb: "Keine Anträge offen", zahl: 0, fertig: true });
  });
});
