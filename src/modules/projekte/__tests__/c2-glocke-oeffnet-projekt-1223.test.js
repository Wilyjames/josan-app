// 23.12.2026 — Eine Projekt-Glocke öffnet ihr Projekt, nicht die Liste. Erfundene Daten.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { projektDerGlocke, projektZielHoeren, projektZielMerken, projektZielNehmen, nachtragGlocke1223 } from "../projektZiel1223.js";
import { sicheresZiel } from "../../notifications/logic.js";

describe("Glocke → Projekt", () => {
  it("nimmt ziel.projektId, sonst das Projekt aus der LV-id", () => {
    expect(projektDerGlocke({ id: "nt-ein:chefin:n1", ziel: { view: "projekte", projektId: "p7" } })).toBe("p7");
    expect(projektDerGlocke({ id: "lv-alarm:p8:los:jetzt:projektmanager", ziel: { view: "projekte" } })).toBe("p8");
    expect(projektDerGlocke({ id: "lv-verbrauch:p9:los:chefin", ziel: { view: "projekte" } })).toBe("p9");
    expect(projektDerGlocke({ id: "nt-ein:chefin:n1", ziel: { view: "projekte" } })).toBe("");
    expect(projektDerGlocke(null)).toBe("");
  });
  it("sicheresZiel trägt es, das Recht entscheidet weiter", () => {
    const n = { id: "lv-alarm:p8:los:jetzt:x", an: "dispo:projektmanager", ziel: { view: "projekte" } };
    expect(sicheresZiel(n, { art: "dispo", drole: "projektmanager" })).toEqual({ view: "projekte", projektId: "p8" });
    expect(sicheresZiel(n, { art: "dispo", drole: "fahrgemeinschaft" })?.view).not.toBe("projekte");
  });
  it("vor dem Öffnen abgelegt oder live : der Schirm bekommt es genau einmal", () => {
    projektZielMerken("p1"); const da = []; const ab = projektZielHoeren((x) => da.push(x));
    projektZielMerken("p2"); ab(); projektZielMerken("p3");
    expect(da).toEqual(["p1", "p2"]); expect(projektZielNehmen()).toBe("p3"); expect(projektZielMerken("")).toBe(false);
  });
  it("App.jsx legt es ab, ProjekteBereich hört zu", () => {
    expect(readFileSync("src/legacy/App.jsx", "utf8")).toContain('if(z.view==="projekte"&&z.projektId)import("../modules/projekte/projektZiel1223.js")');
    expect(readFileSync("src/modules/projekte/components/ProjekteBereich.jsx", "utf8")).toContain("projektZielHoeren((id) => { setPjSeg(\"projekte\"); setOffenId(id); })");
  });
  it("wieder eingereicht : anderer Text (sonst bleibt die zurückgezogene Glocke stumm)", () => {
    const g = { typ: "nachtrag_eingereicht", text: "Posten · 284,00 €", ziel: { view: "projekte" } }, v = (...x) => x.map((nach) => ({ nach }));
    expect(nachtragGlocke1223(g, { projektId: "p1", verlauf: v("pruefung", "eingereicht") })).toEqual({ ...g, ziel: { view: "projekte", projektId: "p1" } });
    expect(nachtragGlocke1223(g, { verlauf: v("pruefung", "eingereicht", "pruefung", "eingereicht") }).text).toBe("Posten · 284,00 € · 2. Einreichung");
    expect(nachtragGlocke1223({ ...g, typ: "nachtrag_entschieden" }, { verlauf: v("eingereicht", "eingereicht") }).text).toBe(g.text);
  });
});
