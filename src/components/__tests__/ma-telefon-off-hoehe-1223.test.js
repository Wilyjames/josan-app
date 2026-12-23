// MA-TELEFON 23.12.2026 — le bandeau « Kein Netz » donne sa hauteur : l'en-tête et « Zurück » du chat plein écran restent visibles.
import { describe, it, expect } from "vitest";
import { offHoeheMessen } from "../../lib/offLeisteHoehe.js";
import { OFF_PREMIUM_CSS } from "../../styles/offPremium1214.js";
const seite = (hoehen) => { const at = new Set(), st = {}; const w = { setAttribute: (k) => at.add(k), hasAttribute: (k) => at.has(k), removeAttribute: (k) => at.delete(k), style: { setProperty: (k, v) => { st[k] = v; }, removeProperty: (k) => { delete st[k]; } } }; return { at, st, documentElement: w, querySelectorAll: () => hoehen.map((h) => ({ offsetHeight: h })) }; };
describe("Hauteur du bandeau", () => {
  it("bandeau là : marque et hauteur ; parti : plus rien", () => {
    const d = seite([98]); expect(offHoeheMessen(d)).toBe(98); expect([...d.at]).toEqual(["data-off"]); expect(d.st).toEqual({ "--off-h": "98px" });
    d.querySelectorAll = () => []; expect(offHoeheMessen(d)).toBe(0); expect([...d.at]).toEqual([]); expect(d.st).toEqual({});
  });
  it("les règles ne valent qu'avec le bandeau", () => {
    const r = OFF_PREMIUM_CSS.split("\n").filter((z) => z.includes("--off-h")); expect(r.length).toBeGreaterThan(3); for (const z of r) expect(z).toContain("html[data-off]");
  });
});
