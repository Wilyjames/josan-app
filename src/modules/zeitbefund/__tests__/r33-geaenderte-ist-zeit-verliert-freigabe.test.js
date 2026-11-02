// R3.3 — Ist-Zeiten: eine freigegebene Ist-Zeit (07:00–15:00, „ok“), die ein
// Einsatzleiter auf 07:00–19:00 ändert, blieb „✓ Freigegeben“ — die Paie
// zahlte die geänderten Stunden ohne neue Freigabe.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abgleichBeimSpeichern, IST_MARKE_OK } from "../abrechnung.js";
import { istEinsatz } from "../../../lib/lohn.js";

const freigegeben = { von: "07:00", bis: "15:00", abgleich: IST_MARKE_OK };

describe("R3.3 Zeiterfassung: geänderte Ist-Zeit braucht eine neue Freigabe", () => {
  it("geänderte Zeiten verlieren die Marke „ok“", () => {
    expect(abgleichBeimSpeichern(freigegeben, "07:00", "19:00")).toBeNull();
    expect(abgleichBeimSpeichern(freigegeben, "06:00", "15:00")).toBeNull();
  });
  it("unveränderte Zeiten (z. B. nur Pause) behalten sie", () => {
    expect(abgleichBeimSpeichern(freigegeben, "07:00", "15:00")).toBe(IST_MARKE_OK);
    expect(abgleichBeimSpeichern(null, "07:00", "15:00")).toBeNull();
  });
  it("die Paie nimmt nach der Änderung wieder den Plan", () => {
    const plan = { von: "07:00", bis: "15:00", net: 450 };
    const st = abgleichBeimSpeichern(freigegeben, "07:00", "19:00");
    const r = istEinsatz(plan, { von: "07:00", bis: "19:00", ...(st ? { st } : {}) });
    expect(r.ist).toBe(false);
    expect(r.e.net).toBe(450);
  });
  it("der Schirm speichert mit dieser Regel, nicht mit der alten Marke", () => {
    const src = readFileSync(new URL("../components/Zeiterfassung.jsx", import.meta.url), "utf8");
    const block = src.slice(src.indexOf("const istSetzen = (z, von, bis)"), src.indexOf("const istFreigeben"));
    expect(block).toContain("abgleich: abgleichBeimSpeichern(z.ist, von, bis)");
    expect(block).not.toContain("z.ist ? z.ist.abgleich");
  });
});
