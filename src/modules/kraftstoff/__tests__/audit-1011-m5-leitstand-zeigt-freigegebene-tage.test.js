// Audit métier 10.11.2026 · tank-fuhrpark m5 — après une Freigabe partielle (4 → 2 trajets), la carte du Leitstand
// montrait encore « Mo 09.11., Di 10.11. ×2, Mi 11.11. · 4 Fahrten » (la demande) et pas les jours accordés.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as logic from "../logic.js";

const quelle = readFileSync(fileURLToPath(new URL("../components/LeitstandAnfragen.jsx", import.meta.url)), "utf8");
const anfrage = (extra) => ({ id: "a1", status: "angenommen", schichtId: "s1",
  fahrten: [{ schichtId: "s1", datumIso: "2026-11-09", wege: 1 }, { schichtId: "s2", datumIso: "2026-11-10", wege: 2 }, { schichtId: "s3", datumIso: "2026-11-11", wege: 1 }],
  ...extra });

describe("audit 10.11 tank m5 — la carte du Leitstand dit ce qui a été accordé", () => {
  it("Freigabe partielle : le texte des jours accordés", () => {
    expect(typeof logic.fahrtenFreigabeAbweichung).toBe("function");
    const a = anfrage({ fahrtenFreigegeben: [{ schichtId: "s1", wege: 1 }, { schichtId: "s2", wege: 1 }] });
    const t = logic.fahrtenFreigabeAbweichung(a);
    expect(t).toMatch(/09\.11\./); expect(t).toMatch(/10\.11\./); expect(t).not.toMatch(/11\.11\./);
    expect(t).toMatch(/2 Fahrten/);
  });
  it("rien quand tout est accordé, pas encore décidé, ou sans liste", () => {
    const tout = anfrage({ fahrtenFreigegeben: [{ schichtId: "s1", wege: 1 }, { schichtId: "s2", wege: 2 }, { schichtId: "s3", wege: 1 }] });
    expect(logic.fahrtenFreigabeAbweichung(tout)).toBeNull();
    expect(logic.fahrtenFreigabeAbweichung(anfrage({ status: "eingereicht", fahrtenFreigegeben: [{ schichtId: "s1", wege: 1 }] }))).toBeNull();
    expect(logic.fahrtenFreigabeAbweichung(anfrage({}))).toBeNull();
  });
  it("la carte affiche la puce « freigegeben » à côté des jours demandés", () => {
    expect(quelle).toMatch(/data-testid="kf-lt-fahrten">[^\n]*fahrtenFreigabeAbweichung\(a\) && <span className="kf-chip gruen" data-testid="kf-lt-fahrten-frei"/);
  });
});
