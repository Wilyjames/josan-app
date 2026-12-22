// AU-8.8 (22.12.2026) : compte restreint — le nom d'un chantier caché n'apparaît nulle part dans la ville. Noms INVENTÉS.
import { describe, it, expect } from "vitest";
import { ortMaskeBauen } from "../ortMaske1222.js";
import { quellenNachSicht, gesehen1222 } from "../../../baustelleSicht1222.js";
import * as pied from "../../../pied1221/baustellenRechte.js";

const sicht = new Map([["ostkai halle 2", true], ["nordwerk", true]]);
describe("ortMaskeBauen", () => {
  const m = ortMaskeBauen(["Ostkai", "Ostkai Halle 2", "Südtor 7", "Nordwerk", "nicht verfügbar", "  "], sicht);
  it("remplace le nom caché dans une phrase, une étiquette, en majuscules, avec des espaces doubles", () => {
    expect(m.text("Rechnung 26005 – Südtor 7")).toBe("Rechnung 26005 – nicht verfügbar");
    expect(m.text("Zusagen für SÜDTOR  7")).toBe("Zusagen für nicht verfügbar");
    expect(m.text("Ostkai · Fwd · noch kein LN da")).toBe("nicht verfügbar · Fwd · noch kein LN da");
  });
  it("un nom visible reste, même quand un nom caché y est contenu ; un mot plus long aussi", () => {
    expect(m.text("Ostkai Halle 2 · Nordwerk")).toBe("Ostkai Halle 2 · Nordwerk");
    expect(m.text("Ostkaiserplatz")).toBe("Ostkaiserplatz");
  });
  it("un nom coupé : caché seulement s'il ne peut désigner aucun chantier visible", () => {
    expect(m.text("Südto…")).toBe("nicht verfügbar"); expect(m.text("Ostkai…")).toBe("nicht verfügbar…"); expect(m.text("Nordwe…")).toBe("Nordwe…");
  });
  it("rien de caché → aucun masque", () => { expect(ortMaskeBauen(["Nordwerk"], sicht)).toBe(null); });
});
describe("les noms viennent d'avant le filtre", () => {
  it("quellenNachSicht retient le nom qu'il cache ; sans restriction il ne retient rien", () => {
    const q = () => ({ leitstand: { weeks: [{ monday: "2026-12-21", blocks: [{ titles: ["Westhang 3", "", "", "", "", "", ""], days: [] }] }], projekte: [{ baustellen: ["Westhang 4"] }] } });
    quellenNachSicht(q(), null); expect(gesehen1222()).not.toContain("Westhang 3");
    const r = quellenNachSicht(q(), sicht); expect(JSON.stringify(r)).not.toContain("Westhang"); expect(gesehen1222()).toEqual(expect.arrayContaining(["Westhang 3", "Westhang 4"]));
  });
  it("clé AUS ou compte sans restriction : le pied ne charge rien", () => { expect(pied.stadtOffen({})).toBe(undefined); });
});
