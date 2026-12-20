// AUDIT2-1113 · A2-outils-06 · moyenne — « Öffnen » du Radar offert à LN-Management, que `go("projekte")`
// refuse. Rouge sur ee18 (aucune règle) ; vert : sous `smart:radar_oeffnen_recht` = ein, le bouton suit la vue.
import { describe, it, expect } from "vitest";
import * as L from "../../../modules/smart/components/Lage.jsx";
import { ansichtenVon } from "../../../lib/roles.js";

describe("A2-outils-06 · Öffnen du Radar suit la vue projekte", () => {
  // 04.12.2026 · décision PROPRIÉTAIRE (« oui c est neccessaire », DECISIONS-PROPRIETAIRE.md ; migration 20261204400000) :
  //  lnb VOIT désormais Projekte (lecture seule) — l'ancien état « lnb n'a pas la vue projekte » est remplacé ;
  //  la règle du bouton reste tenue par un profil qui a la Lage sans Projekte (material).
  it("le constat : lnb a la Lage ET la vue projekte (04.12) ; material a la Lage mais pas la vue projekte", () => {
    expect(ansichtenVon("lnb")).toContain("lage");
    expect(ansichtenVon("lnb")).toContain("projekte");
    expect(ansichtenVon("material")).toContain("lage");
    expect(ansichtenVon("material")).not.toContain("projekte");
  });
  it("EIN : pas de bouton chez qui n'a pas projekte (material), bouton chez qui l'a (lnb depuis le 04.12, master) ; AUS : comme aujourd'hui", () => {
    expect(typeof L.radarOeffnenErlaubt, "aucune règle du bouton").toBe("function");
    const ein = { [L.RADAR_OEFFNEN_SCHALTER]: "ein" };
    expect(L.radarOeffnenErlaubt("material", ein)).toBe(false);
    expect(L.radarOeffnenErlaubt("lnb", ein)).toBe(true);   // 04.12.2026 · PROPRIÉTAIRE : lnb voit Projekte
    expect(L.radarOeffnenErlaubt("master", ein)).toBe(ansichtenVon("master").includes("projekte"));
    expect(L.radarOeffnenErlaubt("master", ein)).toBe(true);
    expect(L.radarOeffnenErlaubt("lnb", {})).toBe(true);
    expect(L.radarOeffnenErlaubt("material", {})).toBe(true);
    expect(L.RADAR_OEFFNEN_SCHALTER).toBe("smart:radar_oeffnen_recht");
  });
});
