// AUDIT2-1113 · A2-outils-06 · moyenne — « Öffnen » du Radar offert à LN-Management, que `go("projekte")`
// refuse. Rouge sur ee18 (aucune règle) ; vert : sous `smart:radar_oeffnen_recht` = ein, le bouton suit la vue.
import { describe, it, expect } from "vitest";
import * as L from "../../../modules/smart/components/Lage.jsx";
import { ansichtenVon } from "../../../lib/roles.js";

describe("A2-outils-06 · Öffnen du Radar suit la vue projekte", () => {
  it("le constat : lnb a la Lage mais pas la vue projekte", () => {
    expect(ansichtenVon("lnb")).toContain("lage");
    expect(ansichtenVon("lnb")).not.toContain("projekte");
  });
  it("EIN : pas de bouton chez lnb, bouton chez qui a projekte ; AUS : comme aujourd'hui", () => {
    expect(typeof L.radarOeffnenErlaubt, "aucune règle du bouton").toBe("function");
    const ein = { [L.RADAR_OEFFNEN_SCHALTER]: "ein" };
    expect(L.radarOeffnenErlaubt("lnb", ein)).toBe(false);
    expect(L.radarOeffnenErlaubt("master", ein)).toBe(ansichtenVon("master").includes("projekte"));
    expect(L.radarOeffnenErlaubt("master", ein)).toBe(true);
    expect(L.radarOeffnenErlaubt("lnb", {})).toBe(true);
    expect(L.RADAR_OEFFNEN_SCHALTER).toBe("smart:radar_oeffnen_recht");
  });
});
