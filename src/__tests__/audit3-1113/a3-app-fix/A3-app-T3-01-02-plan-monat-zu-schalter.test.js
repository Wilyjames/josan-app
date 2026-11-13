// A3-app-T3-01 / T3-02 (porteur, 13.11) — les deux gardes du mois clos passent par L'INTERRUPTEUR planung:edit_monat_zu
// (AUS par défaut : schalterAn rend false sans entrée), et la garde vient AVANT toute écriture (mut / duplikatAnlegen).
import { describe, it, expect } from "vitest";
import { appAllein } from "../../_quelle.js";
import { schalterAn } from "../../../data/backendFlag.js";

const corps = (src, von, bis) => { const a = src.indexOf(von); const b = src.indexOf(bis, a); expect(a).toBeGreaterThan(0); expect(b).toBeGreaterThan(a); return src.slice(a, b); };

describe("A3-app-T3-01/02 · interrupteur planung:edit_monat_zu", () => {
  it("AUS par défaut", () => { expect(schalterAn("planung:edit_monat_zu")).toBe(false); });
  it("Team vom Vortag : garde sous interrupteur, avant mut", () => {
    const k = corps(appAllein(), "const teamVomVortag=(bi,d)=>", "const einplanen=(bi,d,n)=>");
    const g = k.indexOf('stammSchalterAn("planung:edit_monat_zu")&&monatSperrt(d))return;');
    expect(g).toBeGreaterThan(0); expect(g).toBeLessThan(k.indexOf("mut(w=>"));
  });
});
